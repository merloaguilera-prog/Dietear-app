import { DatabaseSync } from 'node:sqlite';

// Durable LOCAL sandbox reference store only. Do not use the ephemeral
// filesystem of a serverless deployment, share a database between sandboxes,
// or use this as a live payment ledger. Deploy with a transactional hosted DB.
export function openLocalStripeInbox(filename) {
  if (process.env.NODE_ENV === 'production' || process.env.VERCEL ||
      typeof filename !== 'string' || !filename || filename === ':memory:') {
    throw new Error('LOCAL_SANDBOX_ONLY');
  }
  const db = new DatabaseSync(filename);
  let insert, read, list;
  try {
    db.exec(`
      PRAGMA busy_timeout = 5000;
      PRAGMA journal_mode = WAL;
      PRAGMA synchronous = FULL;
      CREATE TABLE IF NOT EXISTS stripe_sandbox_inbox (
        event_id TEXT PRIMARY KEY NOT NULL,
        event_type TEXT NOT NULL,
        object_id TEXT NOT NULL,
        created_at_seconds INTEGER NOT NULL CHECK (created_at_seconds >= 0),
        received_at_ms INTEGER NOT NULL CHECK (received_at_ms >= 0)
      ) STRICT;
    `);
    insert = db.prepare(`
      INSERT INTO stripe_sandbox_inbox
      (event_id,event_type,object_id,created_at_seconds,received_at_ms)
      VALUES (?,?,?,?,?) ON CONFLICT(event_id) DO NOTHING
    `);
    read = db.prepare('SELECT * FROM stripe_sandbox_inbox WHERE event_id = ?');
    // Arrival order is not authoritative Stripe subscription order.
    list = db.prepare('SELECT * FROM stripe_sandbox_inbox ORDER BY received_at_ms,event_id LIMIT ?');
  } catch (error) {
    db.close();
    throw error;
  }

  return {
    enqueue({ eventId, eventType, objectId, createdAtSeconds, receivedAtMs }) {
      // The UNIQUE primary key and transaction handle retries even across
      // processes. Do not acknowledge before COMMIT returns successfully.
      db.exec('BEGIN IMMEDIATE');
      try {
        const { changes } = insert.run(eventId, eventType, objectId, createdAtSeconds, receivedAtMs);
        let result = 'queued';
        if (changes === 0 || changes === 0n) {
          const old = read.get(eventId);
          result = old?.event_type === eventType && old.object_id === objectId &&
            old.created_at_seconds === createdAtSeconds ? 'duplicate' : 'conflict';
        }
        db.exec('COMMIT');
        return result;
      } catch (error) {
        try { db.exec('ROLLBACK'); } catch { /* preserve original failure */ }
        throw error;
      }
    },
    // Inspection only; no worker, access grant, raw body, or payment data.
    listReferences(limit = 100) {
      if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new Error('INVALID_LIMIT');
      return list.all(limit).map(row => ({ ...row }));
    },
    close() { db.close(); },
  };
}
