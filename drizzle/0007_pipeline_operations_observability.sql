-- Durable operational telemetry for the continuous pipeline.
-- Apply after 002_production_event_pipeline.sql. These tables contain
-- metadata only; they must never contain API keys, prompts, or filing bodies.

ALTER TABLE source_cursors ADD COLUMN IF NOT EXISTS last_poll_duration_ms INTEGER;
ALTER TABLE source_cursors ADD COLUMN IF NOT EXISTS last_records_seen INTEGER NOT NULL DEFAULT 0;
ALTER TABLE source_cursors ADD COLUMN IF NOT EXISTS last_records_inserted INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS source_poll_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source TEXT NOT NULL,
  feed_name TEXT NOT NULL,
  started_at TIMESTAMPTZ NOT NULL,
  finished_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status TEXT NOT NULL CHECK (status IN ('succeeded', 'failed')),
  records_seen INTEGER NOT NULL DEFAULT 0,
  records_inserted INTEGER NOT NULL DEFAULT 0,
  artifact_uri TEXT,
  error_class TEXT,
  error_message TEXT,
  duration_ms INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS source_poll_runs_source_time_idx
  ON source_poll_runs (source, feed_name, finished_at DESC);

CREATE TABLE IF NOT EXISTS pipeline_worker_heartbeats (
  worker_id TEXT PRIMARY KEY,
  role TEXT NOT NULL,
  hostname TEXT NOT NULL,
  pid INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'idle',
  current_job_id UUID,
  current_stage TEXT,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  pool_size INTEGER,
  pool_available INTEGER,
  pool_waiting INTEGER,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS pipeline_worker_heartbeats_seen_idx
  ON pipeline_worker_heartbeats (last_seen_at DESC, role);

CREATE TABLE IF NOT EXISTS pipeline_job_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES pipeline_jobs(id) ON DELETE CASCADE,
  stage TEXT NOT NULL,
  worker_id TEXT NOT NULL,
  attempt_no INTEGER NOT NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finished_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'running',
  retryable BOOLEAN,
  error_class TEXT,
  error_message TEXT,
  duration_ms INTEGER,
  UNIQUE (job_id, attempt_no)
);

CREATE INDEX IF NOT EXISTS pipeline_job_attempts_stage_time_idx
  ON pipeline_job_attempts (stage, started_at DESC);

CREATE TABLE IF NOT EXISTS pipeline_notification_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id UUID NOT NULL REFERENCES pipeline_notification_outbox(id) ON DELETE CASCADE,
  worker_id TEXT NOT NULL,
  attempt_no INTEGER NOT NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finished_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'running',
  retryable BOOLEAN,
  error_class TEXT,
  error_message TEXT,
  duration_ms INTEGER,
  UNIQUE (notification_id, attempt_no)
);

CREATE INDEX IF NOT EXISTS pipeline_notification_attempts_time_idx
  ON pipeline_notification_attempts (started_at DESC);

CREATE TABLE IF NOT EXISTS provider_call_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL,
  operation TEXT NOT NULL,
  stage TEXT NOT NULL,
  worker_id TEXT,
  canonical_event_id UUID REFERENCES canonical_events(id) ON DELETE SET NULL,
  started_at TIMESTAMPTZ NOT NULL,
  finished_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status TEXT NOT NULL CHECK (status IN ('succeeded', 'failed')),
  attempt INTEGER NOT NULL DEFAULT 1,
  retryable BOOLEAN,
  error_class TEXT,
  error_message TEXT,
  latency_ms INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS provider_call_events_provider_time_idx
  ON provider_call_events (provider, operation, finished_at DESC);

COMMENT ON TABLE pipeline_worker_heartbeats IS
  'Short-lived worker liveness and pool metadata; stale rows are expected.';
COMMENT ON TABLE provider_call_events IS
  'Provider timing and error metadata only; never store secrets or request bodies.';
