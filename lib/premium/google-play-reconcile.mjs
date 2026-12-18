import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { PLAN_MONTHS } from './entitlements.mjs';

export const DIETEAR_ANDROID_PACKAGE = 'com.dietear.app';
const validAccount = id => typeof id === 'string' && id.length > 0 && id.length <= 200;
const validKey = key => Buffer.isBuffer(key) && key.length >= 32;
const validToken = token => typeof token === 'string' && token.length > 0 && token.length <= 8192 &&
  !/[\s\u0000-\u001f\u007f]/u.test(token);
const validCatalogId = id => typeof id === 'string' && /^[a-z0-9][a-z0-9_.-]{0,99}$/.test(id);
const validOrder = id => typeof id === 'string' && id.length <= 200 && /^GPA\.[A-Za-z0-9.-]+$/.test(id);
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const deny = reason => ({ eligible: false, reason });
const tokenHash = token => createHash('sha256').update('dietear-google-play:sandbox:').update(token).digest('hex');

export class GooglePlayReconciliationError extends Error {
  constructor(code) {
    super(code);
    this.name = 'GooglePlayReconciliationError';
    this.code = code;
  }
}
function requireValid(value, code) {
  if (!value) throw new GooglePlayReconciliationError(code);
}
function catalogEntries(catalog) {
  requireValid(object(catalog), 'INVALID_PLAY_CATALOG');
  const entries = PLAN_MONTHS.map(months => {
    const plan = Object.hasOwn(catalog, months) ? catalog[months] : null;
    requireValid(object(plan) && validCatalogId(plan.productId) && validCatalogId(plan.basePlanId), 'INVALID_PLAY_CATALOG');
    return { months, productId: plan.productId, basePlanId: plan.basePlanId };
  });
  requireValid(new Set(entries.map(p => p.productId + ':' + p.basePlanId)).size === entries.length, 'INVALID_PLAY_CATALOG');
  return entries;
}

/** Server-generated value to pass to BillingFlowParams.setObfuscatedAccountId.
 * The key is a stable sandbox-only secret, never sent to the device.
 * accountId must come from the authenticated server session.
 */
export function googlePlaySandboxAccountId(accountId, accountBindingKey) {
  requireValid(validAccount(accountId) && validKey(accountBindingKey), 'INVALID_ACCOUNT_BINDING');
  return createHmac('sha256', accountBindingKey).update('dietear-google-play:sandbox:').update(accountId).digest('hex');
}
function matchesAccount(actual, expected) {
  return typeof actual === 'string' && /^[0-9a-f]{64}$/.test(actual) &&
    timingSafeEqual(Buffer.from(actual, 'hex'), Buffer.from(expected, 'hex'));
}

// Play's generated timestamps are UTC RFC3339 with 0/3/6/9 fractional digits.
// Validate the calendar date instead of accepting Date.parse normalization.
function playTime(value, roundUp = false) {
  if (typeof value !== 'string') return null;
  const match = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})(?:\.(\d{3}|\d{6}|\d{9}))?Z$/.exec(value);
  if (!match) return null;
  const fraction = (match[2] ?? '').padEnd(9, '0');
  const base = Date.parse(match[1] + '.000Z');
  if (!Number.isSafeInteger(base) || base < 0 ||
      new Date(base).toISOString().slice(0, 19) !== match[1]) return null;
  const ms = base + Number(fraction.slice(0, 3)) +
    (roundUp && Number(fraction.slice(3)) !== 0 ? 1 : 0);
  return Number.isSafeInteger(ms) ? ms : null;
}

/**
 * Read-only server adapter for purchases.subscriptionsv2.get.
 * Inject an authenticated Google Android Publisher SDK instance with only
 * required permissions. No SDK credentials or account IDs from the client.
 * The token can originate from BillingClient, but only Play's server response
 * establishes test status and account ownership. The result is a candidate:
 * no endpoint, acknowledgement, purchase, or entitlement is applied here.
 * Before enabling this flow, atomically bind token hashes to one account,
 * check voided purchases, reconcile linked tokens/RTDN, acknowledge verified
 * purchases after durable recording and recheck, and revoke stale records.
 * Only single-item, recurring base plans are supported in this pilot.
 */
