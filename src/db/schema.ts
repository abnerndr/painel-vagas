import {
  boolean,
  date,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const JOB_STATUSES = [
  "Nova",
  "Interessante",
  "Me candidatei",
  "Em processo",
  "Entrevista",
  "Descartada",
  "Contratado",
] as const;

export type JobStatus = (typeof JOB_STATUSES)[number];

export const SENIORIDADES = ["Júnior", "Pleno", "Sênior"] as const;
export type Senioridade = (typeof SENIORIDADES)[number];

export const REGIMES = ["PJ", "CLT", "não informado"] as const;
export type Regime = (typeof REGIMES)[number];

export const REGIME_PREFERIDO = ["PJ", "CLT", "ambos"] as const;
export type RegimePreferido = (typeof REGIME_PREFERIDO)[number];

export const searchConfig = pgTable("search_config", {
  id: integer("id").primaryKey().default(1),
  cargosPalavrasChave: jsonb("cargos_palavras_chave").$type<string[]>().notNull(),
  stackCurriculo: jsonb("stack_curriculo").$type<string[]>().notNull(),
  tecnologiasEvitar: jsonb("tecnologias_evitar").$type<string[]>().notNull(),
  senioridades: jsonb("senioridades").$type<Senioridade[]>().notNull(),
  regimePreferido: text("regime_preferido")
    .$type<RegimePreferido>()
    .notNull()
    .default("ambos"),
  prioridadePj: boolean("prioridade_pj").notNull().default(true),
  pisoSeniorPj: integer("piso_senior_pj").notNull().default(9000),
  pisoSeniorClt: integer("piso_senior_clt").notNull().default(7500),
  pisoPlenoPj: integer("piso_pleno_pj").notNull().default(6000),
  pisoPlenoClt: integer("piso_pleno_clt").notNull().default(4500),
  somenteRemoto100: boolean("somente_remoto_100").notNull().default(true),
  aceitarRemotoEtiquetaLinkedin: boolean("aceitar_remoto_etiqueta_linkedin")
    .notNull()
    .default(true),
  excluirTechLead: boolean("excluir_tech_lead").notNull().default(true),
  excluirInglesInternacional: boolean("excluir_ingles_internacional")
    .notNull()
    .default(true),
  fontes: jsonb("fontes").$type<string[]>().notNull(),
  quantidadeAlvoDia: integer("quantidade_alvo_dia").notNull().default(20),
  observacoes: text("observacoes").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const vagas = pgTable(
  "vagas",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    dedupeKey: text("dedupe_key").notNull(),
    link: text("link").notNull(),
    empresa: text("empresa").notNull(),
    cargo: text("cargo").notNull(),
    senioridade: text("senioridade").$type<Senioridade | "não informado">(),
    regime: text("regime").$type<Regime>().default("não informado"),
    salario: text("salario").default(""),
    tecnologias: jsonb("tecnologias").$type<string[]>().notNull().default([]),
    score: integer("score").notNull().default(0),
    dataPublicacao: date("data_publicacao"),
    fonte: text("fonte").notNull().default(""),
    observacoes: text("observacoes").default(""),
    remotoSoEtiqueta: boolean("remoto_so_etiqueta").notNull().default(false),
    descartadaPeloAssistente: boolean("descartada_pelo_assistente")
      .notNull()
      .default(false),
    motivoDescarte: text("motivo_descarte"),
    status: text("status").$type<JobStatus>().notNull().default("Nova"),
    notaPessoal: text("nota_pessoal").default(""),
    loteData: date("lote_data"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("vagas_dedupe_key_idx").on(table.dedupeKey),
    uniqueIndex("vagas_link_idx").on(table.link),
  ],
);

export const loginAttempts = pgTable("login_attempts", {
  ip: text("ip").primaryKey(),
  failures: integer("failures").notNull().default(0),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const execucoes = pgTable("execucoes", {
  id: uuid("id").primaryKey().defaultRandom(),
  data: date("data").notNull(),
  encontradas: integer("encontradas").notNull().default(0),
  descartadas: integer("descartadas").notNull().default(0),
  motivosDescarte: jsonb("motivos_descarte")
    .$type<Record<string, number>>()
    .notNull()
    .default({}),
  resumo: text("resumo").notNull().default(""),
  fontesFalharam: jsonb("fontes_falharam").$type<string[]>().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type SearchConfig = typeof searchConfig.$inferSelect;
export type Vaga = typeof vagas.$inferSelect;
export type Execucao = typeof execucoes.$inferSelect;