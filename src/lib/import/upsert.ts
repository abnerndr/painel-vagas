import { eq, or } from "drizzle-orm";
import { db } from "@/db";
import { vagas } from "@/db/schema";
import type { MappedJob } from "./map-job";

export type ImportResult = {
  created: number;
  updated: number;
  skipped: number;
};

async function upsertJob(job: MappedJob): Promise<"created" | "updated"> {
  const existing = await db.query.vagas.findFirst({
    where: or(eq(vagas.dedupeKey, job.dedupeKey), eq(vagas.link, job.link)),
  });

  if (existing) {
    await db
      .update(vagas)
      .set({
        empresa: job.empresa,
        cargo: job.cargo,
        senioridade: job.senioridade,
        regime: job.regime,
        salario: job.salario,
        tecnologias: job.tecnologias,
        score: job.score,
        dataPublicacao: job.dataPublicacao,
        fonte: job.fonte,
        observacoes: job.observacoes,
        remotoSoEtiqueta: job.remotoSoEtiqueta,
        descartadaPeloAssistente: job.descartadaPeloAssistente,
        motivoDescarte: job.motivoDescarte,
        loteData: job.loteData,
        updatedAt: new Date(),
      })
      .where(eq(vagas.id, existing.id));
    return "updated";
  }

  await db.insert(vagas).values({
    dedupeKey: job.dedupeKey,
    link: job.link,
    empresa: job.empresa,
    cargo: job.cargo,
    senioridade: job.senioridade,
    regime: job.regime,
    salario: job.salario,
    tecnologias: job.tecnologias,
    score: job.score,
    dataPublicacao: job.dataPublicacao,
    fonte: job.fonte,
    observacoes: job.observacoes,
    remotoSoEtiqueta: job.remotoSoEtiqueta,
    descartadaPeloAssistente: job.descartadaPeloAssistente,
    motivoDescarte: job.motivoDescarte,
    loteData: job.loteData,
  });
  return "created";
}

export async function importJobs(jobs: MappedJob[]): Promise<ImportResult> {
  const result: ImportResult = { created: 0, updated: 0, skipped: 0 };
  const seen = new Set<string>();

  for (const job of jobs) {
    if (seen.has(job.dedupeKey)) {
      result.skipped += 1;
      continue;
    }
    seen.add(job.dedupeKey);

    const outcome = await upsertJob(job);
    if (outcome === "created") result.created += 1;
    else result.updated += 1;
  }

  return result;
}