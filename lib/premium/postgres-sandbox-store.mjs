import { validPlan } from './entitlements.mjs';

const integer = n => Number.isSafeInteger(n) && n >= 0;
const account = id => typeof id === 'string' && id.length > 0 && id.length <= 200 && !/[\x00-\x1f\x7f]/.test(id);
const source = (provider, ref) => typeof ref === 'string' && (
  (provider === 'stripe' && ref.length <= 255 && /^sub_[A-Za-z0-9]+$/.test(ref)) ||
  (provider === 'google-play' && /^[a-f0-9]{64}$/.test(ref))
);
const textId = (id, expression) => typeof id === 'string' && id.length <= 255 && expression.test(id);
function requireValid(value) { if (!value) throw new Error('INVALID_SANDBOX_STORE_INPUT'); }
function dbInteger(value) {
  // node-postgres returns BIGINT as decimal strings by default.
  if (typeof value !== 'number' && !(typeof value === 'string' && /^\d+$/.test(value))) {
    throw new Error('INVALID_DB_INTEGER');
  }
  const parsed = Number(value);
  if (!integer(parsed)) throw new Error('INVALID_DB_INTEGER');
  return parsed;
}
function validRecord(record, accountId, provider) {
  return record && record.accountId === accountId && record.provider === provider &&
    record.environment === 'sandbox' && validPlan(record.months) &&
    ['active', 'cancelled'].includes(record.status) &&
    integer(record.startsAt) && integer(record.expiresAt) &&
    record.expiresAt > record.startsAt && record.revoked === false;
}

/**
 * Server-only adapter for a dedicated sandbox PostgreSQL database.
 * The pool is injected; the schema must be installed separately.
 * All inputs are trusted server-side results, never unauthenticated request data.
 * Claim only after canonical provider verification and ownership proof.
 * A claim by itself does not grant access. Raw Play tokens must not be stored.
 * A worker must read the source revision BEFORE retrieving fresh provider data,
 * then apply using that revision. On a stale result, reread and reconcile anew;
 * never reuse an old provider snapshot. Null means a definitive verified denial,
 * not a transient provider/network failure. No worker or live endpoint here.
 */
export function createPostgresSandboxStore({ enabled, environment, dedicatedSandboxDatabase, pool } = {}) {
  if (enabled !== true || environment !== 'sandbox' || dedicatedSandboxDatabase !== true ||
      typeof pool?.connect !== 'function') throw new Error('SANDBOX_DATABASE_REQUIRED');
  async function transaction(work) {
    let client, discard = false;
    try {
      client = await pool.connect();
      await client.query('BEGIN ISOLATION LEVEL READ COMMITTED');
      const result = await work(client);
      await client.query('COMMIT');
      return result;
    } catch {
      if (client) {
        try { await client.query('ROLLBACK'); } catch { discard = true; }
      }
      throw new Error('SANDBOX_STORE_UNAVAILABLE');
    } finally {
      if (client) {
        try { client.release(discard); } catch { throw new Error('SANDBOX_STORE_UNAVAILABLE'); }
      }
    }
  }

  return {
    async enqueue({ eventId, eventType, objectId, createdAtSeconds, receivedAtMs } = {}) {
      requireValid(textId(eventId, /^evt_[A-Za-z0-9]+$/) &&
        textId(eventType, /^[a-z_.]+$/) && textId(objectId, /^[A-Za-z0-9_]+$/) &&
        integer(createdAtSeconds) && integer(receivedAtMs));
      return transaction(async client => {
        const insert = await client.query(
          'INSERT INTO stripe_sandbox_inbox (event_id,event_type,object_id,created_at_seconds,received_at_ms) VALUES ($1,$2,$3,$4,$5) ON CONFLICT(event_id) DO NOTHING RETURNING event_id',
          [eventId,eventType,objectId,createdAtSeconds,receivedAtMs]);
        if (insert.rowCount === 1) return 'queued';
        const { rows } = await client.query('SELECT event_type,object_id,created_at_seconds FROM stripe_sandbox_inbox WHERE event_id=$1', [eventId]);
        const old = rows[0];
        if (!old) throw new Error('MISSING_REFERENCE');
        return old.event_type === eventType && old.object_id === objectId &&
          dbInteger(old.created_at_seconds) === createdAtSeconds ? 'duplicate' : 'conflict';
      });
    },
    async claimSource({ accountId, provider, sourceRef } = {}) {
      requireValid(account(accountId) && source(provider, sourceRef));
      return transaction(async client => {
        await client.query('INSERT INTO premium_sandbox_sources (provider,source_ref,account_id) VALUES ($1,$2,$3) ON CONFLICT(provider,source_ref) DO NOTHING', [provider,sourceRef,accountId]);
        const { rows } = await client.query('SELECT account_id,revision FROM premium_sandbox_sources WHERE provider=$1 AND source_ref=$2', [provider,sourceRef]);
        if (!rows[0]) throw new Error('MISSING_SOURCE');
        return rows[0].account_id === accountId ? { status: 'claimed', revision: dbInteger(rows[0].revision) } : { status: 'conflict' };
      });
    },
    // Read only: a reconciliation job must never create a new binding.
    async getOwnedRevision({ accountId, provider, sourceRef } = {}) {
      requireValid(account(accountId) && source(provider, sourceRef));
      return transaction(async client => {
        const { rows } = await client.query(
          'SELECT revision FROM premium_sandbox_sources WHERE provider=$1 AND source_ref=$2 AND account_id=$3',
          [provider,sourceRef,accountId]);
        return rows[0] ? { status: 'owned', revision: dbInteger(rows[0].revision) } : { status: 'not-owned' };
      });
    },
    async applyVerified({ accountId, provider, sourceRef, expectedRevision, record } = {}) {
      requireValid(account(accountId) && source(provider, sourceRef) && integer(expectedRevision) &&
        expectedRevision < Number.MAX_SAFE_INTEGER && (record === null || validRecord(record, accountId, provider)));
      return transaction(async client => {
        const { rows } = await client.query(
          'UPDATE premium_sandbox_sources SET access_status=$1,months=$2,starts_at_ms=$3,expires_at_ms=$4,revision=revision+1 WHERE provider=$5 AND source_ref=$6 AND account_id=$7 AND revision=$8 RETURNING revision',
          [record?.status ?? 'revoked',record?.months ?? null,record?.startsAt ?? null,record?.expiresAt ?? null,provider,sourceRef,accountId,expectedRevision]);
        return rows[0] ? { status: 'applied', revision: dbInteger(rows[0].revision) } : { status: 'stale-or-unowned' };
      });
    },
    async listRecords(accountId) {
      requireValid(account(accountId));
      return transaction(async client => {
        const { rows } = await client.query(
          "SELECT account_id,provider,access_status,months,starts_at_ms,expires_at_ms FROM premium_sandbox_sources WHERE account_id=$1 AND access_status IN ('active','cancelled')",
          [accountId]);
        return rows.map(row => {
          const record = { accountId: row.account_id, provider: row.provider, environment: 'sandbox',
            status: row.access_status, months: dbInteger(row.months), startsAt: dbInteger(row.starts_at_ms),
            expiresAt: dbInteger(row.expires_at_ms), revoked: false };
          if (!['stripe','google-play'].includes(row.provider) || !validRecord(record, accountId, row.provider)) {
            throw new Error('INVALID_STORED_RECORD');
          }
          return record;
        });
      });
    },
  };
}
