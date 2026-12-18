import { validPlan, PLAN_MONTHS } from './entitlements.mjs';

// Server-only adapter. Pass the Stripe SDK constructor, never a browser client.
// The caller MUST authenticate the account and load its customer binding and
// purchase attempt from a durable store. No HTTP endpoint is exposed here.
const API_VERSION = '2026-12-16.endive';
const ATTEMPT_TTL_MS = 30 * 60 * 1000;
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const STRIPE_ID = (value, prefix) =>
  typeof value === 'string' && value.length <= 255 &&
  value.startsWith(prefix) && /^[a-zA-Z0-9]+$/.test(value.slice(prefix.length));
const accountValid = value => typeof value === 'string' && value.length > 0 && value.length <= 200;

export class SandboxCheckoutError extends Error {
  constructor(code) {
    super(code);
    this.name = 'SandboxCheckoutError';
    this.code = code;
  }
}
function requireValid(condition, code) {
  if (!condition) throw new SandboxCheckoutError(code);
}

function sandboxConfig(config) {
  requireValid(config?.enabled === true && config.environment === 'sandbox', 'CHECKOUT_DISABLED');
  // Require a restricted sandbox key; never accept live or publishable keys.
  requireValid(typeof config.apiKey === 'string' && /^rk_test_[A-Za-z0-9]+$/.test(config.apiKey), 'INVALID_SANDBOX_KEY');
  let origin;
  try { origin = new URL(config.origin); } catch { throw new SandboxCheckoutError('INVALID_ORIGIN'); }
  requireValid(origin.protocol === 'https:' && origin.pathname === '/' && !origin.search &&
    !origin.hash && !origin.username && !origin.password && !origin.port, 'INVALID_ORIGIN');
  requireValid(config.priceIds && typeof config.priceIds === 'object', 'INVALID_PRICE_CATALOG');
  const ids = PLAN_MONTHS.map(months => Object.hasOwn(config.priceIds, months) ? config.priceIds[months] : null);
  requireValid(ids.every(id => STRIPE_ID(id, 'price_')) && new Set(ids).size === PLAN_MONTHS.length, 'INVALID_PRICE_CATALOG');
  return { origin: origin.origin, priceIds: config.priceIds };
}

function matchesPrice(price, expectedId, months) {
  const recurring = price?.recurring;
  const intervalMonths = recurring?.interval === 'month' ? recurring.interval_count
    : recurring?.interval === 'year' && recurring.interval_count === 1 ? 12 : null;
  return price?.id === expectedId && price.object === 'price' && price.livemode === false &&
    price.active === true && price.type === 'recurring' && price.billing_scheme === 'per_unit' &&
    recurring?.usage_type === 'licensed' && Number.isSafeInteger(price.unit_amount) &&
    price.unit_amount > 0 && price.custom_unit_amount == null && price.transform_quantity == null &&
    intervalMonths === months;
}

/**
 * Creates a hosted test Checkout Session, not a subscription entitlement.
 * accountId comes from the authenticated server session; binding and attempt
 * come from the server database. Each attempt ID is a globally unique UUID
 * issued once by the server, scoped to a single account/customer/plan and
 * reused for retries. Before routing real sandbox traffic, atomically enforce
 * one open purchase attempt / subscription per account in that database.
 * This module neither handles fulfillment nor stores payment state.
 */
export async function createStripeSandboxCheckout({ StripeClient, config, accountId, binding, attempt, now = Date.now() } = {}) {
  const settings = sandboxConfig(config);
  requireValid(typeof StripeClient === 'function', 'SDK_UNAVAILABLE');
  requireValid(accountValid(accountId) && binding?.accountId === accountId &&
    STRIPE_ID(binding?.customerId, 'cus_'), 'CUSTOMER_NOT_BOUND');
  requireValid(attempt?.accountId === accountId && attempt.customerId === binding.customerId &&
    typeof attempt.id === 'string' && UUID_V4.test(attempt.id) && validPlan(attempt.months) &&
    Number.isSafeInteger(now) && now >= 0 && Number.isSafeInteger(attempt.createdAt) &&
    attempt.createdAt >= 0 && attempt.createdAt <= now && now - attempt.createdAt <= ATTEMPT_TTL_MS,
    'INVALID_PURCHASE_ATTEMPT');
  const priceId = settings.priceIds[attempt.months];
  let customer, price, stripe;
  try {
    stripe = new StripeClient(config.apiKey, { apiVersion: API_VERSION, maxNetworkRetries: 1, timeout: 10000 });
    [customer, price] = await Promise.all([
      stripe.customers.retrieve(binding.customerId),
      stripe.prices.retrieve(priceId),
    ]);
  } catch {
    // Never return provider messages, keys, or raw objects to the caller.
    throw new SandboxCheckoutError('PROVIDER_UNAVAILABLE');
  }
  requireValid(customer?.object === 'customer' && customer.id === binding.customerId &&
    customer.deleted !== true && customer.livemode === false, 'INVALID_SANDBOX_CUSTOMER');
  requireValid(matchesPrice(price, priceId, attempt.months), 'PRICE_PLAN_MISMATCH');
  let session;
  try {
    session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer: binding.customerId,
      client_reference_id: attempt.id,
      line_items: [{ price: priceId, quantity: 1 }],
      integration_identifier: 'dietear-sandbox-premium-pgrxqnje',
      // A return page is never proof of payment. The future handler must
      // reconcile verified lifecycle events with the stored customer binding.
      success_url: settings.origin + '/?premium=checkout-return',
      cancel_url: settings.origin + '/?premium=checkout-cancelled',
    }, { idempotencyKey: 'dietear-sandbox-checkout-' + attempt.id });
  } catch {
    throw new SandboxCheckoutError('CHECKOUT_CREATION_FAILED');
  }
  let url;
  try { url = new URL(session?.url); } catch { throw new SandboxCheckoutError('INVALID_CHECKOUT_RESPONSE'); }
  requireValid(session?.object === 'checkout.session' && session.livemode === false &&
    session.mode === 'subscription' && session.customer === binding.customerId &&
    session.client_reference_id === attempt.id && STRIPE_ID(session.id, 'cs_test_') &&
    url.origin === 'https://checkout.stripe.com' && !url.username && !url.password,
    'INVALID_CHECKOUT_RESPONSE');
  return { sessionId: session.id, checkoutUrl: url.href };
}
