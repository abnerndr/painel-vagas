import { jwtVerify } from "jose";

export const SESSION_COOKIE = "painel_vagas_session";

function getSessionSecret(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    return new TextEncoder().encode("dev-insecure-secret");
  }
  return new TextEncoder().encode(secret);
}

export async function verifySessionToken(token: string): Promise<boolean> {
  try {
    await jwtVerify(token, getSessionSecret());
    return true;
  } catch {
    return false;
  }
}