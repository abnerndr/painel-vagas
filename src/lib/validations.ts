import { z } from "zod";
import { JOB_STATUSES, REGIMES, SENIORIDADES } from "@/db/schema";
import { isSafeHttpUrl } from "@/lib/safe-url";

export const VAGAS_BATCH_MAX = 200;
export const VAGAS_POST_MAX_BYTES = 2 * 1024 * 1024;

export const searchConfigSchema = z.object({
  cargosPalavrasChave: z.array(z.string().min(1)),
  stackCurriculo: z.array(z.string().min(1)),
  tecnologiasEvitar: z.array(z.string().min(1)),
  senioridades: z.array(z.enum(SENIORIDADES)).min(1),
  regimePreferido: z.enum(["PJ", "CLT", "ambos"]),
  prioridadePj: z.boolean(),
  pisoSeniorPj: z.number().int().nonnegative(),
  pisoSeniorClt: z.number().int().nonnegative(),
  pisoPlenoPj: z.number().int().nonnegative(),
  pisoPlenoClt: z.number().int().nonnegative(),
  somenteRemoto100: z.boolean(),
  aceitarRemotoEtiquetaLinkedin: z.boolean(),
  excluirTechLead: z.boolean(),
  excluirInglesInternacional: z.boolean(),
  fontes: z.array(z.string().min(1)).min(1),
  quantidadeAlvoDia: z.number().int().positive(),
  observacoes: z.string(),
  updatedAt: z.string().datetime().optional(),
});

export const vagaApiSchema = z.object({
  empresa: z.string().min(1),
  cargo: z.string().min(1),
  link: z
    .string()
    .min(1)
    .refine(isSafeHttpUrl, { message: "link deve ser http ou https" }),
  senioridade: z
    .enum([...SENIORIDADES, "não informado"])
    .optional()
    .default("não informado"),
  regime: z.enum(REGIMES).optional().default("não informado"),
  salario: z.string().optional().default(""),
  tecnologias: z.array(z.string()).optional().default([]),
  score: z.number().int().min(0).max(100),
  dataPublicacao: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .nullable(),
  fonte: z.string().optional().default(""),
  observacoes: z.string().optional().default(""),
  remotoSoEtiqueta: z.boolean().optional().default(false),
  descartadaPeloAssistente: z.boolean().optional().default(false),
  motivoDescarte: z.string().optional().nullable(),
  loteData: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .nullable(),
});

export const vagasPostSchema = z.object({
  vagas: z.array(vagaApiSchema).min(1).max(VAGAS_BATCH_MAX),
});

export const execucaoPostSchema = z.object({
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  encontradas: z.number().int().nonnegative(),
  descartadas: z.number().int().nonnegative(),
  motivosDescarte: z.record(z.string(), z.number()).default({}),
  resumo: z.string().max(50_000).default(""),
  fontesFalharam: z.array(z.string().max(200)).max(100).default([]),
});

export const vagaStatusSchema = z.object({
  status: z.enum(JOB_STATUSES),
  notaPessoal: z.string().max(5000).optional().default(""),
});