import { promises as fs } from "node:fs";
import path from "node:path";
import { extractJobsFromUnknown, type MappedJob } from "../src/lib/import/map-job";

const DAILY_FILE = /^\d{4}-\d{2}-\d{2}\.json$/;
const DISCARDED_FILE = /^descartadas_\d{4}-\d{2}-\d{2}\.json$/;

export async function loadJobsFromSeedDir(seedDir: string): Promise<MappedJob[]> {
  const allJobs: MappedJob[] = [];
  const entries = await fs.readdir(seedDir);

  const entreguesPath = path.join(seedDir, "entregues.json");
  if (entries.includes("entregues.json")) {
    const raw = JSON.parse(await fs.readFile(entreguesPath, "utf8")) as unknown;
    allJobs.push(...extractJobsFromUnknown(raw));
  }

  for (const file of entries) {
    if (file.startsWith("entregues_backup_")) continue;

    const full = path.join(seedDir, file);
    if (DAILY_FILE.test(file)) {
      const lote = file.replace(".json", "");
      const raw = JSON.parse(await fs.readFile(full, "utf8")) as unknown;
      allJobs.push(...extractJobsFromUnknown(raw, lote));
    }

    if (DISCARDED_FILE.test(file)) {
      const lote = file.replace("descartadas_", "").replace(".json", "");
      const raw = JSON.parse(await fs.readFile(full, "utf8")) as unknown;
      const jobs = extractJobsFromUnknown(raw, lote).map((j) => ({
        ...j,
        descartadaPeloAssistente: true,
      }));
      allJobs.push(...jobs);
    }
  }

  return allJobs;
}