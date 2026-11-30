import { execSync } from "node:child_process";

const databaseUrl =
  process.env.DATABASE_URL?.trim() || process.env.POSTGRES_URL?.trim();
if (!databaseUrl) {
  process.exit(0);
}

execSync("npx drizzle-kit migrate", {
  stdio: "inherit",
  env: process.env,
});