import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createPostgresSandboxStore as createStore } from '../lib/premium/postgres-sandbox-store.mjs';
import { accessFor } from '../lib/premium/entitlements.mjs';
import { runOneStripeSandboxJob as runJob } from '../lib/premium/stripe-sandbox-job-runner.mjs';
import { beginDurableStripeSandboxCheckout as beginCheckout } from '../lib/premium/stripe-checkout.mjs';

// Real local transactions with portable SQL, NOT a PostgreSQL integration test.
// This test-only pool mimics pg's parameter and BIGINT result interfaces.
const schema = readFileSync(new URL('../lib/premium/premium-sandbox-schema.sql', import.meta.url), 'utf8');
function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'dietear-sandbox-store-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, 'store.sqlite');
  const db = new DatabaseSync(file);
  db.exec(schema);
  db.close();
  let failCommit = false, failJobInsert = false, opens = 0, releases = 0;
  const pool = {
    async connect() {
      opens++;
      const db = new DatabaseSync(file);
      return {
        async query(sql, params = []) {
          if (sql === 'BEGIN ISOLATION LEVEL READ COMMITTED') {
            db.exec('BEGIN IMMEDIATE');
            return { rows: [], rowCount: 0 };
          }
          if (sql === 'COMMIT' || sql === 'ROLLBACK') {
            if (sql === 'COMMIT' && failCommit) {
              failCommit = false;
              throw new Error('private database connection details');
            }
            db.exec(sql);
            return { rows: [], rowCount: 0 };
          }
          if (failJobInsert && sql.startsWith('INSERT INTO stripe_sandbox_jobs')) {
            failJobInsert = false;
            throw new Error('private job store error');
          }
          const args = [];
          const translated = sql.replace(/\$(\d+)/g, (_, i) => { args.push(params[Number(i)-1]); return '?'; });
          const stmt = db.prepare(translated);
          if (/^SELECT\b|\bRETURNING\b/i.test(sql)) {
            const rows = stmt.all(...args).map(row => Object.fromEntries(Object.entries(row).map(([k,v]) =>
              [k, v !== null && ['revision','starts_at_ms','expires_at_ms','created_at_seconds','received_at_ms','attempts','created_at_ms'].includes(k) ? String(v) : v])));
            return { rows, rowCount: rows.length };
          }
          return { rows: [], rowCount: Number(stmt.run(...args).changes) };
        },
        release() { releases++; db.close(); },
      };
    },
  };
  return {
    store: () => createStore({ enabled: true, environment: 'sandbox', dedicatedSandboxDatabase: true, pool }),
    failCommit: () => { failCommit = true; },
    failJobInsert: () => { failJobInsert = true; },
    insertLegacyReference(ref) {
      const db = new DatabaseSync(file);
      try {
        db.prepare('INSERT INTO stripe_sandbox_inbox VALUES (?,?,?,?,?)')
          .run(ref.eventId,ref.eventType,ref.objectId,ref.createdAtSeconds,ref.receivedAtMs);
      } finally { db.close(); }
    },
    migrate() {
      const db = new DatabaseSync(file);
      try { db.exec(schema); } finally { db.close(); }
    },
    counts: () => [opens, releases],
  };
}
const accountId = 'account-a';
const sourceRef = 'sub_fixture';
const key = { accountId, provider: 'stripe', sourceRef };
const record = { accountId, environment: 'sandbox', provider: 'stripe', status: 'active', months: 3,
  startsAt: 100, expiresAt: 200, revoked: false };
const ref = { eventId: 'evt_fixture', eventType: 'customer.subscription.updated', objectId: sourceRef,
  createdAtSeconds: 100, receivedAtMs: 200 };

test('sandbox-only configuration refuses disabled, live and non-dedicated storage', () => {
  for (const options of [{}, {enabled:true,environment:'live',dedicatedSandboxDatabase:true},
    {enabled:true,environment:'sandbox',dedicatedSandboxDatabase:false}]) {
    assert.throws(() => createStore({...options,pool:{connect(){ throw new Error('unexpected connection'); }}}),
      {message:'SANDBOX_DATABASE_REQUIRED'});
  }
});

