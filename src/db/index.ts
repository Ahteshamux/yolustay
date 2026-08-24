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

/** Seconds. Env overrides exist so a constrained host can dial these down. */
function seconds(name: string, fallback: number) {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

function createClient() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Copy .env.example to .env.local and add your " +
        "Postgres connection string — see README, 'Admin panel setup'.",
    );
  }

  // With one connection, a single stalled query blocks every request behind
  // it, with no way out but a restart — and during a build, where several
  // workers each render pages making a handful of queries, they simply queue
  // until the page times out. A few each, still well inside the database's
  // limit with every worker running.
  const isBuild = process.env.NEXT_PHASE === "phase-production-build";
  const max = Number(process.env.PG_MAX) || (isBuild ? 3 : 5);

  return postgres(url, {
    max,
    // Required by Supabase's transaction pooler (port 6543).
    prepare: false,
    // Without these a connection that dies quietly — pooler timeout, NAT drop,
    // flaky link — is never noticed, and every later query waits on it forever.
    connect_timeout: seconds("PG_CONNECT_TIMEOUT", 10),
    idle_timeout: seconds("PG_IDLE_TIMEOUT", 30),
    max_lifetime: seconds("PG_MAX_LIFETIME", 60 * 30),
    connection: {
      // Server-side backstop: a page that hangs is worse than a page that
      // fails, because nothing upstream ever gets to show an error.
      statement_timeout: seconds("PG_STATEMENT_TIMEOUT", 15) * 1000,
    },
  });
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
