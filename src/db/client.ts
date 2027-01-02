import "server-only";

import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";

const isProductionDeployment = process.env.VERCEL_ENV === "production";
const databaseUrl = isProductionDeployment
  ? process.env.PRODUCTION_TRANSACTION_POOLER_URL
  : process.env.NON_PRODUCTION_TRANSACTION_POOLER_URL;

if (!databaseUrl) {
  throw new Error(
    isProductionDeployment
      ? "PRODUCTION_TRANSACTION_POOLER_URL is required"
      : "NON_PRODUCTION_TRANSACTION_POOLER_URL is required",
  );
}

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
export const sql = (globalForDatabase.__wsfSql ??= postgres(getRuntimeDatabaseUrl(databaseUrl)!, {
  max: 1,
  prepare: false,
  ssl: "require",
}));

export const db = drizzle(sql);
