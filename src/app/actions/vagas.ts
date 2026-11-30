"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { vagas, type JobStatus } from "@/db/schema";
import { getSessionFromCookies } from "@/lib/auth/session";
import { vagaStatusSchema } from "@/lib/validations";

export async function updateVagaStatusAction(
  vagaId: string,
  status: JobStatus,
  notaPessoal: string,
) {
  if (!(await getSessionFromCookies())) {
    return { ok: false, message: "Não autenticado" };
  }

  const parsed = vagaStatusSchema.safeParse({ status, notaPessoal });
  if (!parsed.success) {
    return { ok: false, message: "Dados inválidos" };
  }

  await db
    .update(vagas)
    .set({
      status: parsed.data.status,
      notaPessoal: parsed.data.notaPessoal,
      updatedAt: new Date(),
    })
    .where(eq(vagas.id, vagaId));

  revalidatePath("/vagas");
  return { ok: true };
}