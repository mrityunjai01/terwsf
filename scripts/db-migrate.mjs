import { spawnSync } from "node:child_process";

if (!process.env.DIRECT_URL) {
  throw new Error(
    "DIRECT_URL is required for migrations. Supply the direct PostgreSQL URL; DATABASE_URL is not a migration fallback.",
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
