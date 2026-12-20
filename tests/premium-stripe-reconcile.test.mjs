import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectStripeSandboxSubscription as inspect } from '../lib/premium/stripe-reconcile.mjs';
import { accessFor } from '../lib/premium/entitlements.mjs';
import { reconcileBoundStripeSandboxSubscription as reconcile } from '../lib/premium/stripe-sandbox-worker.mjs';

const now = 1700000000000;
const start = now / 1000 - 1000;
const end = now / 1000 + 1000;
const accountId = 'account-a';
const binding = { accountId, customerId: 'cus_fixture', subscriptionId: 'sub_fixture' };
const config = {
  enabled: true, environment: 'sandbox', apiKey: ['rk','test','FixtureOnly'].join('_'),
  priceIds: { 1:'price_one', 3:'price_three', 6:'price_six', 12:'price_year' },
};
const list = (...data) => ({ object:'list', has_more:false, data });
function setup({ months = 3, mutate = () => {}, override = {}, fail = '' } = {}) {
  const price = {
    id:config.priceIds[months], object:'price', livemode:false, type:'recurring',
    billing_scheme:'per_unit', custom_unit_amount:null, transform_quantity:null,
    unit_amount:100, currency:'eur', recurring:{
      interval:months === 12 ? 'year' : 'month', interval_count:months === 12 ? 1 : months, usage_type:'licensed',
    },
  };
  const item = { id:'si_fixture', object:'subscription_item', subscription:binding.subscriptionId,
    quantity:1, price, current_period_start:start, current_period_end:end };
  const sub = { id:binding.subscriptionId, object:'subscription', livemode:false, customer:binding.customerId,
    status:'active', collection_method:'charge_automatically', cancel_at_period_end:false,
    cancel_at:null, pause_collection:null, ended_at:null, pending_update:null,
    items:list(item), latest_invoice:'in_fixture' };
  const line = { id:'il_fixture', object:'line_item', livemode:false, invoice:'in_fixture',
    parent:{ type:'subscription_item_details', subscription_item_details:{
      subscription:binding.subscriptionId, subscription_item:item.id, proration:false,
    }}, pricing:{ type:'price_details', price_details:{ price:price.id } },
    quantity:1, quantity_decimal:'1', currency:'eur', amount:100, period:{start,end} };
  const invoice = { id:'in_fixture', object:'invoice', livemode:false, customer:binding.customerId,
    parent:{type:'subscription_details', subscription_details:{ subscription:binding.subscriptionId }},
    billing_reason:'subscription_create', status:'paid', amount_paid:100, amount_remaining:0,
    total:100, currency:'eur', post_payment_credit_notes_amount:0, pre_payment_credit_notes_amount:0, lines:list(line) };
  const payment = { id:'inpay_fixture', object:'invoice_payment', livemode:false, status:'paid',
    invoice:invoice.id, currency:'eur', amount_paid:100, payment:{type:'payment_intent', payment_intent:'pi_fixture'} };
  const payments = list(payment);
  const charge = { id:'ch_fixture', object:'charge', livemode:false, customer:binding.customerId,
    payment_intent:'pi_fixture', currency:'eur', status:'succeeded', paid:true, captured:true,
    amount_captured:100, amount_refunded:0, refunded:false, disputed:false };
  const intent = { id:'pi_fixture', object:'payment_intent', livemode:false, customer:binding.customerId,
    status:'succeeded', currency:'eur', amount_received:100, review:null, latest_charge:charge };
  const warnings = list();
  const data = { sub, item, price, invoice, line, payment, payments, intent, charge, warnings };
  mutate(data);
  const calls = [];
  class MockStripe {
    constructor(key, options) {
      calls.push(['client',key,options]);
      const get = (name, value) => async (...args) => {
        calls.push([name,...args]); if (fail === name) throw new Error('private provider details'); return value;
      };
      this.subscriptions = { retrieve:get('subscription',sub) };
      this.invoices = { retrieve:get('invoice',invoice) };
      this.invoicePayments = { list:get('payments',payments) };
      this.paymentIntents = { retrieve:get('intent',intent) };
      this.radar = { earlyFraudWarnings:{ list:get('warnings',warnings) } };
    }
  }
  return { calls, data, StripeClient:MockStripe, run: () => inspect({ StripeClient:MockStripe, config, accountId, binding, now, ...override }) };
}
test('four paid test plans produce candidates compatible with access policy', async () => {
  for (const months of [1,3,6,12]) {
    const { run,calls } = setup({months});
    const result = await run();
    assert.equal(result.eligible,true); assert.equal(result.record.months,months);
    assert.equal(accessFor({accountId,records:[result.record],now}),true);
    assert.equal(accessFor({accountId:'other',records:[result.record],now}),false);
    assert.equal(accessFor({accountId,records:[result.record],now:end*1000}),false);
    assert.deepEqual(calls.slice(1), [
      ['subscription','sub_fixture'], ['invoice','in_fixture'], ['payments',{invoice:'in_fixture',limit:2}],
      ['intent','pi_fixture',{expand:['latest_charge']}], ['warnings',{charge:'ch_fixture',limit:1}],
    ]);
  }
});
test('scheduled cancellation preserves only paid time; actual cancellation denies', async () => {
  const { run } = setup({mutate:({sub})=>{sub.cancel_at_period_end=true;sub.cancel_at=end-500;}});
  const result = await run();
  assert.equal(result.record.status,'cancelled'); assert.equal(result.record.expiresAt,(end-500)*1000);
  assert.equal(accessFor({accountId,records:[result.record],now:(end-500)*1000}),false);
  for (const status of ['canceled','unpaid','past_due','incomplete','incomplete_expired','paused','trialing']) {
    assert.equal((await setup({mutate:({sub})=>{sub.status=status;}}).run()).eligible,false);
  }
});
test('live mode, disabled config and wrong bindings never call the SDK', async () => {
  for (const [override,code] of [
    [{config:{...config,environment:'live'}},'RECONCILIATION_DISABLED'],
    [{config:{...config,enabled:false}},'RECONCILIATION_DISABLED'],
    [{config:{...config,apiKey:['rk','live','Fixture'].join('_')}},'INVALID_SANDBOX_KEY'],
    [{accountId:'attacker'},'CUSTOMER_NOT_BOUND'],
    [{binding:{...binding,subscriptionId:'invalid'}},'CUSTOMER_NOT_BOUND'],
    [{config:{...config,priceIds:{1:'price_one'}}},'INVALID_PRICE_CATALOG'],
  ]) {
    const {run,calls} = setup({override}); await assert.rejects(run,{code}); assert.equal(calls.length,0);
  }
});
test('deny incorrect customer, live provider objects, wrong plan or invalid period', async () => {
  for (const [mutate,reason] of [
    [({sub})=>{sub.customer='cus_other';},'UNVERIFIED_SUBSCRIPTION'],
    [({sub})=>{sub.livemode=true;},'UNVERIFIED_SUBSCRIPTION'],
    [({price})=>{price.id='price_forged';},'UNVERIFIED_PLAN'],
    [({price})=>{price.recurring.interval_count=1;},'UNVERIFIED_PLAN'],
    [({item})=>{item.quantity=2;},'UNVERIFIED_PLAN'],
    [({sub})=>{sub.items.has_more=true;},'UNVERIFIED_PLAN'],
    [({item})=>{item.current_period_end=now/1000;},'OUTSIDE_PAID_PERIOD'],
    [({item})=>{item.current_period_start=now/1000+1;},'OUTSIDE_PAID_PERIOD'],
    [({sub})=>{sub.pause_collection={};},'INACTIVE_SUBSCRIPTION'],
  ]) assert.deepEqual(await setup({mutate}).run(),{eligible:false,reason});
});
test('paid status alone is not enough: reject unrelated, zero, pending, partial or credited invoices', async () => {
  for (const mutate of [
    ({invoice})=>{invoice.parent.subscription_details.subscription='sub_other';},
    ({invoice})=>{invoice.status='open';},
    ({invoice})=>{invoice.amount_paid=0;},
    ({invoice})=>{invoice.amount_remaining=1;},
    ({invoice})=>{invoice.post_payment_credit_notes_amount=1;},
    ({invoice})=>{invoice.customer='cus_other';},
  ]) assert.deepEqual(await setup({mutate}).run(),{eligible:false,reason:'UNVERIFIED_INVOICE'});
});
test('reject old paid invoice lines, mixed/prorated or different subscription item', async () => {
  for (const mutate of [
    ({line})=>{line.period.end=end-1;},
    ({line})=>{line.parent.subscription_item_details.proration=true;},
    ({line})=>{line.parent.subscription_item_details.subscription_item='si_other';},
    ({line})=>{line.pricing.price_details.price='price_forged';},
    ({invoice})=>{invoice.lines.has_more=true;},
    ({line})=>{line.quantity_decimal='1.5';},
  ]) assert.deepEqual(await setup({mutate}).run(),{eligible:false,reason:'UNVERIFIED_INVOICE_PERIOD'});
});
test('reject manual/ambiguous payments, pending intent and cross-account intent', async () => {
  for (const mutate of [
    ({payment})=>{payment.payment.type='payment_record';},
    ({payment})=>{payment.status='open';},
    ({payment})=>{payment.amount_paid=99;},
    ({payments})=>{payments.has_more=true;},
    ({intent})=>{intent.status='processing';},
    ({intent})=>{intent.customer='cus_other';},
    ({intent})=>{intent.review='prv_review';},
  ]) assert.deepEqual(await setup({mutate}).run(),{eligible:false,reason:'UNVERIFIED_PAYMENT'});
});
test('refunds, disputes, uncaptured charges and fraud warnings all deny', async () => {
  for (const mutate of [
    ({charge})=>{charge.amount_refunded=1;},
    ({charge})=>{charge.refunded=true;},
    ({charge})=>{charge.disputed=true;},
    ({charge})=>{charge.captured=false;},
    ({charge})=>{charge.livemode=true;},
    ({warnings})=>{warnings.data.push({id:'issfr_fixture'});},
    ({warnings})=>{warnings.has_more=true;},
  ]) assert.deepEqual(await setup({mutate}).run(),{eligible:false,reason:'PAYMENT_AT_RISK'});
});
test('provider errors are retryable, sanitized and never yield a grant', async () => {
  for (const fail of ['subscription','invoice','payments','intent','warnings']) {
    await assert.rejects(setup({fail}).run(),{code:'PROVIDER_UNAVAILABLE',message:'PROVIDER_UNAVAILABLE'});
  }
});

