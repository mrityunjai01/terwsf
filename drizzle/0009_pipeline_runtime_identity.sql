-- Runtime identity for multi-host production telemetry.
-- Apply after 003_operations_observability.sql and 004_process_crashes.sql.

ALTER TABLE source_cursors
  ADD COLUMN IF NOT EXISTS deployment TEXT NOT NULL DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS supervisor TEXT NOT NULL DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS runtime_id TEXT NOT NULL DEFAULT 'legacy';

-- Active/active pollers must not overwrite one another's cursor or health.
ALTER TABLE source_cursors DROP CONSTRAINT IF EXISTS source_cursors_pkey;
ALTER TABLE source_cursors ADD CONSTRAINT source_cursors_pkey
  PRIMARY KEY (runtime_id, source, feed_name);

ALTER TABLE source_poll_runs
  ADD COLUMN IF NOT EXISTS deployment TEXT NOT NULL DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS supervisor TEXT NOT NULL DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS runtime_id TEXT NOT NULL DEFAULT 'legacy',
  ADD COLUMN IF NOT EXISTS service_name TEXT NOT NULL DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS service_instance TEXT NOT NULL DEFAULT 'unknown';

ALTER TABLE pipeline_worker_heartbeats
  ADD COLUMN IF NOT EXISTS deployment TEXT NOT NULL DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS supervisor TEXT NOT NULL DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS runtime_id TEXT NOT NULL DEFAULT 'legacy',
  ADD COLUMN IF NOT EXISTS service_name TEXT NOT NULL DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS service_instance TEXT NOT NULL DEFAULT 'unknown';

ALTER TABLE pipeline_job_attempts
  ADD COLUMN IF NOT EXISTS deployment TEXT NOT NULL DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS supervisor TEXT NOT NULL DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS runtime_id TEXT NOT NULL DEFAULT 'legacy',
  ADD COLUMN IF NOT EXISTS service_name TEXT NOT NULL DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS service_instance TEXT NOT NULL DEFAULT 'unknown';

ALTER TABLE pipeline_notification_attempts
  ADD COLUMN IF NOT EXISTS deployment TEXT NOT NULL DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS supervisor TEXT NOT NULL DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS runtime_id TEXT NOT NULL DEFAULT 'legacy',
  ADD COLUMN IF NOT EXISTS service_name TEXT NOT NULL DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS service_instance TEXT NOT NULL DEFAULT 'unknown';

ALTER TABLE provider_call_events
  ADD COLUMN IF NOT EXISTS deployment TEXT NOT NULL DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS supervisor TEXT NOT NULL DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS runtime_id TEXT NOT NULL DEFAULT 'legacy',
  ADD COLUMN IF NOT EXISTS service_name TEXT NOT NULL DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS service_instance TEXT NOT NULL DEFAULT 'unknown';

ALTER TABLE pipeline_process_crashes
  ADD COLUMN IF NOT EXISTS deployment TEXT NOT NULL DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS supervisor TEXT NOT NULL DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS runtime_id TEXT NOT NULL DEFAULT 'legacy',
  ADD COLUMN IF NOT EXISTS service_name TEXT NOT NULL DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS service_instance TEXT NOT NULL DEFAULT 'unknown';

CREATE INDEX IF NOT EXISTS source_cursors_runtime_idx
  ON source_cursors (deployment, supervisor, runtime_id, source, feed_name);
CREATE INDEX IF NOT EXISTS source_poll_runs_runtime_time_idx
  ON source_poll_runs (runtime_id, finished_at DESC);
CREATE INDEX IF NOT EXISTS worker_heartbeats_runtime_idx
  ON pipeline_worker_heartbeats (runtime_id, last_seen_at DESC);
CREATE INDEX IF NOT EXISTS job_attempts_runtime_time_idx
  ON pipeline_job_attempts (runtime_id, started_at DESC);
CREATE INDEX IF NOT EXISTS notification_attempts_runtime_time_idx
  ON pipeline_notification_attempts (runtime_id, started_at DESC);
CREATE INDEX IF NOT EXISTS provider_calls_runtime_time_idx
  ON provider_call_events (runtime_id, finished_at DESC);
CREATE INDEX IF NOT EXISTS process_crashes_runtime_time_idx
  ON pipeline_process_crashes (runtime_id, crashed_at DESC);
