import { eq } from "drizzle-orm";
import { db } from "@/db";
import { loginAttempts } from "@/db/schema";

export const MAX_LOGIN_FAILURES = 5;
export const LOCKOUT_MS = 15 * 60 * 1000;

export type LoginRateLimitState = {
  allowed: boolean;
  retryAfterSeconds?: number;
};

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  const realIp = headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "unknown";
}

export async function checkLoginRateLimit(
  ip: string,
): Promise<LoginRateLimitState> {
  let row;
  try {
    row = await db.query.loginAttempts.findFirst({
      where: eq(loginAttempts.ip, ip),
    });
  } catch {
    return { allowed: false, retryAfterSeconds: 60 };
  }

  if (!row?.lockedUntil) {
    return { allowed: true };
  }

  const now = Date.now();
  if (row.lockedUntil.getTime() > now) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((row.lockedUntil.getTime() - now) / 1000),
    };
  }

  return { allowed: true };
}

export async function recordLoginFailure(ip: string): Promise<void> {
  const now = new Date();
  const existing = await db.query.loginAttempts.findFirst({
    where: eq(loginAttempts.ip, ip),
  });

  const failures = (existing?.failures ?? 0) + 1;
  const lockedUntil =
    failures >= MAX_LOGIN_FAILURES
      ? new Date(now.getTime() + LOCKOUT_MS)
      : null;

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
}

export async function clearLoginAttempts(ip: string): Promise<void> {
  await db.delete(loginAttempts).where(eq(loginAttempts.ip, ip));
}