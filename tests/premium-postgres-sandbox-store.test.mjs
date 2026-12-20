import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createPostgresSandboxStore as createStore } from '../lib/premium/postgres-sandbox-store.mjs';
import { accessFor } from '../lib/premium/entitlements.mjs';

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
  let failCommit = false, opens = 0, releases = 0;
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
          const args = [];
          const translated = sql.replace(/\$(\d+)/g, (_, i) => { args.push(params[Number(i)-1]); return '?'; });
          const stmt = db.prepare(translated);
          if (/^SELECT\b|\bRETURNING\b/i.test(sql)) {
            const rows = stmt.all(...args).map(row => Object.fromEntries(Object.entries(row).map(([k,v]) =>
              [k, v !== null && ['revision','starts_at_ms','expires_at_ms','created_at_seconds'].includes(k) ? String(v) : v])));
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
