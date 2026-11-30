import { eq } from "drizzle-orm";
import { db } from "@/db";
import { loginAttempts } from "@/db/schema";

export const MAX_LOGIN_FAILURES = 5;
export const LOCKOUT_MS = 15 * 60 * 1000;

export type LoginRateLimitState = {
  allowed: boolean;
  retryAfterSeconds?: number;
};

/** IP do cliente em Vercel/proxy (evita agrupar tudo em "unknown"). */
export function getClientIp(headers: Headers): string | null {
  const vercelForwarded = headers.get("x-vercel-forwarded-for");
  if (vercelForwarded) {
    const ip = vercelForwarded.split(",")[0]?.trim();
    if (ip) return ip;
  }

  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const ip = forwarded.split(",")[0]?.trim();
    if (ip) return ip;
  }

  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const cfIp = headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;

  return null;
}

async function findAttemptRow(ip: string) {
  const rows = await db
    .select()
    .from(loginAttempts)
    .where(eq(loginAttempts.ip, ip))
    .limit(1);
  return rows[0] ?? null;
}

export async function checkLoginRateLimit(
  ip: string | null,
): Promise<LoginRateLimitState> {
  if (!ip) {
    return { allowed: true };
  }

  let row;
  try {
    row = await findAttemptRow(ip);
  } catch {
    // Falha no Postgres não deve bloquear login com mensagem de rate limit.
    return { allowed: true };
  }

  if (!row) {
    return { allowed: true };
  }

  const now = Date.now();
  if (row.lockedUntil && row.lockedUntil.getTime() > now) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((row.lockedUntil.getTime() - now) / 1000),
    };
  }

  if (row.lockedUntil && row.lockedUntil.getTime() <= now) {
    try {
      await db
        .update(loginAttempts)
        .set({ failures: 0, lockedUntil: null, updatedAt: new Date() })
        .where(eq(loginAttempts.ip, ip));
    } catch {
      // lock expirou: permite login mesmo se a limpeza falhar
    }
  }

  return { allowed: true };
}

export async function recordLoginFailure(ip: string | null): Promise<void> {
  if (!ip) return;

  const now = new Date();
  let existing;
  try {
    existing = await findAttemptRow(ip);
  } catch {
    return;
  }

  const failures = (existing?.failures ?? 0) + 1;
  const lockedUntil =
    failures >= MAX_LOGIN_FAILURES
      ? new Date(now.getTime() + LOCKOUT_MS)
      : null;

  try {
    if (existing) {
      await db
        .update(loginAttempts)
        .set({
          failures,
          lockedUntil,
          updatedAt: now,
        })
        .where(eq(loginAttempts.ip, ip));
      return;
    }

    await db.insert(loginAttempts).values({
      ip,
      failures,
      lockedUntil,
      updatedAt: now,
    });
  } catch {
    // ignora: rate limit é best-effort
  }
}

export async function clearLoginAttempts(ip: string | null): Promise<void> {
  if (!ip) return;
  try {
    await db.delete(loginAttempts).where(eq(loginAttempts.ip, ip));
  } catch {
    // ignora
  }
}