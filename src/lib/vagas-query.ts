import { and, desc, gte, ilike, lte, not, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { vagas, type JobStatus } from "@/db/schema";

export type VagasSearchParams = {
  q?: string;
  status?: JobStatus | "todos";
  regime?: string;
  senioridade?: string;
  minScore?: string;
  de?: string;
  ate?: string;
};

export function parseVagasFilters(params: VagasSearchParams) {
  return {
    q: params.q?.trim() ?? "",
    status: params.status ?? "todos",
    regime: params.regime ?? "todos",
    senioridade: params.senioridade ?? "todos",
    minScore: Number(params.minScore ?? 0) || 0,
    de: params.de ?? "",
    ate: params.ate ?? "",
  };
}

export async function listVagas(params: VagasSearchParams) {
  const filters = parseVagasFilters(params);
  const conditions: SQL[] = [
    not(ilike(vagas.link, "seed://descartada%")),
  ];

  if (filters.q) {
    const pattern = `%${filters.q}%`;
    conditions.push(
      or(
        ilike(vagas.empresa, pattern),
        ilike(vagas.cargo, pattern),
        ilike(vagas.fonte, pattern),
        ilike(vagas.observacoes, pattern),
      )!,
    );
  }

  if (filters.status !== "todos") {
    conditions.push(sql`${vagas.status} = ${filters.status}`);
  }

  if (filters.regime !== "todos") {
    conditions.push(sql`${vagas.regime} = ${filters.regime}`);
  }

  if (filters.senioridade !== "todos") {
    conditions.push(sql`${vagas.senioridade} = ${filters.senioridade}`);
  }

  if (filters.minScore > 0) {
    conditions.push(gte(vagas.score, filters.minScore));
  }

  if (filters.de) {
    conditions.push(gte(vagas.loteData, filters.de));
  }

  if (filters.ate) {
    conditions.push(lte(vagas.loteData, filters.ate));
  }

  const where = conditions.length ? and(...conditions) : undefined;

  const rows = await db
    .select()
    .from(vagas)
    .where(where)
    .orderBy(desc(vagas.loteData), desc(vagas.score), desc(vagas.createdAt));

  return rows;
}

export function groupVagasByDay(
  rows: Awaited<ReturnType<typeof listVagas>>,
) {
  const map = new Map<string, typeof rows>();

  for (const row of rows) {
    const day =
      row.loteData ??
      row.dataPublicacao ??
      row.createdAt.toISOString().slice(0, 10);
    const list = map.get(day) ?? [];
    list.push(row);
    map.set(day, list);
  }

  const days = [...map.entries()].sort(([a], [b]) => b.localeCompare(a));
  return days.map(([date, items]) => ({
    date,
    items,
    top: items.slice(0, 5),
    rest: items.slice(5),
  }));
}