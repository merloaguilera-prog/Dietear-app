import { randomUUID } from 'node:crypto';
import { validPlan } from './entitlements.mjs';

const integer = n => Number.isSafeInteger(n) && n >= 0;
const account = id => typeof id === 'string' && id.length > 0 && id.length <= 200 && !/[\x00-\x1f\x7f]/.test(id);
const source = (provider, ref) => typeof ref === 'string' && (
  (provider === 'stripe' && ref.length <= 255 && /^sub_[A-Za-z0-9]+$/.test(ref)) ||
  (provider === 'google-play' && /^[a-f0-9]{64}$/.test(ref))
);
const textId = (id, expression) => typeof id === 'string' && id.length <= 255 && expression.test(id);
const eventIdValid = id => textId(id, /^evt_[A-Za-z0-9]+$/);
const stripeCustomer = id => textId(id, /^cus_[A-Za-z0-9]+$/);
const stripeSession = id => textId(id, /^cs_test_[A-Za-z0-9]+$/);
const fingerprintValid = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const leaseIdValid = id => textId(id, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
const delayValid = (now, delay, maximum) => integer(now) && integer(delay) &&
  delay >= 1000 && delay <= maximum && integer(now + delay);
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
    // Trusted provisioning only: ownership must already be established,
    // not inferred from user-provided Stripe IDs or from provider metadata.
    async bindStripeCustomer({ accountId, customerId } = {}) {
      requireValid(account(accountId) && stripeCustomer(customerId));
      return transaction(async client => {
        await client.query(
          'INSERT INTO stripe_sandbox_customers (account_id,customer_id) VALUES ($1,$2) ON CONFLICT DO NOTHING',
          [accountId,customerId]);
        const { rows } = await client.query(
          'SELECT customer_id FROM stripe_sandbox_customers WHERE account_id=$1',[accountId]);
        return rows[0]?.customer_id === customerId ? {status:'bound'} : {status:'conflict'};
      });
    },
    async prepareStripeCheckout({ accountId, months, requestFingerprint, now } = {}) {
      requireValid(account(accountId) && validPlan(months) && fingerprintValid(requestFingerprint) && integer(now));
      return transaction(async client => {
        const { rows: customers } = await client.query(
          'SELECT customer_id FROM stripe_sandbox_customers WHERE account_id=$1',[accountId]);
        const customerId = customers[0]?.customer_id;
        if (!customerId) return {status:'not-bound'};
        if (!stripeCustomer(customerId)) throw new Error('INVALID_CUSTOMER');
        // Existing Stripe sources must be restored/reconciled, not purchased
        // again. Before any live workflow, serialize provisioning and source
        // claims on the same account lock; this pilot exposes no endpoint.
        const known = await client.query(
          "SELECT source_ref FROM premium_sandbox_sources WHERE provider='stripe' AND account_id=$1 LIMIT 1",[accountId]);
        if (known.rows.length) return {status:'reconciliation-required'};
        await client.query(
          'INSERT INTO stripe_sandbox_checkout_attempts (account_id,customer_id,attempt_id,months,request_fingerprint,created_at_ms) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT(account_id) DO NOTHING',
          [accountId,customerId,randomUUID(),months,requestFingerprint,now]);
        const { rows } = await client.query(
          'SELECT customer_id,attempt_id,months,request_fingerprint,created_at_ms,session_id FROM stripe_sandbox_checkout_attempts WHERE account_id=$1',
          [accountId]);
        const saved = rows[0];
        if (!saved || saved.customer_id !== customerId || !leaseIdValid(saved.attempt_id))
          throw new Error('INVALID_CHECKOUT_ATTEMPT');
        const createdAt = dbInteger(saved.created_at_ms);
        if (createdAt > now || now-createdAt > 1800000) return {status:'reconciliation-required'};
        if (dbInteger(saved.months) !== months || saved.request_fingerprint !== requestFingerprint)
          return {status:'reconciliation-required'};
        if (saved.session_id !== null && !stripeSession(saved.session_id)) throw new Error('INVALID_SESSION');
        return {status:'ready',binding:{accountId,customerId},
          attempt:{id:saved.attempt_id,accountId,customerId,months,createdAt},
          requestFingerprint:saved.request_fingerprint,sessionId:saved.session_id};
      });
    },
    // Only the canonical create response from the sandbox SDK may supply this
    // ID. No checkout URL is stored, and this binding never grants Premium.
    async attachStripeCheckoutSession({accountId,attemptId,sessionId} = {}) {
      requireValid(account(accountId) && leaseIdValid(attemptId) && stripeSession(sessionId));
      return transaction(async client => {
        const {rows} = await client.query(
          'UPDATE stripe_sandbox_checkout_attempts SET session_id=$1 WHERE account_id=$2 AND attempt_id=$3 AND (session_id IS NULL OR session_id=$1) RETURNING session_id',
          [sessionId,accountId,attemptId]);
        return rows[0]?.session_id === sessionId ? {status:'recorded'} : {status:'conflict'};
      });
    },
    async enqueue({ eventId, eventType, objectId, createdAtSeconds, receivedAtMs } = {}) {
      requireValid(eventIdValid(eventId) &&
        textId(eventType, /^[a-z_.]+$/) && textId(objectId, /^[A-Za-z0-9_]+$/) &&
        integer(createdAtSeconds) && integer(receivedAtMs));
      return transaction(async client => {
        const insert = await client.query(
          'INSERT INTO stripe_sandbox_inbox (event_id,event_type,object_id,created_at_seconds,received_at_ms) VALUES ($1,$2,$3,$4,$5) ON CONFLICT(event_id) DO NOTHING RETURNING event_id',
          [eventId,eventType,objectId,createdAtSeconds,receivedAtMs]);
        if (insert.rowCount === 1) {
          // Acknowledge ingestion only after both writes commit together.
          await client.query('INSERT INTO stripe_sandbox_jobs (event_id,available_at_ms) VALUES ($1,$2)', [eventId,receivedAtMs]);
          return 'queued';
        }
        const { rows } = await client.query('SELECT event_type,object_id,created_at_seconds,received_at_ms FROM stripe_sandbox_inbox WHERE event_id=$1', [eventId]);
        const old = rows[0];
        if (!old) throw new Error('MISSING_REFERENCE');
        if (old.event_type !== eventType || old.object_id !== objectId ||
            dbInteger(old.created_at_seconds) !== createdAtSeconds) return 'conflict';
        // Repair a missing legacy job, but never alter an existing lease,
        // retry time or completion on a duplicate webhook.
        await client.query(
          'INSERT INTO stripe_sandbox_jobs (event_id,available_at_ms) VALUES ($1,$2) ON CONFLICT(event_id) DO NOTHING',
          [eventId,dbInteger(old.received_at_ms)]);
        return 'duplicate';
      });
    },
    // At-least-once delivery. Lease clocks are trusted server clocks; an
    // expired or superseded worker can never finish another worker's lease.
    // A competing UPDATE rechecks its WHERE clause under READ COMMITTED.
    async leaseNextStripeEvent({ now = Date.now(), leaseMs = 180000 } = {}) {
      requireValid(delayValid(now, leaseMs, 300000));
      const leaseId = randomUUID();
      const leaseUntilMs = now + leaseMs;
      return transaction(async client => {
        const { rows } = await client.query(
          'SELECT i.event_id,i.event_type,i.object_id,i.created_at_seconds,i.received_at_ms FROM stripe_sandbox_jobs j JOIN stripe_sandbox_inbox i ON i.event_id=j.event_id WHERE j.completed_at_ms IS NULL AND j.available_at_ms<=$1 AND (j.lease_until_ms IS NULL OR j.lease_until_ms<=$1) ORDER BY j.available_at_ms,j.event_id LIMIT 1',
          [now]);
        const item = rows[0];
        if (!item) return { status: 'empty' };
        const claim = await client.query(
          'UPDATE stripe_sandbox_jobs SET lease_id=$1,lease_until_ms=$2,attempts=attempts+1 WHERE event_id=$3 AND completed_at_ms IS NULL AND available_at_ms<=$4 AND (lease_until_ms IS NULL OR lease_until_ms<=$4) RETURNING attempts',
          [leaseId,leaseUntilMs,item.event_id,now]);
        if (!claim.rows[0]) return { status: 'busy' };
        return { status: 'leased', lease: {
          leaseId, leaseUntilMs, attempt: dbInteger(claim.rows[0].attempts),
          reference: { eventId:item.event_id,eventType:item.event_type,objectId:item.object_id,
            createdAtSeconds:dbInteger(item.created_at_seconds),receivedAtMs:dbInteger(item.received_at_ms) },
        }};
      });
    },
    // Invoke only after canonical reconciliation and committed access write.
    async completeStripeEvent({ eventId, leaseId, now = Date.now() } = {}) {
      requireValid(eventIdValid(eventId) && leaseIdValid(leaseId) && integer(now));
      return transaction(async client => {
        const { rows } = await client.query(
          'UPDATE stripe_sandbox_jobs SET completed_at_ms=$1,lease_id=NULL,lease_until_ms=NULL WHERE event_id=$2 AND lease_id=$3 AND completed_at_ms IS NULL AND lease_until_ms>$1 RETURNING event_id',
          [now,eventId,leaseId]);
        return rows[0] ? { status: 'completed' } : { status: 'lease-lost' };
      });
    },
    async retryStripeEvent({ eventId, leaseId, now = Date.now(), delayMs = 30000 } = {}) {
      requireValid(eventIdValid(eventId) && leaseIdValid(leaseId) && delayValid(now, delayMs, 3600000));
      return transaction(async client => {
        const { rows } = await client.query(
          'UPDATE stripe_sandbox_jobs SET available_at_ms=$1,lease_id=NULL,lease_until_ms=NULL WHERE event_id=$2 AND lease_id=$3 AND completed_at_ms IS NULL AND lease_until_ms>$4 RETURNING event_id',
          [now+delayMs,eventId,leaseId,now]);
        return rows[0] ? { status: 'retry-scheduled' } : { status: 'lease-lost' };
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
