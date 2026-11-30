import { NextRequest, NextResponse } from "next/server";
import { assertApiToken } from "@/lib/api-auth";
import { runSeedImport, defaultSeedDir } from "@/lib/import/run-seed";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const denied = assertApiToken(request);
  if (denied) return denied;

  try {
    const result = await runSeedImport(defaultSeedDir());
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Falha no import",
      },
      { status: 500 },
    );
  }
}