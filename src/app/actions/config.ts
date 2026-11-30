"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { searchConfig, type Senioridade } from "@/db/schema";
import { ensureSearchConfig } from "@/lib/config";
import { getSessionFromCookies } from "@/lib/auth/session";

export type ConfigFormState = {
  ok: boolean;
  message?: string;
  updatedAt?: string;
};

export async function saveSearchConfigAction(
  _prev: ConfigFormState,
  formData: FormData,
): Promise<ConfigFormState> {
  if (!(await getSessionFromCookies())) {
    return { ok: false, message: "Sessão expirada. Faça login novamente." };
  }

  const parseList = (key: string) =>
    String(formData.get(key) ?? "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

  const senioridades = formData
    .getAll("senioridades")
    .map(String) as Senioridade[];

  const fontes = formData.getAll("fontes").map(String);

  try {
    await ensureSearchConfig();

    const [updated] = await db
      .update(searchConfig)
      .set({
        cargosPalavrasChave: parseList("cargosPalavrasChave"),
        stackCurriculo: parseList("stackCurriculo"),
        tecnologiasEvitar: parseList("tecnologiasEvitar"),
        senioridades,
        regimePreferido: String(formData.get("regimePreferido") ?? "ambos") as
          | "PJ"
          | "CLT"
          | "ambos",
        prioridadePj: formData.get("prioridadePj") === "on",
        pisoSeniorPj: Number(formData.get("pisoSeniorPj") ?? 0),
        pisoSeniorClt: Number(formData.get("pisoSeniorClt") ?? 0),
        pisoPlenoPj: Number(formData.get("pisoPlenoPj") ?? 0),
        pisoPlenoClt: Number(formData.get("pisoPlenoClt") ?? 0),
        somenteRemoto100: formData.get("somenteRemoto100") === "on",
        aceitarRemotoEtiquetaLinkedin:
          formData.get("aceitarRemotoEtiquetaLinkedin") === "on",
        excluirTechLead: formData.get("excluirTechLead") === "on",
        excluirInglesInternacional:
          formData.get("excluirInglesInternacional") === "on",
        fontes,
        quantidadeAlvoDia: Number(formData.get("quantidadeAlvoDia") ?? 20),
        observacoes: String(formData.get("observacoes") ?? ""),
        updatedAt: new Date(),
      })
      .where(eq(searchConfig.id, 1))
      .returning();

    revalidatePath("/configuracao");
    revalidatePath("/api/config");

    return {
      ok: true,
      message: "Configuração salva.",
      updatedAt: updated.updatedAt.toISOString(),
    };
  } catch {
    return { ok: false, message: "Erro ao salvar configuração." };
  }
}