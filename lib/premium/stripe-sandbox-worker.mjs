import { accessFor } from './entitlements.mjs';
import { inspectStripeSandboxSubscription } from './stripe-reconcile.mjs';

const MAX_ATTEMPTS = 3;
const integer = n => Number.isSafeInteger(n) && n >= 0;
const validId = (id, prefix) => typeof id === 'string' && id.length <= 255 &&
  id.startsWith(prefix) && /^[A-Za-z0-9]+$/.test(id.slice(prefix.length));

/**
 * Server-only sandbox reconciliation for a previously verified and bound
 * Stripe subscription. The binding and account must come from authenticated
 * server storage, never the webhook body, Checkout redirect or caller input.
 * No endpoint, job scheduler, provider write, new source or new charge.
 *
 * A fresh revision is read before each canonical provider inspection.
 * The conditional write commits the candidate only if nobody else changed
 * that source meanwhile. On conflict, discard the entire snapshot and retry.
 * Provider failures throw without writing a grant or revocation; the caller
 * must retry them. The existing paid expiry still bounds any stored access.
 */
export async function reconcileBoundStripeSandboxSubscription({
  store, StripeClient, config, accountId, binding, clock = Date.now,
} = {}) {
  if (config?.enabled !== true || config.environment !== 'sandbox')
    throw new Error('RECONCILIATION_DISABLED');
  if (typeof accountId !== 'string' || !accountId || accountId.length > 200 ||
      binding?.accountId !== accountId || !validId(binding.customerId, 'cus_') ||
      !validId(binding.subscriptionId, 'sub_') || typeof clock !== 'function' ||
      typeof store?.getOwnedRevision !== 'function' || typeof store?.applyVerified !== 'function')
    throw new Error('INVALID_RECONCILIATION_BINDING');

  // Capture an immutable copy before any async operations.
  const savedBinding = { accountId, customerId: binding.customerId, subscriptionId: binding.subscriptionId };
  const key = { accountId, provider: 'stripe', sourceRef: savedBinding.subscriptionId };
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const snapshot = await store.getOwnedRevision(key);
    if (snapshot?.status === 'not-owned') return { status: 'not-owned' };
    if (snapshot?.status !== 'owned' || !integer(snapshot.revision))
      throw new Error('INVALID_SOURCE_REVISION');

    const candidate = await inspectStripeSandboxSubscription({
      StripeClient, config, accountId, binding: savedBinding, now: clock(),
    });
    let record;
    if (candidate.eligible === true) {
      const currentTime = clock();
      if (!integer(currentTime)) throw new Error('INVALID_CLOCK');
      // Do not store an active candidate that expired during the reads.
      record = accessFor({ accountId, records: [candidate.record], now: currentTime })
        ? candidate.record : null;
    } else if (candidate.eligible === false) {
      // The inspector completed successfully but could not verify access.
      // In this conservative pilot a canonical denial revokes the bound
      // source, including ambiguous or unsupported payment states.
      record = null;
    } else {
      throw new Error('INVALID_RECONCILIATION_RESULT');
    }

    const result = await store.applyVerified({ ...key, expectedRevision: snapshot.revision, record });
    if (result?.status === 'applied' && result.revision === snapshot.revision + 1) {
      return { status: 'reconciled', access: record?.status ?? 'revoked', revision: result.revision };
    }
    if (result?.status !== 'stale-or-unowned') throw new Error('INVALID_RECONCILIATION_WRITE');
  }
  // A scheduler must retry later; never mark an inbox event complete on this.
  throw new Error('RECONCILIATION_RETRY_REQUIRED');
}
