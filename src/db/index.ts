import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzlePostgres } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export function resolveDatabaseUrl(): string | undefined {
  const url = process.env.DATABASE_URL?.trim() || process.env.POSTGRES_URL?.trim();
  return url || undefined;
}

function getDatabaseUrl(): string {
  const url = resolveDatabaseUrl();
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

type AppDb = ReturnType<typeof createDb>;

function createDb() {
  const url = getDatabaseUrl();

  if (isLocalPostgres(url)) {
    const client = postgres(url, { max: 1 });
    return drizzlePostgres(client, { schema });
  }

  const sql = neon(url);
  return drizzleNeon(sql, { schema });
}

let cachedDb: AppDb | null = null;

function getDb(): AppDb {
  if (!cachedDb) {
    cachedDb = createDb();
  }
  return cachedDb;
}

export const db = new Proxy({} as AppDb, {
  get(_target, prop, receiver) {
    const instance = getDb();
    const value = Reflect.get(instance, prop, receiver);
    if (typeof value === "function") {
      return value.bind(instance);
    }
    return value;
  },
});