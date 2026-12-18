import { verifyStripeSandboxEvent } from './stripe-signature.mjs';

// Explicit allowlist of snapshot events. The inbox records references, never
// grants rights from an event payload. A later worker must retrieve canonical
// Stripe objects, resolve the customer binding, and reconcile atomically.
const TYPES = Object.freeze({
  'checkout.session.completed': ['checkout.session', 'cs_test_'],
  'checkout.session.async_payment_succeeded': ['checkout.session', 'cs_test_'],
  'checkout.session.async_payment_failed': ['checkout.session', 'cs_test_'],
  'customer.subscription.created': ['subscription', 'sub_'],
  'customer.subscription.updated': ['subscription', 'sub_'],
  'customer.subscription.deleted': ['subscription', 'sub_'],
  'customer.subscription.paused': ['subscription', 'sub_'],
  'customer.subscription.resumed': ['subscription', 'sub_'],
  'invoice.paid': ['invoice', 'in_'],
  'invoice.payment_failed': ['invoice', 'in_'],
  'charge.refunded': ['charge', 'ch_'],
  'charge.dispute.created': ['dispute', 'dp_'],
  'charge.dispute.closed': ['dispute', 'dp_'],
  'radar.early_fraud_warning.created': ['radar.early_fraud_warning', 'issfr_'],
});

const validId = (id, prefix) =>
  typeof id === 'string' && id.length <= 255 && id.startsWith(prefix) &&
  /^[A-Za-z0-9]+$/.test(id.slice(prefix.length));

export class StripeInboxError extends Error {
  constructor(code) {
    super(code);
    this.name = 'StripeInboxError';
    this.code = code;
  }
}
function requireValid(value, code) {
  if (!value) throw new StripeInboxError(code);
}

/**
 * Ingest a signed webhook for a single, dedicated DIETEAR Stripe sandbox.
 * `store.enqueue(ref)` MUST atomically persist by eventId and return
 * 'queued', 'duplicate' (same immutable reference), or 'conflict' (same ID,
 * different reference). It must reject on storage failure; no successful ACK
 * may be sent until persistence is confirmed. Never use an in-memory Set in
 * the deployed application. This is not an HTTP endpoint or entitlement check.
 */
export async function receiveStripeSandboxWebhook({ enabled, environment, raw, header, secret, store, now = Date.now() } = {}) {
  requireValid(enabled === true && environment === 'sandbox', 'WEBHOOK_DISABLED');
  requireValid(Number.isSafeInteger(now) && now >= 0, 'INVALID_WEBHOOK');
  let event;
  try {
    event = verifyStripeSandboxEvent(raw, header, secret, now);
  } catch {
    // Don't disclose signing material, provider data, or parse errors.
    throw new StripeInboxError('INVALID_WEBHOOK');
  }
  requireValid(event.object === 'event' && validId(event.id, 'evt_') &&
    Number.isSafeInteger(event.created) && event.created >= 0, 'INVALID_EVENT');
  // No Connect or organization-wide destinations until explicitly supported.
  requireValid(event.account == null && event.context == null, 'UNSUPPORTED_ACCOUNT');
  if (!Object.hasOwn(TYPES, event.type)) return { status: 'ignored' };
  const [objectType, prefix] = TYPES[event.type];
  const object = event.data?.object;
  requireValid(object?.object === objectType && validId(object.id, prefix) &&
    (object.livemode === undefined || object.livemode === false), 'INVALID_EVENT');
  const reference = {
    eventId: event.id,
    eventType: event.type,
    objectId: object.id,
    createdAtSeconds: event.created,
    receivedAtMs: now,
  };
  requireValid(typeof store?.enqueue === 'function', 'INBOX_UNAVAILABLE');
  let result;
  try {
    result = await store.enqueue(reference);
  } catch {
    throw new StripeInboxError('INBOX_UNAVAILABLE');
  }
  requireValid(result !== 'conflict', 'EVENT_ID_CONFLICT');
  requireValid(result === 'queued' || result === 'duplicate', 'INBOX_UNAVAILABLE');
  return { status: result };
}
