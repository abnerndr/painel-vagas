import { NextRequest, NextResponse } from "next/server";
import { assertApiToken } from "@/lib/api-auth";
import { db } from "@/db";
import { loginAttempts } from "@/db/schema";

export const runtime = "nodejs";

/** Remove bloqueios de login (rate limit). Idempotente. */
export async function POST(request: NextRequest) {
  const denied = assertApiToken(request);
  if (denied) return denied;

  try {
    await db.delete(loginAttempts);
    return NextResponse.json({ ok: true, cleared: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erro ao limpar";
    if (message.includes("does not exist") || message.includes("login_attempts")) {
      return NextResponse.json({
        ok: true,
        cleared: false,
        hint: "Tabela login_attempts ausente; rode as migrations.",
      });
    }
    return NextResponse.json({ error: message }, { status: 500 });
  }
}