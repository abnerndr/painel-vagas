"use server";

import { revalidatePath } from "next/cache";
import { extractJobsFromUnknown } from "@/lib/import/map-job";
import { importJobs } from "@/lib/import/upsert";
import { getSessionFromCookies } from "@/lib/auth/session";
import { VAGAS_BATCH_MAX } from "@/lib/validations";

const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;

export async function importJsonFromUploadAction(formData: FormData) {
  if (!(await getSessionFromCookies())) {
    return { ok: false, message: "Não autenticado" };
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return { ok: false, message: "Selecione um arquivo JSON." };
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return { ok: false, message: "Arquivo muito grande (máx. 2 MB)." };
  }

  try {
    const text = await file.text();
    const data = JSON.parse(text) as unknown;
    const jobs = extractJobsFromUnknown(data);
    if (jobs.length > VAGAS_BATCH_MAX) {
      return {
        ok: false,
        message: `No máximo ${VAGAS_BATCH_MAX} vagas por importação.`,
      };
    }
    const result = await importJobs(jobs);
    revalidatePath("/vagas");
    return {
      ok: true,
      message: `Importação concluída: ${result.created} novas, ${result.updated} atualizadas.`,
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Falha ao importar JSON",
    };
  }
}