import "server-only";

import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";

const databaseUrl = process.env.DATABASE_URL;
const isProductionBuild = process.env.NEXT_PHASE === "phase-production-build";

function getRuntimeDatabaseUrl(value: string | undefined) {
  if (!value) return value;

  const url = new URL(value);
  // Supabase uses 5432 for session pooling and 6543 for transaction pooling.
  // Vercel runtime traffic must use transaction pooling so connections are not
  // exhausted across serverless instances.
  if (url.hostname.endsWith(".pooler.supabase.com") && url.port === "5432") {
    url.port = "6543";
  }
  return url.toString();
}

const globalForDatabase = globalThis as typeof globalThis & {
  __wsfSql?: ReturnType<typeof postgres>;
};

// Next Fast Refresh reloads server modules in development. Reuse the existing
// Postgres client across reloads so each refresh does not consume another
// connection from Supabase's project connection limit.
export const sql =
  databaseUrl && !isProductionBuild
    ? (globalForDatabase.__wsfSql ??= postgres(getRuntimeDatabaseUrl(databaseUrl)!, {
        max: 1,
        prepare: false,
        ssl: "require",
      }))
    : null;

export const db = sql ? drizzle(sql) : null;
