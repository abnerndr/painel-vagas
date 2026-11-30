import { NextRequest } from "next/server";
import { timingSafeEqualString } from "@/lib/secure-compare";

export function assertApiToken(request: NextRequest): Response | null {
  const token = process.env.API_TOKEN;
  if (!token) {
    return new Response(
      JSON.stringify({ error: "API_TOKEN não configurado no servidor" }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }

  const auth = request.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) {
    return new Response(JSON.stringify({ error: "Não autorizado" }), {
      status: 401,
      headers: { "Content-Type": "application/json" } },
    );
  }

  const provided = auth.slice("Bearer ".length).trim();
  if (!timingSafeEqualString(provided, token)) {
    return new Response(JSON.stringify({ error: "Token inválido" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  return null;
}