// Exercise the real sandbox inspector through the worker, with a simulated
// Stripe SDK and revisioned store. No external calls or database service.
function workerFixture(options = {}) {
  const fx = setup(options);
  const key = { accountId,provider:'stripe',sourceRef:binding.subscriptionId };
  let revision = 0, record = null, owned = true;
  const store = {
    async getOwnedRevision(input) {
      assert.deepEqual(input,key);
      fx.calls.push(['revision',revision]);
      return owned ? {status:'owned',revision} : {status:'not-owned'};
    },
    async applyVerified(input) {
      const {expectedRevision, record:next, ...source} = input;
      assert.deepEqual(source,key);
      fx.calls.push(['apply',expectedRevision,next]);
      if (revision !== expectedRevision || !owned) return {status:'stale-or-unowned'};
      record = next;
      return {status:'applied',revision:++revision};
    },
  };
  return { ...fx, store, unown:()=>{owned=false;}, compete:()=>{revision++;record=null;},
    record:()=>record, run:overrides=>reconcile({store, StripeClient:fx.StripeClient,
      config, accountId, binding, clock:()=>now, ...overrides}) };
}
test('worker verifies after revision read; cancellation, revocation and restoration update bound access', async () => {
  const f = workerFixture({months:6});
  assert.deepEqual(await f.run(),{status:'reconciled',access:'active',revision:1});
  assert.deepEqual(f.calls[0],['revision',0]);
  assert.equal(f.calls[1][0],'client');
  assert.equal(f.calls.at(-1)[0],'apply');
  assert.equal(f.record().months,6);
  f.data.sub.cancel_at_period_end = true;
  assert.deepEqual(await f.run(),{status:'reconciled',access:'cancelled',revision:2});
  assert.equal(accessFor({accountId,records:[f.record()],now}),true);
  f.data.charge.disputed = true;
  assert.deepEqual(await f.run(),{status:'reconciled',access:'revoked',revision:3});
  assert.equal(f.record(),null);
  f.data.charge.disputed = false;
  assert.deepEqual(await f.run(),{status:'reconciled',access:'cancelled',revision:4});
  assert.equal(f.record().status,'cancelled');
});
test('worker discards an older positive snapshot when a competing revision revokes it', async () => {
  const f = workerFixture();
  const write = f.store.applyVerified;
  let writes = 0;
  f.store.applyVerified = async input => {
    if (++writes === 1) {
      assert.equal(input.record.status,'active');
      f.data.sub.status = 'canceled';
      f.compete();
    }
    return write(input);
  };
  assert.deepEqual(await f.run(),{status:'reconciled',access:'revoked',revision:2});
  assert.equal(f.record(),null);
  assert.deepEqual(f.calls.filter(c=>c[0]==='revision'),[['revision',0],['revision',1]]);
  assert.equal(f.calls.filter(c=>c[0]==='subscription').length,2);
  assert.equal(f.calls.at(-1)[2],null);
});
test('worker terminates after bounded conflicts and requires fresh retry', async () => {
  const f = workerFixture();
  const write=f.store.applyVerified;
  f.store.applyVerified=async input=>{f.compete();return write(input);};
  await assert.rejects(f.run(),{message:'RECONCILIATION_RETRY_REQUIRED'});
  assert.equal(f.calls.filter(c=>c[0]==='subscription').length,3);
  assert.equal(f.record(),null);
});
test('worker cannot access unowned bindings, disabled mode or a different account', async () => {
  const f = workerFixture();
  await assert.rejects(f.run({config:{...config,environment:'live'}}),{message:'RECONCILIATION_DISABLED'});
  await assert.rejects(f.run({accountId:'other'}),{message:'INVALID_RECONCILIATION_BINDING'});
  assert.equal(f.calls.length,0);
  f.unown();
  assert.deepEqual(await f.run(),{status:'not-owned'});
  assert.deepEqual(f.calls,[['revision',0]]);
});
test('worker preserves records on provider error and never reports uncommitted success', async () => {
  const unavailable = workerFixture({fail:'intent'});
  await assert.rejects(unavailable.run(),{message:'PROVIDER_UNAVAILABLE'});
  assert.equal(unavailable.calls.some(c=>c[0]==='apply'),false);
  const f = workerFixture();
  f.store.applyVerified = async ()=>{throw new Error('SANDBOX_STORE_UNAVAILABLE');};
  await assert.rejects(f.run(),{message:'SANDBOX_STORE_UNAVAILABLE'});
  assert.equal(f.record(),null);
});
test('worker does not grant a candidate that expires during verification', async () => {
  const f = workerFixture();
  let reads = 0;
  assert.deepEqual(await f.run({clock:()=>++reads===1?now:end*1000}),
    {status:'reconciled',access:'revoked',revision:1});
  assert.equal(f.record(),null);
});