export async function inspectGooglePlaySandboxPurchase({
  publisher, config, accountId, purchaseToken, now = Date.now(),
} = {}) {
  requireValid(config?.enabled === true && config.environment === 'sandbox', 'PLAY_VERIFICATION_DISABLED');
  requireValid(config.packageName === DIETEAR_ANDROID_PACKAGE, 'INVALID_PLAY_PACKAGE');
  requireValid(validAccount(accountId) && validKey(config.accountBindingKey), 'INVALID_ACCOUNT_BINDING');
  requireValid(validToken(purchaseToken), 'INVALID_PURCHASE_TOKEN');
  requireValid(Number.isSafeInteger(now) && now >= 0, 'INVALID_CLOCK');
  requireValid(typeof publisher?.purchases?.subscriptionsv2?.get === 'function', 'SDK_UNAVAILABLE');
  const plans = catalogEntries(config.plans);
  const expectedAccount = googlePlaySandboxAccountId(accountId, config.accountBindingKey);

  let purchase;
  try {
    const result = await publisher.purchases.subscriptionsv2.get({
      packageName: DIETEAR_ANDROID_PACKAGE, token: purchaseToken,
    });
    purchase = result?.data;
  } catch {
    // Don't log a raw token, SDK exception, credential or account data.
    throw new GooglePlayReconciliationError('PLAY_PROVIDER_UNAVAILABLE');
  }
  if (purchase?.kind !== 'androidpublisher#subscriptionPurchaseV2' ||
      !Object.hasOwn(purchase, 'testPurchase') || !object(purchase.testPurchase) ||
      Object.keys(purchase.testPurchase).length !== 0) return deny('NOT_VERIFIED_TEST_PURCHASE');
  if (!matchesAccount(purchase.externalAccountIdentifiers?.obfuscatedExternalAccountId, expectedAccount))
    return deny('PURCHASE_ACCOUNT_MISMATCH');

  const state = purchase.subscriptionState;
  const active = state === 'SUBSCRIPTION_STATE_ACTIVE';
  const grace = state === 'SUBSCRIPTION_STATE_IN_GRACE_PERIOD';
  const cancelled = state === 'SUBSCRIPTION_STATE_CANCELED';
  if (!active && !grace && !cancelled) return deny('INACTIVE_SUBSCRIPTION');
  if (!Array.isArray(purchase.lineItems) || purchase.lineItems.length !== 1)
    return deny('UNVERIFIED_PLAY_PLAN');
  const line = purchase.lineItems[0];
  const plan = plans.find(p => p.productId === line?.productId && p.basePlanId === line?.offerDetails?.basePlanId);
  if (!plan || !object(line.autoRenewingPlan) || line.prepaidPlan != null ||
      line.autoRenewingPlan.installmentDetails != null || line.offerDetails.offerId != null ||
      line.deferredItemReplacement != null || line.deferredItemRemoval != null ||
      line.itemReplacement != null || line.offerPhase?.freeTrial != null ||
      line.offerPhase?.introductoryPrice != null || line.offerPhase?.prorationPeriod != null ||
      !validOrder(line.latestSuccessfulOrderId)) return deny('UNVERIFIED_PLAY_PLAN');

  const renew = line.autoRenewingPlan.autoRenewEnabled;
  if ((active || grace) && renew !== true) return deny('UNVERIFIED_RENEWAL_STATE');
  if (cancelled) {
    const context = purchase.canceledStateContext;
    const reasons = ['userInitiatedCancellation','systemInitiatedCancellation','developerInitiatedCancellation']
      .filter(field => object(context?.[field]));
    if (renew !== false || reasons.length !== 1 || context?.replacementCancellation != null)
      return deny('UNVERIFIED_RENEWAL_STATE');
  }
  const startsAt = playTime(purchase.startTime, true);
  const expiresAt = playTime(line.expiryTime);
  if (startsAt === null || expiresAt === null || !(startsAt <= now && now < expiresAt))
    return deny('OUTSIDE_PAID_PERIOD');

  // Never claim a replacement token without atomically reconciling its predecessor.
  if (purchase.linkedPurchaseToken != null) return deny('LINKED_PURCHASE_REQUIRES_RECONCILIATION');
  const purchaseRef = { tokenHash: tokenHash(purchaseToken), orderId: line.latestSuccessfulOrderId };
  if (purchase.acknowledgementState === 'ACKNOWLEDGEMENT_STATE_PENDING')
    return { eligible: false, reason: 'ACKNOWLEDGEMENT_REQUIRED', purchaseRef };
  if (purchase.acknowledgementState !== 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED')
    return deny('UNVERIFIED_ACKNOWLEDGEMENT');

  return { eligible: true, purchaseRef, inGracePeriod: grace, record: {
    accountId, provider:'google-play', environment:'sandbox', months:plan.months,
    status: cancelled ? 'cancelled' : 'active', startsAt, expiresAt, revoked:false,
  }};
}