test('inbox deduplicates and detects conflicting data across fresh connections', async t => {
  const f = fixture(t);
  assert.equal(await f.store().enqueue(ref), 'queued');
  assert.equal(await f.store().enqueue({...ref,receivedAtMs:999}), 'duplicate');
  assert.equal(await f.store().enqueue({...ref,objectId:'sub_conflict'}), 'conflict');
  assert.equal(await f.store().enqueue(ref), 'duplicate');
  assert.equal(await f.store().enqueue({...ref,eventId:'evt_other'}), 'queued');
  assert.deepEqual(f.counts(), [5,5]);
});

test('claim alone grants nothing; restored same source stays bound to original account', async t => {
  const f = fixture(t);
  assert.deepEqual(await f.store().claimSource(key), {status:'claimed',revision:0});
  assert.deepEqual(await f.store().listRecords(accountId), []);
  assert.deepEqual(await f.store().claimSource({...key, accountId:'account-b'}), {status:'conflict'});
  assert.deepEqual(await f.store().claimSource(key), {status:'claimed',revision:0});
  assert.deepEqual(await f.store().applyVerified({...key,expectedRevision:0,record}), {status:'applied',revision:1});
  assert.deepEqual(await f.store().claimSource(key), {status:'claimed',revision:1});
  const records = await f.store().listRecords(accountId);
  assert.deepEqual(records, [record]);
  assert.equal(accessFor({accountId,records,now:100}), true);
  assert.equal(accessFor({accountId,records,now:200}), false);
  assert.deepEqual(await f.store().listRecords('account-b'), []);
});

test('owned revision lookup is read-only and never exposes another account or creates sources', async t => {
  const f = fixture(t), store = f.store();
  assert.deepEqual(await store.getOwnedRevision(key), {status:'not-owned'});
  assert.deepEqual(await store.applyVerified({...key,expectedRevision:0,record}), {status:'stale-or-unowned'});
  await store.claimSource(key);
  assert.deepEqual(await store.getOwnedRevision(key), {status:'owned',revision:0});
  assert.deepEqual(await store.getOwnedRevision({...key,accountId:'account-b'}), {status:'not-owned'});
  await store.applyVerified({...key,expectedRevision:0,record});
  assert.deepEqual(await store.getOwnedRevision(key), {status:'owned',revision:1});
  await store.applyVerified({...key,expectedRevision:1,record:null});
  assert.deepEqual(await store.getOwnedRevision(key), {status:'owned',revision:2});
});

test('stale or different account cannot overwrite verified cancellation or revocation', async t => {
  const f = fixture(t);
  const a = f.store(), b = f.store();
  await a.claimSource(key);
  await a.applyVerified({...key,expectedRevision:0,record});
  const cancelled = {...record,status:'cancelled'};
  assert.deepEqual(await b.applyVerified({...key,expectedRevision:1,record:cancelled}), {status:'applied',revision:2});
  assert.deepEqual(await a.applyVerified({...key,expectedRevision:1,record}), {status:'stale-or-unowned'});
  assert.deepEqual(await b.listRecords(accountId), [cancelled]);
  assert.deepEqual(await b.applyVerified({...key,expectedRevision:2,record:null}), {status:'applied',revision:3});
  assert.deepEqual(await a.applyVerified({...key,expectedRevision:2,record}), {status:'stale-or-unowned'});
  assert.deepEqual(await a.applyVerified({...key,accountId:'account-b',expectedRevision:3,record:{...record,accountId:'account-b'}}), {status:'stale-or-unowned'});
  assert.deepEqual(await a.claimSource({...key,accountId:'account-b'}), {status:'conflict'});
  assert.deepEqual(await a.listRecords(accountId), []);
});

test('Google Play uses only token hashes; verified providers remain separate', async t => {
  const f = fixture(t), store = f.store();
  const play = {...key,provider:'google-play',sourceRef:'a'.repeat(64)};
  await assert.rejects(store.claimSource({...play,sourceRef:'raw-purchase-token-very-long'}), {message:'INVALID_SANDBOX_STORE_INPUT'});
  await store.claimSource(key);
  await store.claimSource(play);
  await store.applyVerified({...play,expectedRevision:0,record:{...record,provider:'google-play'}});
  assert.equal((await store.listRecords(accountId))[0].provider,'google-play');
  assert.deepEqual(await store.claimSource(play), {status:'claimed',revision:1});
  assert.deepEqual(await store.claimSource(key), {status:'claimed',revision:0});
});

