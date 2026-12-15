import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

declare global {
  var __dresspointPgClient: postgres.Sql | undefined;
}

function getConnectionString(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not configured");
  }
  return url;
}

function getPgClient(): postgres.Sql {
  if (!globalThis.__dresspointPgClient) {
    globalThis.__dresspointPgClient = postgres(getConnectionString(), {
      prepare: false,
      max: 10,
      idle_timeout: 20,
      connect_timeout: 15,
    });
  }
  return globalThis.__dresspointPgClient;
}

export function getDb() {
  return drizzle(getPgClient(), { schema });
}

export function getSqlClient() {
  return getPgClient();
}

export * from "./schema";
