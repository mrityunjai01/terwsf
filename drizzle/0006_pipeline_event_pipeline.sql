-- Shared coordination for continuous multi-worker ingestion.
-- Apply after the application articles table and 001_editorial_review_notifications.sql.

CREATE TABLE IF NOT EXISTS source_cursors (
  source TEXT NOT NULL,
  feed_name TEXT NOT NULL,
  cursor_kind TEXT NOT NULL,
  cursor_value TEXT,
  last_successful_poll_at TIMESTAMPTZ,
  last_observation_at TIMESTAMPTZ,
  last_error_at TIMESTAMPTZ,
  consecutive_failures INTEGER NOT NULL DEFAULT 0,
  health_status TEXT NOT NULL DEFAULT 'healthy',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (source, feed_name)
);

CREATE TABLE IF NOT EXISTS raw_observations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  observation_key TEXT NOT NULL UNIQUE,
  source TEXT NOT NULL,
  feed_name TEXT NOT NULL,
  source_item_id TEXT,
  issuer TEXT,
  symbol TEXT,
  source_url TEXT,
  attachment_url TEXT,
  document_hash TEXT,
  published_at TIMESTAMPTZ,
  retrieved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  raw_artifact_uri TEXT NOT NULL,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS raw_observations_source_time_idx
  ON raw_observations (source, feed_name, retrieved_at);

CREATE TABLE IF NOT EXISTS canonical_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  canonical_key TEXT NOT NULL UNIQUE,
  document_hash TEXT UNIQUE,
  normalized_attachment_url TEXT UNIQUE,
  source_announcement_id TEXT,
  issuer TEXT NOT NULL,
  symbol TEXT,
  published_at TIMESTAMPTZ,
  source_url TEXT NOT NULL,
  attachment_url TEXT,
  latest_observation_id UUID REFERENCES raw_observations(id),
  supersedes_event_id UUID REFERENCES canonical_events(id),
  is_correction BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'captured',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pipeline_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_key TEXT NOT NULL UNIQUE,
  stage TEXT NOT NULL,
  canonical_event_id UUID NOT NULL REFERENCES canonical_events(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending',
  attempts INTEGER NOT NULL DEFAULT 0,
  available_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  lease_until TIMESTAMPTZ,
  claimed_by TEXT,
  last_error TEXT,
  artifact_uri TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS pipeline_jobs_claim_idx
  ON pipeline_jobs (stage, status, available_at, lease_until);

ALTER TABLE articles ADD COLUMN IF NOT EXISTS canonical_event_id UUID;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS image_status TEXT NOT NULL DEFAULT 'pending';
ALTER TABLE articles ADD COLUMN IF NOT EXISTS image_error TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS articles_canonical_event_uidx
  ON articles (canonical_event_id) WHERE canonical_event_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS pipeline_notification_outbox (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key TEXT NOT NULL UNIQUE,
  canonical_event_id UUID REFERENCES canonical_events(id),
  article_id UUID REFERENCES articles(id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  attempts INTEGER NOT NULL DEFAULT 0,
  available_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  lease_until TIMESTAMPTZ,
  claimed_by TEXT,
  last_error TEXT,
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS pipeline_notification_claim_idx
  ON pipeline_notification_outbox (status, available_at, lease_until);
