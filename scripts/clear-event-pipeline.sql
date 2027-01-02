-- Destructive cleanup for the raw-event ingestion pipeline.
-- Run only against the intended database, for example:
--   psql "$MIGRATION_SESSION_POOLER_URL" -v ON_ERROR_STOP=1 -f scripts/clear-event-pipeline.sql
--
-- This removes raw observations and their canonicalized event records,
-- together with dependent pipeline notifications/jobs.

BEGIN;

-- This foreign key uses ON DELETE NO ACTION and must be cleared first.
DELETE FROM public.pipeline_notification_outbox;

-- These references also use ON DELETE NO ACTION.
UPDATE public.canonical_events
SET
  supersedes_event_id = NULL,
  latest_observation_id = NULL;

-- Configured cascades remove canonical_event_aliases,
-- canonical_event_observations, and pipeline_jobs.
-- provider_call_events.canonical_event_id is configured as ON DELETE SET NULL.
DELETE FROM public.canonical_events;

-- canonical_event_observations is now gone, and canonical_events no longer
-- references raw_observations, so the raw records can be deleted.
DELETE FROM public.raw_observations;

-- Verify the intended cleanup before committing.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM (VALUES
      ('raw_observations', (SELECT count(*) FROM public.raw_observations)),
      ('canonical_events', (SELECT count(*) FROM public.canonical_events)),
      ('canonical_event_observations', (SELECT count(*) FROM public.canonical_event_observations)),
      ('pipeline_notification_outbox', (SELECT count(*) FROM public.pipeline_notification_outbox)),
      ('canonical_event_aliases', (SELECT count(*) FROM public.canonical_event_aliases)),
      ('pipeline_jobs', (SELECT count(*) FROM public.pipeline_jobs))
    ) AS remaining(table_name, row_count)
    WHERE row_count <> 0
  ) THEN
    RAISE EXCEPTION 'Cleanup verification failed: expected target tables to be empty';
  END IF;
END $$;

COMMIT;

SELECT 'raw_observations' AS table_name, count(*) AS remaining_rows
FROM public.raw_observations
UNION ALL
SELECT 'canonical_events', count(*) FROM public.canonical_events
UNION ALL
SELECT 'canonical_event_observations', count(*) FROM public.canonical_event_observations
UNION ALL
SELECT 'pipeline_notification_outbox', count(*) FROM public.pipeline_notification_outbox
UNION ALL
SELECT 'canonical_event_aliases', count(*) FROM public.canonical_event_aliases
UNION ALL
SELECT 'pipeline_jobs', count(*) FROM public.pipeline_jobs;
