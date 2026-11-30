import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth/session-edge";

const MACHINE_API = new Set([
  "/api/config",
  "/api/vagas",
  "/api/vagas/keys",
  "/api/execucoes",
  "/api/admin/import-seed",
]);

const PUBLIC = new Set([
  "/login",
  "/api/auth/login",
  "/api/auth/logout",
]);

const BLOCKED_PREFIXES = [
  "/seed-data",
  "/private",
  "/migrations",
  "/drizzle",
  "/.env",
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (BLOCKED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return new NextResponse(null, { status: 404 });
  }

  if (MACHINE_API.has(pathname) || PUBLIC.has(pathname)) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const valid = token ? await verifySessionToken(token) : false;

  if (!valid) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};