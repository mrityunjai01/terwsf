import { sql as drizzleSql } from "drizzle-orm";
import { db } from "@/src/db/client";

export type PipelineStageStatus =
  "pending" | "running" | "retrying" | "done" | "sent" | "failed" | "dead_letter" | "unknown";

export type PipelineSummary = {
  text: PipelineStageStatus;
  image: PipelineStageStatus;
  notification: PipelineStageStatus;
  lastError?: string;
};

type PipelineRow = {
  article_id: string;
  text_status: string | null;
  image_status: string | null;
  notification_status: string | null;
  last_error: string | null;
};

function stageStatus(value: string | null, fallback: PipelineStageStatus = "unknown") {
  if (!value) return fallback;
  if (["pending", "running", "retrying", "done", "sent", "failed", "dead_letter"].includes(value)) {
    return value as PipelineStageStatus;
  }
  return fallback;
}

export async function getPipelineSummaries(): Promise<Map<string, PipelineSummary>> {
  const summaries = new Map<string, PipelineSummary>();
  if (!db) return summaries;

  try {
    const result = await db.execute(drizzleSql`
      SELECT
        a.id AS article_id,
        text_job.status AS text_status,
        image_job.status AS image_status,
        notification.status AS notification_status,
        COALESCE(text_job.last_error, image_job.last_error, notification.last_error) AS last_error
      FROM articles AS a
      LEFT JOIN pipeline_jobs AS text_job
        ON text_job.canonical_event_id = a.canonical_event_id
       AND text_job.stage = 'text'
      LEFT JOIN pipeline_jobs AS image_job
        ON image_job.canonical_event_id = a.canonical_event_id
       AND image_job.stage = 'image'
      LEFT JOIN LATERAL (
        SELECT status, last_error
        FROM pipeline_notification_outbox
        WHERE article_id = a.id
        ORDER BY created_at DESC
        LIMIT 1
      ) AS notification ON TRUE
      ORDER BY a.updated_at DESC
    `);

    for (const row of result as unknown as PipelineRow[]) {
      summaries.set(row.article_id, {
        text: stageStatus(row.text_status),
        image: stageStatus(row.image_status),
        notification: stageStatus(row.notification_status),
        ...(row.last_error ? { lastError: row.last_error } : {}),
      });
    }
  } catch {
    // The pipeline tables are maintained by the worker repository and may not
    // exist in every WSF development database yet. The editorial page remains
    // usable without telemetry.
  }

  return summaries;
}
