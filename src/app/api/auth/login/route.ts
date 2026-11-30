import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  checkLoginRateLimit,
  clearLoginAttempts,
  getClientIp,
  recordLoginFailure,
} from "@/lib/auth/login-rate-limit";
import { createSessionToken, sessionCookieOptions } from "@/lib/auth/session";
import { verifyAppPassword } from "@/lib/auth/password";

const bodySchema = z.object({
  password: z.string().min(1),
});

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rate = await checkLoginRateLimit(ip);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: "Muitas tentativas. Tente novamente em alguns minutos.",
        retryAfterSeconds: rate.retryAfterSeconds,
      },
      {
        status: 429,
        headers: rate.retryAfterSeconds
          ? { "Retry-After": String(rate.retryAfterSeconds) }
          : undefined,
      },
    );
  }

  let password: string;
  try {
    const json = await request.json();
    password = bodySchema.parse(json).password;
  } catch {
    return NextResponse.json({ error: "Corpo inválido" }, { status: 400 });
  }

  try {
    if (!verifyAppPassword(password)) {
      await recordLoginFailure(ip);
      return NextResponse.json({ error: "Senha incorreta" }, { status: 401 });
    }
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro de configuração";
    return NextResponse.json({ error: message }, { status: 500 });
  }

  await clearLoginAttempts(ip);

  const token = await createSessionToken();
  const response = NextResponse.json({ ok: true });
  response.cookies.set(sessionCookieOptions(token));
  return response;
}