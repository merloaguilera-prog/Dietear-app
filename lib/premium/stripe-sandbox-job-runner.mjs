/**
 * Run one durable sandbox inbox job. The trusted resolver receives only the
 * reference and must retrieve canonical provider data, verify the existing
 * account binding, and commit a revision-safe reconciliation. In particular
 * it must not grant based on the original event, ignore unknown bindings, or
 * return "reconciled" before the database commit succeeds.
 *
 * No provider SDK, HTTP handler, scheduler, new source or payment here.
 * A crash or expired lease can cause redelivery; the entitlement worker's
 * revision check remains necessary. Failed/unknown resolution stays queued.
 */
export async function runOneStripeSandboxJob({
  enabled, environment, store, reconcileReference, clock = Date.now,
} = {}) {
  if (enabled !== true || environment !== 'sandbox') throw new Error('STRIPE_JOB_RUNNER_DISABLED');
  if (typeof store?.leaseNextStripeEvent !== 'function' ||
      typeof store?.completeStripeEvent !== 'function' ||
      typeof store?.retryStripeEvent !== 'function' ||
      typeof reconcileReference !== 'function' || typeof clock !== 'function')
    throw new Error('INVALID_STRIPE_JOB_RUNNER');
  const result = await store.leaseNextStripeEvent({now:clock()});
  if (result?.status === 'empty' || result?.status === 'busy') return {status:result.status};
  if (result?.status !== 'leased' || !result.lease?.reference) throw new Error('INVALID_STRIPE_JOB_LEASE');
  const {reference, leaseId, attempt} = result.lease;
  const eventId = reference.eventId;
  if (typeof eventId !== 'string' || typeof leaseId !== 'string' ||
      !Number.isSafeInteger(attempt) || attempt < 1)
    throw new Error('INVALID_STRIPE_JOB_LEASE');
  let resolution;
  try {
    resolution = await reconcileReference({...reference});
  } catch {
    // No raw provider or database exception is returned or logged.
    resolution = null;
  }
  if (resolution?.status === 'reconciled') {
    // Require the specific committed-access result from the sandbox worker.
    if (['active','cancelled','revoked'].includes(resolution.access) &&
        Number.isSafeInteger(resolution.revision) && resolution.revision > 0) {
      const done = await store.completeStripeEvent({eventId,leaseId,now:clock()});
      if (done?.status !== 'completed' && done?.status !== 'lease-lost')
        throw new Error('INVALID_STRIPE_JOB_COMPLETION');
      return {status:done.status};
    }
  }
  // Bounded exponential backoff; no permanent silent discard.
  const delayMs = Math.min(3600000,30000 * 2 ** Math.min(7,Math.max(0,attempt-1)));
  const retry = await store.retryStripeEvent({eventId,leaseId,now:clock(),delayMs});
  if (retry?.status !== 'retry-scheduled' && retry?.status !== 'lease-lost')
    throw new Error('INVALID_STRIPE_JOB_RETRY');
  return {status:retry.status};
}
