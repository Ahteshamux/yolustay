import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

/**
 * One shared connection. In development Next.js reloads modules on every edit,
 * which would open a new pool each time, so the client is cached on globalThis.
 */
const globalForDb = globalThis as unknown as {
  __yoluSql?: ReturnType<typeof postgres>;
};

function createClient() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Copy .env.example to .env.local and add your " +
        "Postgres connection string — see README, 'Admin panel setup'.",
    );
  }
  // Serverless platforms open many short-lived connections; keep the pool small.
  // PG_IDLE_TIMEOUT (seconds) releases idle connections, which matters when
  // several build workers share a connection-limited database.
  const idleTimeout = Number(process.env.PG_IDLE_TIMEOUT) || undefined;
  return postgres(url, { max: 1, prepare: false, idle_timeout: idleTimeout });
}

let instance: ReturnType<typeof drizzle<typeof schema>> | undefined;

function getDb() {
  if (!instance) {
    const sql = globalForDb.__yoluSql ?? createClient();
    if (process.env.NODE_ENV !== "production") globalForDb.__yoluSql = sql;
    instance = drizzle(sql, { schema });
  }
  return instance;
}

/**
 * Connects on first use rather than on import, so a page that never touches
 * the database doesn't require DATABASE_URL to be set, and scripts can load
 * their env files before the first query runs.
 */
export const db = new Proxy({} as ReturnType<typeof drizzle<typeof schema>>, {
  get(_target, prop, receiver) {
    return Reflect.get(getDb(), prop, receiver);
  },
});

export { schema };
