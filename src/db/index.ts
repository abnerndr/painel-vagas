import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzlePostgres } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL não está definida");
  }
  return url;
}

function isLocalPostgres(url: string) {
  try {
    const parsed = new URL(url.replace(/^postgresql:/, "http:"));
    return parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
  } catch {
    return false;
  }
}

function createDb() {
  const url = getDatabaseUrl();

  if (isLocalPostgres(url)) {
    const client = postgres(url, { max: 1 });
    return drizzlePostgres(client, { schema });
  }

  const sql = neon(url);
  return drizzleNeon(sql, { schema });
}

export const db = createDb();