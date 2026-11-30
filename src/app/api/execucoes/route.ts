import { NextRequest, NextResponse } from "next/server";
import { assertApiToken } from "@/lib/api-auth";
import { db } from "@/db";
import { execucoes } from "@/db/schema";
import { execucaoPostSchema } from "@/lib/validations";

export async function POST(request: NextRequest) {
  const denied = assertApiToken(request);
  if (denied) return denied;

  let payload: ReturnType<typeof execucaoPostSchema.parse>;
  try {
    const json = await request.json();
    payload = execucaoPostSchema.parse(json);
  } catch (err) {
    return NextResponse.json(
      {
        error: "Payload inválido",
        details: err instanceof Error ? err.message : undefined,
      },
      { status: 400 },
    );
  }

  const [row] = await db
    .insert(execucoes)
    .values({
      data: payload.data,
      encontradas: payload.encontradas,
      descartadas: payload.descartadas,
      motivosDescarte: payload.motivosDescarte,
      resumo: payload.resumo,
      fontesFalharam: payload.fontesFalharam,
    })
    .returning();

  return NextResponse.json({ id: row.id });
}