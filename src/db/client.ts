import "server-only";

import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";

const databaseUrl = process.env.DATABASE_URL;
const isProductionBuild = process.env.NEXT_PHASE === "phase-production-build";

export const sql =
  databaseUrl && !isProductionBuild
    ? postgres(databaseUrl, { max: 1, prepare: false, ssl: "require" })
    : null;

export const db = sql ? drizzle(sql) : null;
