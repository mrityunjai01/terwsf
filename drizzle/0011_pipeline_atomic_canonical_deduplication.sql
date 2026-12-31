-- Atomic canonical-event identity and fan-out guards.
-- Apply after 002_production_event_pipeline.sql.

CREATE TABLE IF NOT EXISTS canonical_event_observations (
  canonical_event_id UUID NOT NULL REFERENCES canonical_events(id) ON DELETE CASCADE,
  observation_id UUID NOT NULL REFERENCES raw_observations(id) ON DELETE CASCADE,
  match_method TEXT NOT NULL,
  match_confidence NUMERIC(5, 4),
  decided_by TEXT,
  decided_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (canonical_event_id, observation_id)
);

CREATE INDEX IF NOT EXISTS canonical_event_observations_observation_idx
  ON canonical_event_observations (observation_id);

CREATE TABLE IF NOT EXISTS canonical_event_aliases (
  canonical_event_id UUID NOT NULL REFERENCES canonical_events(id) ON DELETE CASCADE,
  alias_type TEXT NOT NULL,
  alias_value TEXT NOT NULL,
  source TEXT,
  confidence NUMERIC(5, 4),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (canonical_event_id, alias_type, alias_value),
  UNIQUE (alias_type, alias_value)
);

CREATE INDEX IF NOT EXISTS canonical_event_aliases_event_idx
  ON canonical_event_aliases (canonical_event_id);

-- Make pre-migration events participate in the same alias lookup. Existing
-- source IDs are retained as canonical values because older rows did not keep
-- the source alongside the canonical event.
INSERT INTO canonical_event_aliases (canonical_event_id, alias_type, alias_value)
SELECT id, 'canonical_key', canonical_key
FROM canonical_events
ON CONFLICT (alias_type, alias_value) DO NOTHING;

INSERT INTO canonical_event_aliases (canonical_event_id, alias_type, alias_value)
SELECT id, 'document_hash', document_hash
FROM canonical_events
WHERE document_hash IS NOT NULL
ON CONFLICT (alias_type, alias_value) DO NOTHING;

INSERT INTO canonical_event_aliases (canonical_event_id, alias_type, alias_value)
SELECT id, 'attachment_url', normalized_attachment_url
FROM canonical_events
WHERE normalized_attachment_url IS NOT NULL
ON CONFLICT (alias_type, alias_value) DO NOTHING;

INSERT INTO canonical_event_aliases (canonical_event_id, alias_type, alias_value)
SELECT id, 'source_id', source_announcement_id
FROM canonical_events
WHERE source_announcement_id IS NOT NULL
ON CONFLICT (alias_type, alias_value) DO NOTHING;

-- A job key is the application idempotency key. This second guard prevents a
-- caller bug or a changed key format from creating two jobs for one event/stage.
CREATE UNIQUE INDEX IF NOT EXISTS pipeline_jobs_stage_event_uidx
  ON pipeline_jobs (stage, canonical_event_id);
