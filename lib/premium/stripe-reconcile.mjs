import { PLAN_MONTHS } from './entitlements.mjs';

const API_VERSION = '2026-12-16.endive';
const validId = (id, prefix) => typeof id === 'string' && id.length <= 255 &&
  id.startsWith(prefix) && /^[A-Za-z0-9]+$/.test(id.slice(prefix.length));
const validAccount = id => typeof id === 'string' && id.length > 0 && id.length <= 200;
const validTime = n => Number.isSafeInteger(n) && n >= 0;
const positive = n => Number.isSafeInteger(n) && n > 0;
const secondsToMs = n => validTime(n) && Number.isSafeInteger(n * 1000) ? n * 1000 : null;
const one = list => list?.object === 'list' && list.has_more === false &&
  Array.isArray(list.data) && list.data.length === 1 ? list.data[0] : null;
const exactlyOne = (quantity, decimal) => quantity === 1 &&
  (decimal == null || (typeof decimal === 'string' && /^1(?:\.0+)?$/.test(decimal)));
const deny = reason => ({ eligible: false, reason });
const sandboxObject = (value, kind, id) => value?.object === kind && value.id === id && value.livemode === false;

export class StripeReconciliationError extends Error {
  constructor(code) {
    super(code);
    this.name = 'StripeReconciliationError';
    this.code = code;
  }
}
function requireValid(value, code) {
  if (!value) throw new StripeReconciliationError(code);
}
async function provider(read) {
  try { return await read(); }
  catch { throw new StripeReconciliationError('PROVIDER_UNAVAILABLE'); }
}

/**
 * Read-only sandbox reconciliation. accountId, binding (including the known
 * subscription ID) and catalog MUST come from authenticated server storage,
 * never a webhook payload, browser redirect, metadata or request body.
 * The SDK constructor is injected; only a restricted test key is accepted.
 * The result is a candidate for a future transactional worker, not a grant.
 * The worker must serialize per subscription, replace/revoke stored records
 * on confirmed denial, retry errors, and re-check current data and risks.
 * Deliberately supports only fixed-price single-item, single-payment cycles;
 * ambiguous, credit-based, prorated and partially paid cases fail closed.
 */
