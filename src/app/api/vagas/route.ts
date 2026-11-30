import { eq, or } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { assertApiToken } from "@/lib/api-auth";
import { db } from "@/db";
import { vagas } from "@/db/schema";
import { makeDedupeKey } from "@/lib/dedupe";
import { vagasPostSchema } from "@/lib/validations";

export async function POST(request: NextRequest) {
  const denied = assertApiToken(request);
  if (denied) return denied;

  let payload: ReturnType<typeof vagasPostSchema.parse>;
  try {
    const json = await request.json();
    payload = vagasPostSchema.parse(json);
  } catch (err) {
    return NextResponse.json(
      {
        error: "Payload inválido",
        details: err instanceof Error ? err.message : undefined,
      },
      { status: 400 },
    );
  }

  let created = 0;
  let skipped = 0;

  for (const item of payload.vagas) {
    const dedupeKey = makeDedupeKey(item.empresa, item.cargo, item.link);

    const existing = await db.query.vagas.findFirst({
      where: or(eq(vagas.dedupeKey, dedupeKey), eq(vagas.link, item.link)),
    });

    if (existing) {
      await db
        .update(vagas)
        .set({
          empresa: item.empresa,
          cargo: item.cargo,
          senioridade: item.senioridade,
          regime: item.regime,
          salario: item.salario,
          tecnologias: item.tecnologias,
          score: item.score,
          dataPublicacao: item.dataPublicacao ?? null,
          fonte: item.fonte,
          observacoes: item.observacoes,
          remotoSoEtiqueta: item.remotoSoEtiqueta,
          descartadaPeloAssistente: item.descartadaPeloAssistente,
          motivoDescarte: item.motivoDescarte ?? null,
          loteData: item.loteData ?? null,
          updatedAt: new Date(),
        })
        .where(eq(vagas.id, existing.id));
      skipped += 1;
      continue;
    }

    await db.insert(vagas).values({
      dedupeKey,
      link: item.link,
      empresa: item.empresa,
      cargo: item.cargo,
      senioridade: item.senioridade,
      regime: item.regime,
      salario: item.salario,
      tecnologias: item.tecnologias,
      score: item.score,
      dataPublicacao: item.dataPublicacao ?? null,
      fonte: item.fonte,
      observacoes: item.observacoes,
      remotoSoEtiqueta: item.remotoSoEtiqueta,
      descartadaPeloAssistente: item.descartadaPeloAssistente,
      motivoDescarte: item.motivoDescarte ?? null,
      loteData: item.loteData ?? null,
    });
    created += 1;
  }

  return NextResponse.json({ created, skipped });
}