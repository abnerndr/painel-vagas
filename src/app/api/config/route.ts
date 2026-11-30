import { NextRequest, NextResponse } from "next/server";
import { assertApiToken } from "@/lib/api-auth";
import { configToApiJson, ensureSearchConfig } from "@/lib/config";

export async function GET(request: NextRequest) {
  const denied = assertApiToken(request);
  if (denied) return denied;

  const config = await ensureSearchConfig();
  return NextResponse.json(configToApiJson(config));
}