export async function inspectStripeSandboxSubscription({
  StripeClient, config, accountId, binding, now = Date.now(),
} = {}) {
  requireValid(config?.enabled === true && config.environment === 'sandbox', 'RECONCILIATION_DISABLED');
  requireValid(typeof config.apiKey === 'string' && /^rk_test_[A-Za-z0-9]+$/.test(config.apiKey), 'INVALID_SANDBOX_KEY');
  requireValid(typeof StripeClient === 'function', 'SDK_UNAVAILABLE');
  requireValid(validAccount(accountId) && binding?.accountId === accountId &&
    validId(binding.customerId, 'cus_') && validId(binding.subscriptionId, 'sub_'), 'CUSTOMER_NOT_BOUND');
  requireValid(validTime(now), 'INVALID_CLOCK');
  const catalog = config.priceIds;
  requireValid(catalog && typeof catalog === 'object', 'INVALID_PRICE_CATALOG');
  const prices = PLAN_MONTHS.map(months => Object.hasOwn(catalog, months) ? catalog[months] : null);
  requireValid(prices.every(id => validId(id, 'price_')) && new Set(prices).size === prices.length, 'INVALID_PRICE_CATALOG');

  const stripe = await provider(() => new StripeClient(config.apiKey, {
    apiVersion: API_VERSION, maxNetworkRetries: 1, timeout: 10000,
  }));
  const customerId = binding.customerId;
  const subscriptionId = binding.subscriptionId;
  const subscription = await provider(() => stripe.subscriptions.retrieve(subscriptionId));
  if (!sandboxObject(subscription, 'subscription', subscriptionId) ||
      subscription.customer !== customerId) return deny('UNVERIFIED_SUBSCRIPTION');
  if (subscription.status !== 'active' || subscription.pause_collection != null ||
      subscription.ended_at != null || subscription.pending_update != null ||
      subscription.collection_method !== 'charge_automatically' ||
      typeof subscription.cancel_at_period_end !== 'boolean') return deny('INACTIVE_SUBSCRIPTION');

  const item = one(subscription.items);
  const price = item?.price;
  const months = PLAN_MONTHS[prices.indexOf(price?.id)];
  const recurrence = price?.recurring;
  const intervalMonths = recurrence?.interval === 'month' ? recurrence.interval_count
    : recurrence?.interval === 'year' && recurrence.interval_count === 1 ? 12 : null;
  if (item?.object !== 'subscription_item' || !validId(item.id, 'si_') ||
      item.subscription !== subscriptionId || !exactlyOne(item.quantity, item.quantity_decimal) ||
      !months || !sandboxObject(price, 'price', prices[PLAN_MONTHS.indexOf(months)]) ||
      price.type !== 'recurring' || price.billing_scheme !== 'per_unit' ||
      price.custom_unit_amount != null || price.transform_quantity != null ||
      recurrence?.usage_type !== 'licensed' || intervalMonths !== months ||
      !positive(price.unit_amount) || !/^[a-z]{3}$/.test(price.currency ?? '')) return deny('UNVERIFIED_PLAN');

  const startsAt = secondsToMs(item.current_period_start);
  const periodEnd = secondsToMs(item.current_period_end);
  const scheduledEnd = subscription.cancel_at == null ? periodEnd : secondsToMs(subscription.cancel_at);
  if (startsAt === null || periodEnd === null || scheduledEnd === null ||
      !(startsAt <= now && now < Math.min(periodEnd, scheduledEnd))) return deny('OUTSIDE_PAID_PERIOD');
  if (!validId(subscription.latest_invoice, 'in_')) return deny('UNVERIFIED_INVOICE');

  const invoice = await provider(() => stripe.invoices.retrieve(subscription.latest_invoice));
  if (!sandboxObject(invoice, 'invoice', subscription.latest_invoice) ||
      invoice.customer !== customerId || invoice.parent?.type !== 'subscription_details' ||
      invoice.parent.subscription_details?.subscription !== subscriptionId ||
      !['subscription_create', 'subscription_cycle'].includes(invoice.billing_reason) ||
      invoice.status !== 'paid' || !positive(invoice.amount_paid) ||
      invoice.amount_remaining !== 0 || invoice.total !== invoice.amount_paid ||
      invoice.currency !== price.currency ||
      invoice.post_payment_credit_notes_amount !== 0 || invoice.pre_payment_credit_notes_amount !== 0)
    return deny('UNVERIFIED_INVOICE');

  const line = one(invoice.lines);
  const details = line?.parent?.subscription_item_details;
  if (line?.object !== 'line_item' || line.livemode !== false ||
      line.invoice !== invoice.id || line.parent?.type !== 'subscription_item_details' ||
      details?.subscription !== subscriptionId || details?.subscription_item !== item.id ||
      details?.proration !== false || line.pricing?.type !== 'price_details' ||
      line.pricing.price_details?.price !== price.id || line.currency !== price.currency ||
      !exactlyOne(line.quantity, line.quantity_decimal) || !positive(line.amount) ||
      line.period?.start !== item.current_period_start || line.period?.end !== item.current_period_end)
    return deny('UNVERIFIED_INVOICE_PERIOD');

  const payment = one(await provider(() => stripe.invoicePayments.list({ invoice: invoice.id, limit: 2 })));
  const intentId = payment?.payment?.payment_intent;
  if (payment?.object !== 'invoice_payment' || !validId(payment.id, 'inpay_') ||
      payment.livemode !== false || payment.status !== 'paid' || payment.invoice !== invoice.id ||
      payment.currency !== price.currency || payment.amount_paid !== invoice.amount_paid ||
      payment.payment?.type !== 'payment_intent' || !validId(intentId, 'pi_'))
    return deny('UNVERIFIED_PAYMENT');

  const intent = await provider(() => stripe.paymentIntents.retrieve(intentId, { expand: ['latest_charge'] }));
  if (!sandboxObject(intent, 'payment_intent', intentId) || intent.customer !== customerId ||
      intent.status !== 'succeeded' || intent.currency !== price.currency ||
      intent.amount_received !== payment.amount_paid || intent.review != null)
    return deny('UNVERIFIED_PAYMENT');

  const charge = intent.latest_charge;
  if (charge?.object !== 'charge' || !validId(charge.id, 'ch_') || charge.livemode !== false ||
      charge.customer !== customerId || charge.payment_intent !== intentId || charge.currency !== price.currency ||
      charge.status !== 'succeeded' || charge.paid !== true || charge.captured !== true ||
      charge.amount_captured !== payment.amount_paid || charge.amount_refunded !== 0 ||
      charge.refunded !== false || charge.disputed !== false)
    return deny('PAYMENT_AT_RISK');

  const warnings = await provider(() => stripe.radar.earlyFraudWarnings.list({ charge: charge.id, limit: 1 }));
  if (warnings?.object !== 'list' || warnings.has_more !== false ||
      !Array.isArray(warnings.data) || warnings.data.length !== 0) return deny('PAYMENT_AT_RISK');

  return { eligible: true, record: {
    accountId, provider: 'stripe', environment: 'sandbox', months,
    status: subscription.cancel_at_period_end || subscription.cancel_at != null ? 'cancelled' : 'active',
    startsAt, expiresAt: Math.min(periodEnd, scheduledEnd), revoked: false,
  } };
}
