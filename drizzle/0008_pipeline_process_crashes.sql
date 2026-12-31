-- Uncaught Python process failures. Stage and source failures remain in their
-- existing job, poll, and dead-letter tables.
CREATE TABLE IF NOT EXISTS pipeline_process_crashes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  worker_id TEXT,
  role TEXT NOT NULL,
  hostname TEXT NOT NULL,
  pid INTEGER NOT NULL,
  started_at TIMESTAMPTZ NOT NULL,
  crashed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  exception_class TEXT NOT NULL,
  error_context TEXT NOT NULL,
  artifact_uri TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS pipeline_process_crashes_time_idx
  ON pipeline_process_crashes (crashed_at DESC, role);