test('invalid candidates and references are not persisted; unclaimed source cannot grant', async t => {
  const f = fixture(t), store = f.store();
  assert.deepEqual(await store.applyVerified({...key,expectedRevision:0,record}), {status:'stale-or-unowned'});
  await store.claimSource(key);
  for (const input of [{...record,environment:'live'}, {...record,accountId:'account-b'},
    {...record,provider:'google-play'}, {...record,months:2}, {...record,expiresAt:100},
    {...record,revoked:true}, {...record,startsAt:-1}, {...record,status:'expired'}, undefined]) {
    await assert.rejects(store.applyVerified({...key,expectedRevision:0,record:input}), {message:'INVALID_SANDBOX_STORE_INPUT'});
  }
  await assert.rejects(store.enqueue({...ref,createdAtSeconds:-1}), {message:'INVALID_SANDBOX_STORE_INPUT'});
  assert.deepEqual(await store.claimSource(key), {status:'claimed',revision:0});
  assert.deepEqual(await store.listRecords(accountId), []);
});

test('commit failure rolls back inbox and entitlement, hides details and releases connection', async t => {
  const f = fixture(t), store = f.store();
  f.failCommit();
  await assert.rejects(store.enqueue(ref), {message:'SANDBOX_STORE_UNAVAILABLE'});
  assert.equal(await f.store().enqueue(ref), 'queued');
  await store.claimSource(key);
  f.failCommit();
  await assert.rejects(store.applyVerified({...key,expectedRevision:0,record}), {message:'SANDBOX_STORE_UNAVAILABLE'});
  assert.deepEqual(await f.store().listRecords(accountId), []);
  assert.deepEqual(await f.store().claimSource(key), {status:'claimed',revision:0});
  assert.deepEqual(await store.applyVerified({...key,expectedRevision:0,record}), {status:'applied',revision:1});
  assert.deepEqual(f.counts(), [7,7]);
});

test('inbox reference and its job commit atomically; failed job creation rolls back receipt', async t => {
  const f = fixture(t), store = f.store();
  f.failJobInsert();
  await assert.rejects(store.enqueue(ref),{message:'SANDBOX_STORE_UNAVAILABLE'});
  assert.deepEqual(await store.leaseNextStripeEvent({now:200}),{status:'empty'});
  assert.equal(await store.enqueue(ref),'queued');
  const job = await store.leaseNextStripeEvent({now:200});
  assert.equal(job.status,'leased');
  assert.deepEqual(job.lease.reference,ref);
  assert.equal(job.lease.attempt,1);
});

test('leases isolate workers and reclaim abandoned jobs; late workers cannot complete or retry', async t => {
  const f = fixture(t), a=f.store(), b=f.store();
  await a.enqueue(ref);
  const first=(await a.leaseNextStripeEvent({now:200,leaseMs:1000})).lease;
  assert.equal(first.leaseUntilMs,1200);
  assert.deepEqual(await b.leaseNextStripeEvent({now:1199,leaseMs:1000}),{status:'empty'});
  assert.deepEqual(await a.completeStripeEvent({eventId:ref.eventId,leaseId:first.leaseId,now:1200}),{status:'lease-lost'});
  const second=(await b.leaseNextStripeEvent({now:1200,leaseMs:1000})).lease;
  assert.notEqual(first.leaseId,second.leaseId);
  assert.equal(second.attempt,2);
  assert.deepEqual(await a.retryStripeEvent({eventId:ref.eventId,leaseId:first.leaseId,now:1201,delayMs:1000}),{status:'lease-lost'});
  assert.deepEqual(await b.completeStripeEvent({eventId:ref.eventId,leaseId:second.leaseId,now:1201}),{status:'completed'});
  assert.equal(await a.enqueue({...ref,receivedAtMs:5000}),'duplicate');
  assert.deepEqual(await a.leaseNextStripeEvent({now:5000}),{status:'empty'});
});

test('retry delays persist across independent connections and duplicates do not reset availability', async t => {
  const f = fixture(t), a=f.store(), b=f.store();
  await a.enqueue(ref);
  const first=(await a.leaseNextStripeEvent({now:200})).lease;
  assert.deepEqual(await a.retryStripeEvent({eventId:ref.eventId,leaseId:first.leaseId,now:300,delayMs:1000}),{status:'retry-scheduled'});
  assert.equal(await b.enqueue({...ref,receivedAtMs:301}),'duplicate');
  assert.deepEqual(await b.leaseNextStripeEvent({now:1299}),{status:'empty'});
  const next=(await b.leaseNextStripeEvent({now:1300})).lease;
  assert.equal(next.attempt,2);
  assert.deepEqual(next.reference,ref);
});

