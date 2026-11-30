import { promises as fs } from "node:fs";
import path from "node:path";
import { extractJobsFromUnknown, type MappedJob } from "./map-job";
import { importJobs, type ImportResult } from "./upsert";

const DAILY_FILE = /^\d{4}-\d{2}-\d{2}\.json$/;
const DISCARDED_FILE = /^descartadas_\d{4}-\d{2}-\d{2}\.json$/;

export type SeedImportReport = ImportResult & {
  porDia: Record<string, number>;
  totalVagas: number;
};

export function defaultSeedDir() {
  return process.env.SEED_DIR ?? path.join(process.cwd(), "private", "seed-data");
}

export async function loadJobsFromSeedDir(seedDir: string): Promise<MappedJob[]> {
  const allJobs: MappedJob[] = [];
  const entries = await fs.readdir(seedDir);

  if (entries.includes("entregues.json")) {
    const raw = JSON.parse(
      await fs.readFile(path.join(seedDir, "entregues.json"), "utf8"),
    ) as unknown;
    for (const job of extractJobsFromUnknown(raw)) {
      allJobs.push(job);
    }
  }

  for (const file of entries.sort()) {
    if (file.startsWith("entregues_backup_") || file === "entregues.json") {
      continue;
    }

    const full = path.join(seedDir, file);
    if (DAILY_FILE.test(file)) {
      const lote = file.replace(".json", "");
      const raw = JSON.parse(await fs.readFile(full, "utf8")) as unknown;
      allJobs.push(...extractJobsFromUnknown(raw, lote));
    }

    if (DISCARDED_FILE.test(file)) {
      const lote = file.replace("descartadas_", "").replace(".json", "");
      const raw = JSON.parse(await fs.readFile(full, "utf8")) as unknown;
      allJobs.push(...extractJobsFromUnknown(raw, lote));
    }
  }

  return allJobs;
}

export function countByLote(jobs: MappedJob[]): Record<string, number> {
  const counts: Record<string, number> = {};
  const seen = new Set<string>();
  for (const job of jobs) {
    if (seen.has(job.dedupeKey)) continue;
    seen.add(job.dedupeKey);
    const day = job.loteData ?? "sem-data";
    counts[day] = (counts[day] ?? 0) + 1;
  }
  return counts;
}

export async function runSeedImport(
  seedDir = defaultSeedDir(),
): Promise<SeedImportReport> {
  const jobs = await loadJobsFromSeedDir(seedDir);
  const porDia = countByLote(jobs);
  const result = await importJobs(jobs);
  const totalUnicos = Object.values(porDia).reduce((a, b) => a + b, 0);

  return {
    ...result,
    porDia,
    totalVagas: totalUnicos,
  };
}