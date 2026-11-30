import type { Regime, Senioridade } from "@/db/schema";
import { normalizePart, makeDedupeKey } from "@/lib/dedupe";
import { isSafeHttpUrl } from "@/lib/safe-url";

const ALLOWED_LINK_PREFIX = "seed://descartada/";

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

function normalizeSenioridade(raw: string): Senioridade | "não informado" {
  const s = raw.trim();
  if (!s) return "não informado";
  const lower = s.toLowerCase();
  if (lower.includes("júnior") || lower.includes("junior")) return "Júnior";
  if (lower.includes("sênior") || lower.includes("senior")) return "Sênior";
  if (lower.includes("pleno")) return "Pleno";
  if (lower.includes("tech lead") || lower.includes("lead")) return "não informado";
  return "não informado";
}

function normalizeRegime(raw: string): Regime {
  const s = raw.trim();
  if (!s || s.toLowerCase().includes("nao informado")) return "não informado";
  const upper = s.toUpperCase();
  if (upper.includes("PJ")) return "PJ";
  if (upper.includes("CLT")) return "CLT";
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

function mapDiscardedSummary(
  raw: RawJob,
  loteData?: string | null,
): MappedJob | null {
  const vaga = pickString(raw, ["vaga"]);
  const motivo = pickString(raw, ["motivo"]);
  if (!vaga) return null;

  const link = `seed://descartada/${encodeURIComponent(normalizePart(vaga))}`;
  const dedupeKey = normalizePart(vaga);
  const dash = vaga.indexOf(" - ");
  const empresa = dash > 0 ? vaga.slice(0, dash).trim() : "Descarte";
  const cargo = dash > 0 ? vaga.slice(dash + 3).trim() : vaga;

  return {
    dedupeKey,
    empresa,
    cargo,
    link,
    senioridade: "não informado",
    regime: "não informado",
    salario: "",
    tecnologias: [],
    score: 0,
    dataPublicacao: null,
    fonte: "descartadas",
    observacoes: "",
    remotoSoEtiqueta: false,
    descartadaPeloAssistente: true,
    motivoDescarte: motivo || null,
    loteData: loteData ?? null,
  };
}

export function mapRawJob(raw: RawJob, loteData?: string | null): MappedJob | null {
  const link = pickString(raw, ["link", "url", "vaga_url"]);
  const vagaOnly = pickString(raw, ["vaga"]);

  if (!link && vagaOnly && pickString(raw, ["motivo"])) {
    return mapDiscardedSummary(raw, loteData);
  }

  const empresa = pickString(raw, ["empresa", "company", "nome_empresa"]);
  const cargo = pickString(raw, ["cargo", "title", "titulo"]) || vagaOnly;

  if (!empresa || !cargo || !link) {
    return null;
  }

  if (!isSafeHttpUrl(link) && !link.startsWith(ALLOWED_LINK_PREFIX)) {
    return null;
  }

  const chave = pickString(raw, ["chave"]);
  const dedupeKey = chave
    ? chave.trim().toLowerCase().replace(/\s+/g, " ")
    : makeDedupeKey(empresa, cargo, link);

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

  const lote =
    loteData ??
    normalizeDate(pickString(raw, ["entregue_em", "loteData", "lote_data"]));

  const descartada =
    pickBool(raw, ["descartada", "descartada_pelo_assistente"]) ||
    pickBool(raw, ["descartadaPeloAssistente"]);

  const motivoDescarte =
    pickString(raw, ["motivo_descarte", "motivoDescarte"]) || null;

  const observacoes = pickString(raw, [
    "observacoes",
    "notes",
    "comentario",
    "motivo",
  ]);

  return {
    dedupeKey,
    empresa,
    cargo,
    link,
    senioridade: normalizeSenioridade(senioridadeRaw),
    regime: normalizeRegime(regimeRaw),
    salario: pickString(raw, [
      "salario",
      "salary",
      "faixa_salarial",
      "remuneracao",
    ]),
    tecnologias: pickStringArray(raw, [
      "tecnologias",
      "stack",
      "tags",
      "skills",
    ]),
    score: pickNumber(raw, ["score", "compatibilidade", "match_score"], 0),
    dataPublicacao,
    fonte: pickString(raw, ["fonte", "source", "origem"]),
    observacoes,
    remotoSoEtiqueta: pickBool(raw, [
      "remoto_so_etiqueta",
      "remotoSoEtiqueta",
      "remoto_so_etiqueta_linkedin",
    ]),
    descartadaPeloAssistente: descartada,
    motivoDescarte,
    loteData: lote,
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