test('legacy references are backfilled once; rerunning the migration never reopens completed work', async t => {
  const f = fixture(t), store=f.store();
  f.insertLegacyReference(ref);
  assert.deepEqual(await store.leaseNextStripeEvent({now:200}),{status:'empty'});
  f.migrate();
  const {lease} = await store.leaseNextStripeEvent({now:200});
  assert.deepEqual(lease.reference,ref);
  await store.completeStripeEvent({eventId:ref.eventId,leaseId:lease.leaseId,now:201});
  f.migrate();
  assert.deepEqual(await store.leaseNextStripeEvent({now:100000}),{status:'empty'});
  const legacy={...ref,eventId:'evt_other'};
  f.insertLegacyReference(legacy);
  assert.equal(await store.enqueue({...legacy,receivedAtMs:500}),'duplicate');
  const repaired = await store.leaseNextStripeEvent({now:200});
  assert.deepEqual(repaired.lease.reference,legacy);
});

test('job completion failure rolls back and the same lease can finish after reconnecting', async t => {
  const f=fixture(t), store=f.store();
  await store.enqueue(ref);
  const {lease}=await store.leaseNextStripeEvent({now:200});
  f.failCommit();
  const input={eventId:ref.eventId,leaseId:lease.leaseId,now:201};
  await assert.rejects(store.completeStripeEvent(input),{message:'SANDBOX_STORE_UNAVAILABLE'});
  assert.deepEqual(await f.store().completeStripeEvent(input),{status:'completed'});
  assert.deepEqual(await store.leaseNextStripeEvent({now:1000000}),{status:'empty'});
});

test('runner retries provider errors and unresolved ownership, acknowledges only a committed reconciliation', async t => {
  const f=fixture(t), store=f.store();
  await store.enqueue(ref);
  let now=200, reads=0;
  const base={enabled:true,environment:'sandbox',store,clock:()=>now};
  assert.deepEqual(await runJob({...base,reconcileReference:async actual=>{
    assert.deepEqual(actual,ref);reads++;throw new Error('private provider details');
  }}),{status:'retry-scheduled'});
  now=30199;
  assert.deepEqual(await runJob({...base,reconcileReference:async()=>{reads++;}}),{status:'empty'});
  now=30200;
  assert.deepEqual(await runJob({...base,reconcileReference:async()=>{reads++;return {status:'not-owned'};}}),
    {status:'retry-scheduled'});
  now=90200;
  assert.deepEqual(await runJob({...base,reconcileReference:async()=>{reads++;return {status:'reconciled'};}}),
    {status:'retry-scheduled'});
  now=210200;
  assert.deepEqual(await runJob({...base,reconcileReference:async()=>{reads++;return {status:'reconciled',access:'revoked',revision:4};}}),
    {status:'completed'});
  now=9999999;
  assert.deepEqual(await runJob({...base,reconcileReference:async()=>{reads++;}}),{status:'empty'});
  assert.equal(reads,4);
});

test('disabled runner, unsafe lease durations and wrong lease identifiers never complete jobs', async t => {
  const f=fixture(t), store=f.store();
  await store.enqueue(ref);
  await assert.rejects(runJob({enabled:true,environment:'live',store,reconcileReference:async()=>{throw new Error('unexpected');}}),
    {message:'STRIPE_JOB_RUNNER_DISABLED'});
  for (const leaseMs of [0,999,300001,Infinity]) {
    await assert.rejects(store.leaseNextStripeEvent({now:200,leaseMs}),{message:'INVALID_SANDBOX_STORE_INPUT'});
  }
  const {lease}=await store.leaseNextStripeEvent({now:200});
  await assert.rejects(store.completeStripeEvent({eventId:ref.eventId,leaseId:'forged',now:201}),
    {message:'INVALID_SANDBOX_STORE_INPUT'});
  assert.deepEqual(await store.completeStripeEvent({eventId:'evt_other',leaseId:lease.leaseId,now:201}),{status:'lease-lost'});
  assert.deepEqual(await store.completeStripeEvent({eventId:ref.eventId,leaseId:lease.leaseId,now:201}),{status:'completed'});
});

test('lease acquisition commit failure leaves the job immediately recoverable', async t => {
  const f=fixture(t), store=f.store();
  await store.enqueue(ref);
  f.failCommit();
  await assert.rejects(store.leaseNextStripeEvent({now:200}),{message:'SANDBOX_STORE_UNAVAILABLE'});
  const next=await f.store().leaseNextStripeEvent({now:200});
  assert.equal(next.status,'leased');
  assert.equal(next.lease.attempt,1);
});

