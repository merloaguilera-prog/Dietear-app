// Pure policy: callers must supply server-verified provider records, never client input.
export const PLAN_MONTHS = Object.freeze([1, 3, 6, 12]);
export function validPlan(months) { return PLAN_MONTHS.includes(months); }
export function accessFor({ accountId, records, now = Date.now() }) {
  if (typeof accountId !== 'string' || !accountId || !Number.isSafeInteger(now) || now < 0 || !Array.isArray(records)) return false;
  return records.some(r => r && r.accountId === accountId &&
    r.environment === 'sandbox' && ['stripe', 'google-play'].includes(r.provider) &&
    validPlan(r.months) && ['active', 'cancelled'].includes(r.status) &&
    Number.isSafeInteger(r.startsAt) && r.startsAt >= 0 &&
    Number.isSafeInteger(r.expiresAt) && r.startsAt <= now && now < r.expiresAt &&
    r.revoked === false);
}
// Demo is deliberately not an entitlement; only explicitly public sample IDs.
export function demoAllowed(id, publicSamples) {
  return typeof id === 'string' && Array.isArray(publicSamples) && publicSamples.includes(id);
}
