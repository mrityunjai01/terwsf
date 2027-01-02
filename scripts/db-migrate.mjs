import { spawnSync } from "node:child_process";

if (!process.env.MIGRATION_SESSION_POOLER_URL) {
  throw new Error(
    "MIGRATION_SESSION_POOLER_URL is required for migrations.",
  );
}

const result = spawnSync(
  process.platform === "win32" ? "drizzle-kit.cmd" : "drizzle-kit",
  ["migrate", "--config=drizzle.config.ts"],
  {
    stdio: "inherit",
    shell: process.platform === "win32",
  },
);

if (result.error) {
  throw result.error;
}

if (result.status !== 0) {
  throw new Error(
    `Database migration failed${result.signal ? ` (${result.signal})` : ` with exit code ${result.status}`}.`,
  );
}
