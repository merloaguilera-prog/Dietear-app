import test from 'node:test';
import assert from 'node:assert/strict';
import { createStripeSandboxCheckout as checkout } from '../lib/premium/stripe-checkout.mjs';

const now = 1700000000000;
const binding = { accountId: 'account-a', customerId: 'cus_fixture' };
const attempt = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  accountId: binding.accountId, customerId: binding.customerId, months: 3, createdAt: now,
};
const config = {
  enabled: true, environment: 'sandbox', apiKey: ['rk', 'test', 'FixtureOnly'].join('_'),
  origin: 'https://dietear.example', priceIds: { 1: 'price_one', 3: 'price_three', 6: 'price_six', 12: 'price_year' },
};
function setup({ pricePatch = {}, customerPatch = {}, sessionPatch = {}, fail = '', options = {} } = {}) {
  const calls = [];
  class MockStripe {
    constructor(key, settings) {
      calls.push(['client', key, settings]);
      this.customers = { retrieve: async id => {
        calls.push(['customer', id]);
        if (fail === 'retrieve') throw new Error('private provider details');
        return { id, object: 'customer', livemode: false, ...customerPatch };
      }};
      this.prices = { retrieve: async id => {
        calls.push(['price', id]);
        const months = Number(Object.keys(config.priceIds).find(m => config.priceIds[m] === id));
        return {
          id, object: 'price', livemode: false, active: true, type: 'recurring',
          billing_scheme: 'per_unit', unit_amount: 100, custom_unit_amount: null, transform_quantity: null,
          recurring: { usage_type: 'licensed', interval: months === 12 ? 'year' : 'month', interval_count: months === 12 ? 1 : months },
          ...pricePatch,
        };
      }};
      this.checkout = { sessions: { create: async (params, requestOptions) => {
        calls.push(['session', params, requestOptions]);
        if (fail === 'create') throw new Error('private provider details');
        return {
          id: 'cs_test_fixture', object: 'checkout.session', livemode: false, mode: 'subscription',
          customer: params.customer, client_reference_id: params.client_reference_id,
          url: 'https://checkout.stripe.com/c/pay/cs_test_fixture', ...sessionPatch,
        };
      }}};
    }
  }
  const input = { StripeClient: MockStripe, config, accountId: binding.accountId, binding, attempt, now, ...options };
  return { calls, run: () => checkout(input) };
}
test('all four plans use server catalog prices, with no grant or client price', async () => {
  for (const months of [1, 3, 6, 12]) {
    const { run, calls } = setup({ options: { attempt: { ...attempt, months, priceId: 'price_forged' } } });
    assert.deepEqual(await run(), { sessionId: 'cs_test_fixture', checkoutUrl: 'https://checkout.stripe.com/c/pay/cs_test_fixture' });
    const [, params] = calls.find(c => c[0] === 'session');
    assert.deepEqual(params.line_items, [{ price: config.priceIds[months], quantity: 1 }]);
    assert.equal(params.mode, 'subscription');
    assert.equal(params.customer, binding.customerId);
    assert.equal(params.client_reference_id, attempt.id);
    assert.equal(params.success_url, 'https://dietear.example/?premium=checkout-return');
    assert.equal(params.cancel_url, 'https://dietear.example/?premium=checkout-cancelled');
    assert.equal(Object.hasOwn(params, 'payment_method_types'), false);
  }
});
test('disabled and live keys fail before constructing the SDK', async () => {
  for (const [patch, code] of [
    [{ enabled: false }, 'CHECKOUT_DISABLED'],
    [{ environment: 'live' }, 'CHECKOUT_DISABLED'],
    [{ apiKey: ['rk', 'live', 'FixtureOnly'].join('_') }, 'INVALID_SANDBOX_KEY'],
    [{ apiKey: ['pk', 'test', 'FixtureOnly'].join('_') }, 'INVALID_SANDBOX_KEY'],
    [{ apiKey: '' }, 'INVALID_SANDBOX_KEY'],
  ]) {
    const { run, calls } = setup({ options: { config: { ...config, ...patch } } });
    await assert.rejects(run, { code }); assert.equal(calls.length, 0);
  }
});
test('reject incomplete/duplicate prices and unsafe origin', async () => {
  for (const [patch, code] of [
    [{ priceIds: { 1: 'price_one' } }, 'INVALID_PRICE_CATALOG'],
    [{ priceIds: { ...config.priceIds, 3: config.priceIds[1] } }, 'INVALID_PRICE_CATALOG'],
    [{ origin: 'http://dietear.example' }, 'INVALID_ORIGIN'],
    [{ origin: 'https://dietear.example@attacker.example/' }, 'INVALID_ORIGIN'],
    [{ origin: 'https://dietear.example/path' }, 'INVALID_ORIGIN'],
  ]) {
    const { run, calls } = setup({ options: { config: { ...config, ...patch } } });
    await assert.rejects(run, { code }); assert.equal(calls.length, 0);
  }
});
test('reject wrong account/customer binding and invalid or expired purchase attempts', async () => {
  for (const [options, code] of [
    [{ accountId: 'account-b' }, 'CUSTOMER_NOT_BOUND'],
    [{ binding: { ...binding, customerId: 'cus_other' } }, 'INVALID_PURCHASE_ATTEMPT'],
    [{ attempt: { ...attempt, accountId: 'account-b' } }, 'INVALID_PURCHASE_ATTEMPT'],
    [{ attempt: { ...attempt, months: '3' } }, 'INVALID_PURCHASE_ATTEMPT'],
    [{ attempt: { ...attempt, createdAt: now + 1 } }, 'INVALID_PURCHASE_ATTEMPT'],
    [{ attempt: { ...attempt, createdAt: now - 1800001 } }, 'INVALID_PURCHASE_ATTEMPT'],
    [{ attempt: { ...attempt, id: 'invalid' } }, 'INVALID_PURCHASE_ATTEMPT'],
  ]) {
    const { run, calls } = setup({ options });
    await assert.rejects(run, { code }); assert.equal(calls.length, 0);
  }
});
test('retries reuse the same Stripe idempotency key and request parameters', async () => {
  const { run, calls } = setup();
  await run(); await run();
  const requests = calls.filter(c => c[0] === 'session');
  assert.equal(requests.length, 2);
  assert.deepEqual(requests[0], requests[1]);
  assert.equal(requests[0][2].idempotencyKey, 'dietear-sandbox-checkout-' + attempt.id);
});
test('provider must confirm sandbox customer and exact recurring plan before creating Checkout', async () => {
  for (const patch of [
    { customerPatch: { livemode: true } }, { customerPatch: { deleted: true } },
    { customerPatch: { id: 'cus_other' } },
    { pricePatch: { livemode: true } }, { pricePatch: { active: false } },
    { pricePatch: { unit_amount: 0 } }, { pricePatch: { type: 'one_time' } },
    { pricePatch: { recurring: { interval: 'month', interval_count: 1, usage_type: 'licensed' } } },
    { pricePatch: { billing_scheme: 'tiered' } },
  ]) {
    const { run, calls } = setup(patch);
    await assert.rejects(run, { code: patch.customerPatch ? 'INVALID_SANDBOX_CUSTOMER' : 'PRICE_PLAN_MISMATCH' });
    assert.equal(calls.some(c => c[0] === 'session'), false);
  }
});
test('provider errors are sanitized and do not return data or secrets', async () => {
  for (const [fail, code] of [['retrieve', 'PROVIDER_UNAVAILABLE'], ['create', 'CHECKOUT_CREATION_FAILED']]) {
    const { run } = setup({ fail }); await assert.rejects(run, { message: code, code });
  }
});
test('reject unexpected provider responses and redirect destinations', async () => {
  for (const sessionPatch of [
    { livemode: true }, { id: 'cs_live_fixture' }, { customer: 'cus_other' },
    { client_reference_id: 'other' }, { url: 'https://checkout.stripe.com.attacker.example/' },
    { url: null }, { url: 'https://user@checkout.stripe.com/' },
  ]) {
    const { run } = setup({ sessionPatch });
    await assert.rejects(run, { code: 'INVALID_CHECKOUT_RESPONSE' });
  }
});