test('runner cannot acknowledge after its lease expires even if reconciliation finished', async t => {
  const f=fixture(t), store=f.store();
  await store.enqueue(ref);
  let now=200;
  const opts={enabled:true,environment:'sandbox',store,clock:()=>now};
  assert.deepEqual(await runJob({...opts,reconcileReference:async()=>{
    now=180200;
    return {status:'reconciled',access:'active',revision:1};
  }}),{status:'lease-lost'});
  // The repeated job must obtain canonical data and a new revision again.
  assert.deepEqual(await runJob({...opts,reconcileReference:async()=>({status:'reconciled',access:'revoked',revision:2})}),
    {status:'completed'});
  assert.deepEqual(await store.leaseNextStripeEvent({now:180201}),{status:'empty'});
});

const customerId='cus_fixture';
const fingerprint='a'.repeat(64);
const checkoutConfig={
  enabled:true,environment:'sandbox',apiKey:['rk','test','FixtureOnly'].join('_'),
  origin:'https://dietear.example',priceIds:{1:'price_one',3:'price_three',6:'price_six',12:'price_year'},
};
function checkoutSdk({onCreate=()=>{},sessionId='cs_test_fixture'}={}) {
  const calls=[];
  class MockStripe {
    constructor() {
      this.customers={retrieve:async id=>({id,object:'customer',livemode:false})};
      this.prices={retrieve:async id=>({
        id,object:'price',livemode:false,active:true,type:'recurring',billing_scheme:'per_unit',
        unit_amount:100,custom_unit_amount:null,transform_quantity:null,
        recurring:{usage_type:'licensed',interval:'month',interval_count:3},
      })};
      this.checkout={sessions:{create:async (params,options)=>{
        calls.push({params,options});
        onCreate();
        return {id:sessionId,object:'checkout.session',livemode:false,mode:'subscription',
          customer:params.customer,client_reference_id:params.client_reference_id,
          url:'https://checkout.stripe.com/c/pay/'+sessionId};
      }}};
    }
  }
  return {StripeClient:MockStripe,calls};
}

test('one-to-one Stripe customer ownership is durable, immutable and does not grant access', async t=>{
  const f=fixture(t), a=f.store(), b=f.store();
  assert.deepEqual(await a.prepareStripeCheckout({accountId,months:3,requestFingerprint:fingerprint,now:200}),{status:'not-bound'});
  assert.deepEqual(await a.bindStripeCustomer({accountId,customerId}),{status:'bound'});
  assert.deepEqual(await b.bindStripeCustomer({accountId,customerId}),{status:'bound'});
  assert.deepEqual(await b.bindStripeCustomer({accountId:'other',customerId}),{status:'conflict'});
  assert.deepEqual(await b.bindStripeCustomer({accountId,customerId:'cus_other'}),{status:'conflict'});
  assert.deepEqual(await b.prepareStripeCheckout({accountId:'other',months:3,requestFingerprint:fingerprint,now:200}),{status:'not-bound'});
  assert.deepEqual(await b.listRecords(accountId),[]);
});

test('attempt is reused across connections; altered plan/config or expired window never mints another', async t=>{
  const f=fixture(t), a=f.store(), b=f.store();
  await a.bindStripeCustomer({accountId,customerId});
  const input={accountId,months:3,requestFingerprint:fingerprint,now:200};
  const first=await a.prepareStripeCheckout(input);
  assert.equal(first.status,'ready');
  assert.equal(first.sessionId,null);
  assert.deepEqual(await b.prepareStripeCheckout({...input,now:500}),first);
  for (const patch of [{months:6},{requestFingerprint:'b'.repeat(64)},{now:1800201},{now:199}]) {
    assert.deepEqual(await b.prepareStripeCheckout({...input,...patch}),{status:'reconciliation-required'});
  }
  await b.claimSource(key);
  assert.deepEqual(await a.prepareStripeCheckout(input),{status:'reconciliation-required'});
});

