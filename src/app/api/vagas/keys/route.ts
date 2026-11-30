import { NextRequest, NextResponse } from "next/server";
import { assertApiToken } from "@/lib/api-auth";
import { db } from "@/db";
import { vagas } from "@/db/schema";

export async function GET(request: NextRequest) {
  const denied = assertApiToken(request);
  if (denied) return denied;

  const rows = await db.select({ dedupeKey: vagas.dedupeKey }).from(vagas);
  return NextResponse.json({ keys: rows.map((r) => r.dedupeKey) });
}