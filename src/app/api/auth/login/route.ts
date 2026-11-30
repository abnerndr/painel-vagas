import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSessionToken, sessionCookieOptions } from "@/lib/auth/session";
import { verifyAppPassword } from "@/lib/auth/password";

const bodySchema = z.object({
  password: z.string().min(1),
});

export async function POST(request: NextRequest) {
  let password: string;
  try {
    const json = await request.json();
    password = bodySchema.parse(json).password;
  } catch {
    return NextResponse.json({ error: "Corpo inválido" }, { status: 400 });
  }

  try {
    if (!verifyAppPassword(password)) {
      return NextResponse.json({ error: "Senha incorreta" }, { status: 401 });
    }
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro de configuração";
    return NextResponse.json({ error: message }, { status: 500 });
  }

  const token = await createSessionToken();
  const response = NextResponse.json({ ok: true });
  response.cookies.set(sessionCookieOptions(token));
  return response;
}