import type { Regime, Senioridade } from "@/db/schema";
import { makeDedupeKey } from "@/lib/dedupe";

export type RawJob = Record<string, unknown>;

function pickString(obj: RawJob, keys: string[]): string {
  for (const key of keys) {
    const v = obj[key];
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  return "";
}

function pickNumber(obj: RawJob, keys: string[], fallback = 0): number {
  for (const key of keys) {
    const v = obj[key];
    if (typeof v === "number" && Number.isFinite(v)) return Math.round(v);
    if (typeof v === "string" && v.trim()) {
      const n = Number(v);
      if (Number.isFinite(n)) return Math.round(n);
    }
  }
  return fallback;
}

function pickBool(obj: RawJob, keys: string[]): boolean {
  for (const key of keys) {
    const v = obj[key];
    if (typeof v === "boolean") return v;
  }
  return false;
}

function pickStringArray(obj: RawJob, keys: string[]): string[] {
  for (const key of keys) {
    const v = obj[key];
    if (Array.isArray(v)) {
      return v.map(String).map((s) => s.trim()).filter(Boolean);
    }
    if (typeof v === "string" && v.trim()) {
      return v
        .split(/[,;|]/)
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return [];
}

function normalizeDate(value: string): string | null {
  if (!value) return null;
  const iso = value.slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  return null;
}

const SENIORIDADES = new Set(["Júnior", "Pleno", "Sênior", "Junior", "Senior"]);
const REGIMES = new Set(["PJ", "CLT", "não informado", "Não informado"]);

function normalizeSenioridade(raw: string): Senioridade | "não informado" {
  if (raw === "Junior") return "Júnior";
  if (raw === "Senior") return "Sênior";
  if (SENIORIDADES.has(raw)) return raw as Senioridade;
  return "não informado";
}

function normalizeRegime(raw: string): Regime {
  if (raw === "Não informado") return "não informado";
  if (REGIMES.has(raw)) return raw as Regime;
  return "não informado";
}

export type MappedJob = {
  dedupeKey: string;
  empresa: string;
  cargo: string;
  link: string;
  senioridade: Senioridade | "não informado";
  regime: Regime;
  salario: string;
  tecnologias: string[];
  score: number;
  dataPublicacao: string | null;
  fonte: string;
  observacoes: string;
  remotoSoEtiqueta: boolean;
  descartadaPeloAssistente: boolean;
  motivoDescarte: string | null;
  loteData: string | null;
};

export function mapRawJob(raw: RawJob, loteData?: string | null): MappedJob | null {
  const empresa = pickString(raw, ["empresa", "company", "nome_empresa"]);
  const cargo = pickString(raw, ["cargo", "title", "titulo", "vaga"]);
  const link = pickString(raw, ["link", "url", "vaga_url"]);

  if (!empresa || !cargo || !link) {
    return null;
  }

  const senioridadeRaw = pickString(raw, ["senioridade", "level", "nivel"]);
  const regimeRaw = pickString(raw, ["regime", "tipo_contrato", "contrato"]);

  const dataPublicacao = normalizeDate(
    pickString(raw, [
      "data_publicacao",
      "dataPublicacao",
      "publicado_em",
      "published_at",
    ]),
  );

  const descartada =
    pickBool(raw, ["descartada", "descartada_pelo_assistente"]) ||
    pickBool(raw, ["descartadaPeloAssistente"]);

  return {
    dedupeKey: makeDedupeKey(empresa, cargo, link),
    empresa,
    cargo,
    link,
    senioridade: normalizeSenioridade(senioridadeRaw),
    regime: normalizeRegime(regimeRaw),
    salario: pickString(raw, ["salario", "salary", "faixa_salarial"]),
    tecnologias: pickStringArray(raw, [
      "tecnologias",
      "stack",
      "tags",
      "skills",
    ]),
    score: pickNumber(raw, ["score", "compatibilidade", "match_score"], 0),
    dataPublicacao,
    fonte: pickString(raw, ["fonte", "source", "origem"]),
    observacoes: pickString(raw, ["observacoes", "notes", "comentario"]),
    remotoSoEtiqueta: pickBool(raw, [
      "remoto_so_etiqueta",
      "remotoSoEtiqueta",
      "remoto_so_etiqueta_linkedin",
    ]),
    descartadaPeloAssistente: descartada,
    motivoDescarte:
      pickString(raw, ["motivo_descarte", "motivoDescarte", "motivo"]) || null,
    loteData: loteData ?? null,
  };
}

export function extractJobsFromUnknown(
  data: unknown,
  loteData?: string | null,
): MappedJob[] {
  const list: RawJob[] = [];

  if (Array.isArray(data)) {
    for (const item of data) {
      if (item && typeof item === "object") list.push(item as RawJob);
    }
  } else if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    if (Array.isArray(obj.vagas)) {
      for (const item of obj.vagas) {
        if (item && typeof item === "object") list.push(item as RawJob);
      }
    } else if (Array.isArray(obj.jobs)) {
      for (const item of obj.jobs) {
        if (item && typeof item === "object") list.push(item as RawJob);
      }
    }
  }

  const mapped: MappedJob[] = [];
  for (const raw of list) {
    const job = mapRawJob(raw, loteData);
    if (job) mapped.push(job);
  }
  return mapped;
}