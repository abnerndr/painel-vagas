import { eq } from "drizzle-orm";
import { db } from "@/db";
import { searchConfig, type SearchConfig } from "@/db/schema";
import { DEFAULT_SEARCH_CONFIG } from "@/lib/defaults";

export async function ensureSearchConfig(): Promise<SearchConfig> {
  const existing = await db.query.searchConfig.findFirst({
    where: eq(searchConfig.id, 1),
  });
  if (existing) return existing;

  const [inserted] = await db
    .insert(searchConfig)
    .values({ id: 1, ...DEFAULT_SEARCH_CONFIG })
    .onConflictDoNothing()
    .returning();

  if (inserted) return inserted;

  const fallback = await db.query.searchConfig.findFirst({
    where: eq(searchConfig.id, 1),
  });
  if (!fallback) {
    throw new Error("Não foi possível inicializar a configuração");
  }
  return fallback;
}

export function configToApiJson(config: SearchConfig) {
  return {
    cargosPalavrasChave: config.cargosPalavrasChave,
    stackCurriculo: config.stackCurriculo,
    tecnologiasEvitar: config.tecnologiasEvitar,
    senioridades: config.senioridades,
    regimePreferido: config.regimePreferido,
    prioridadePj: config.prioridadePj,
    pisosSalariais: {
      seniorPj: config.pisoSeniorPj,
      seniorClt: config.pisoSeniorClt,
      plenoPj: config.pisoPlenoPj,
      plenoClt: config.pisoPlenoClt,
    },
    somenteRemoto100: config.somenteRemoto100,
    aceitarRemotoEtiquetaLinkedin: config.aceitarRemotoEtiquetaLinkedin,
    excluirTechLead: config.excluirTechLead,
    excluirInglesInternacional: config.excluirInglesInternacional,
    fontes: config.fontes,
    quantidadeAlvoDia: config.quantidadeAlvoDia,
    observacoes: config.observacoes,
    updatedAt: config.updatedAt.toISOString(),
  };
}