test('session reference can only attach to its own attempt and cannot be replaced or shared', async t=>{
  const f=fixture(t), store=f.store();
  await store.bindStripeCustomer({accountId,customerId});
  await store.bindStripeCustomer({accountId:'other',customerId:'cus_other'});
  const make=accountId=>store.prepareStripeCheckout({accountId,months:3,requestFingerprint:fingerprint,now:200});
  const a=await make(accountId), b=await make('other');
  const attach={accountId,attemptId:a.attempt.id,sessionId:'cs_test_fixture'};
  assert.deepEqual(await store.attachStripeCheckoutSession({...attach,accountId:'other'}),{status:'conflict'});
  assert.deepEqual(await store.attachStripeCheckoutSession(attach),{status:'recorded'});
  assert.deepEqual(await f.store().attachStripeCheckoutSession(attach),{status:'recorded'});
  assert.deepEqual(await store.attachStripeCheckoutSession({...attach,sessionId:'cs_test_different'}),{status:'conflict'});
  await assert.rejects(store.attachStripeCheckoutSession({...attach,accountId:'other',attemptId:b.attempt.id}),{message:'SANDBOX_STORE_UNAVAILABLE'});
  await assert.rejects(store.attachStripeCheckoutSession({...attach,sessionId:'cs_live_fixture'}),{message:'INVALID_SANDBOX_STORE_INPUT'});
  assert.equal((await make(accountId)).sessionId,attach.sessionId);
  assert.equal((await make('other')).sessionId,null);
});

test('durable Checkout retries same UUID/parameters after the provider succeeds but database recording fails', async t=>{
  const f=fixture(t), store=f.store();
  await store.bindStripeCustomer({accountId,customerId});
  let first=true;
  const sdk=checkoutSdk({onCreate:()=>{if(first){first=false;f.failCommit();}}});
  const opts={StripeClient:sdk.StripeClient,config:checkoutConfig,accountId,months:3,clock:()=>200};
  await assert.rejects(beginCheckout({...opts,store}),{code:'CHECKOUT_STORE_UNAVAILABLE'});
  const result=await beginCheckout({...opts,store:f.store()});
  assert.equal(result.sessionId,'cs_test_fixture');
  assert.equal(sdk.calls.length,2);
  assert.deepEqual(sdk.calls[0],sdk.calls[1]);
  assert.match(sdk.calls[0].options.idempotencyKey,/^dietear-sandbox-checkout-[0-9a-f-]{36}$/);
  assert.deepEqual(await store.listRecords(accountId),[]);
  await assert.rejects(beginCheckout({...opts,store,config:{...checkoutConfig,origin:'https://changed.example'}}),
    {code:'CHECKOUT_RECONCILIATION_REQUIRED'});
  await assert.rejects(beginCheckout({...opts,store,months:6}),{code:'CHECKOUT_RECONCILIATION_REQUIRED'});
  assert.equal(sdk.calls.length,2);
});

test('durable Checkout never calls provider before committed attempt; blocks new session after prior ID', async t=>{
  const f=fixture(t), store=f.store(), sdk=checkoutSdk();
  const opts={StripeClient:sdk.StripeClient,config:checkoutConfig,accountId,months:3,clock:()=>200,store};
  await assert.rejects(beginCheckout(opts),{code:'CUSTOMER_NOT_BOUND'});
  await store.bindStripeCustomer({accountId,customerId});
  f.failCommit();
  await assert.rejects(beginCheckout(opts),{code:'CHECKOUT_STORE_UNAVAILABLE'});
  assert.equal(sdk.calls.length,0);
  await beginCheckout(opts);
  const second=checkoutSdk({sessionId:'cs_test_other'});
  await assert.rejects(beginCheckout({...opts,StripeClient:second.StripeClient}),{code:'CHECKOUT_SESSION_CONFLICT'});
  await assert.rejects(beginCheckout({...opts,clock:()=>1800201}),{code:'CHECKOUT_RECONCILIATION_REQUIRED'});
  assert.equal(sdk.calls.length,1);
});

test('durable Checkout records late provider response for reconciliation but never returns an expired link', async t=>{
  const f=fixture(t), store=f.store();
  await store.bindStripeCustomer({accountId,customerId});
  let now=200;
  const sdk=checkoutSdk({onCreate:()=>{now=1800201;}});
  const opts={StripeClient:sdk.StripeClient,config:checkoutConfig,accountId,months:3,clock:()=>now,store};
  await assert.rejects(beginCheckout(opts),{code:'CHECKOUT_RECONCILIATION_REQUIRED'});
  await assert.rejects(beginCheckout(opts),{code:'CHECKOUT_RECONCILIATION_REQUIRED'});
  assert.equal(sdk.calls.length,1);
  assert.deepEqual(await store.listRecords(accountId),[]);
});
