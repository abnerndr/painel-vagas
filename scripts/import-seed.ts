import path from "node:path";
import "dotenv/config";
import { importJobs } from "../src/lib/import/upsert";
import { loadJobsFromSeedDir } from "./load-seed-dir";

async function main() {
  const seedDir =
    process.env.SEED_DIR ?? path.join(process.cwd(), "seed-data");

  const jobs = await loadJobsFromSeedDir(seedDir);
  const result = await importJobs(jobs);
  console.log(
    JSON.stringify(
      {
        ok: true,
        ...result,
      },
      null,
      2,
    ),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});