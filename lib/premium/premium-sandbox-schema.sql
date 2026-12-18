-- Apply only to a dedicated DIETEAR sandbox database. No live data or payments.
CREATE TABLE IF NOT EXISTS stripe_sandbox_inbox (
  event_id TEXT PRIMARY KEY NOT NULL,
  event_type TEXT NOT NULL,
  object_id TEXT NOT NULL,
  created_at_seconds BIGINT NOT NULL CHECK (created_at_seconds >= 0),
  received_at_ms BIGINT NOT NULL CHECK (received_at_ms >= 0)
);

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
