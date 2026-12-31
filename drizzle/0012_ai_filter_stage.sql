-- Durable regex/AI exclusion decisions before contextualization.
-- Apply after 002_production_event_pipeline.sql.

CREATE TABLE IF NOT EXISTS pipeline_filter_decisions (
  canonical_event_id UUID PRIMARY KEY REFERENCES canonical_events(id) ON DELETE CASCADE,
  decision TEXT NOT NULL CHECK (decision IN ('excluded', 'passed')),
  method TEXT NOT NULL CHECK (method IN ('regex', 'ai')),
  category TEXT,
  reason TEXT NOT NULL,
  matched_text TEXT,
  model TEXT,
  prompt_version TEXT,
  result JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS pipeline_filter_decisions_category_idx
  ON pipeline_filter_decisions (decision, category, created_at);
