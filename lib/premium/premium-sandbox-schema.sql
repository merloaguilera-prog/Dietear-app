-- Apply only to a dedicated DIETEAR sandbox database. No live data or payments.
CREATE TABLE IF NOT EXISTS stripe_sandbox_inbox (
  event_id TEXT PRIMARY KEY NOT NULL,
  event_type TEXT NOT NULL,
  object_id TEXT NOT NULL,
  created_at_seconds BIGINT NOT NULL CHECK (created_at_seconds >= 0),
  received_at_ms BIGINT NOT NULL CHECK (received_at_ms >= 0)
);

-- A durable job for each immutable inbox reference. Apply migrations with
-- old sandbox writers paused; rerunning the backfill never reopens a job.
CREATE TABLE IF NOT EXISTS stripe_sandbox_jobs (
  event_id TEXT PRIMARY KEY NOT NULL REFERENCES stripe_sandbox_inbox(event_id),
  available_at_ms BIGINT NOT NULL CHECK (available_at_ms >= 0),
  attempts BIGINT NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  lease_id TEXT,
  lease_until_ms BIGINT CHECK (lease_until_ms >= 0),
  completed_at_ms BIGINT CHECK (completed_at_ms >= 0),
  CHECK ((lease_id IS NULL AND lease_until_ms IS NULL) OR
         (lease_id IS NOT NULL AND lease_until_ms IS NOT NULL AND completed_at_ms IS NULL))
);
INSERT INTO stripe_sandbox_jobs (event_id,available_at_ms)
  SELECT event_id,received_at_ms FROM stripe_sandbox_inbox WHERE 1=1
  ON CONFLICT(event_id) DO NOTHING;
CREATE INDEX IF NOT EXISTS stripe_sandbox_jobs_pending
  ON stripe_sandbox_jobs (available_at_ms,event_id) WHERE completed_at_ms IS NULL;

CREATE TABLE IF NOT EXISTS premium_sandbox_sources (
  provider TEXT NOT NULL CHECK (provider IN ('stripe', 'google-play')),
  source_ref TEXT NOT NULL,
  account_id TEXT NOT NULL,
  revision BIGINT NOT NULL DEFAULT 0 CHECK (revision >= 0),
  access_status TEXT NOT NULL DEFAULT 'none' CHECK (access_status IN ('none', 'active', 'cancelled', 'revoked')),
  months INTEGER,
  starts_at_ms BIGINT,
  expires_at_ms BIGINT,
  PRIMARY KEY (provider, source_ref),
  CHECK (
    (access_status IN ('active', 'cancelled') AND
      months IS NOT NULL AND months IN (1, 3, 6, 12) AND
      starts_at_ms IS NOT NULL AND expires_at_ms IS NOT NULL AND
      starts_at_ms >= 0 AND expires_at_ms > starts_at_ms)
    OR
    (access_status IN ('none', 'revoked') AND
      months IS NULL AND starts_at_ms IS NULL AND expires_at_ms IS NULL)
  )
);
CREATE INDEX IF NOT EXISTS premium_sandbox_sources_account
  ON premium_sandbox_sources (account_id);

-- A dedicated sandbox account/customer mapping, populated only by a trusted
-- authenticated provisioning flow. No card data, email or secret keys.
CREATE TABLE IF NOT EXISTS stripe_sandbox_customers (
  account_id TEXT PRIMARY KEY NOT NULL,
  customer_id TEXT UNIQUE NOT NULL,
  UNIQUE (account_id, customer_id)
);

-- Conservative first-purchase pilot: one attempt per account, retained even
-- after its retry window. A verified lifecycle transition must be implemented
-- before opening another attempt (never mint one just because time elapsed).
CREATE TABLE IF NOT EXISTS stripe_sandbox_checkout_attempts (
  account_id TEXT PRIMARY KEY NOT NULL,
  customer_id TEXT NOT NULL,
  attempt_id TEXT UNIQUE NOT NULL,
  months INTEGER NOT NULL CHECK (months IN (1,3,6,12)),
  request_fingerprint TEXT NOT NULL,
  created_at_ms BIGINT NOT NULL CHECK (created_at_ms >= 0),
  session_id TEXT UNIQUE,
  FOREIGN KEY (account_id,customer_id) REFERENCES stripe_sandbox_customers(account_id,customer_id)
);
