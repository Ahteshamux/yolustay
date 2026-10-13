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

  // At run time a single connection would mean one stalled query blocks every
  // request behind it, so the server keeps a few.
  //
  // The build is the opposite case. Next runs one worker per core and each
  // gets its own pool, so three apiece was over twenty connections against
  // Supabase's transaction pooler. Past its limit the pooler does not refuse
  // the connection, it accepts and then holds the query waiting for a free
  // server slot — which no client timeout covers, so pages sat there until
  // Next gave up at sixty seconds and retried them. Reads are cached per
  // worker and each page needs a handful, so one connection each is plenty
  // and keeps the total comfortably inside the limit.
  const isBuild = process.env.NEXT_PHASE === "phase-production-build";
  const max = Number(process.env.PG_MAX) || (isBuild ? 1 : 5);

  return postgres(url, {
    max,
    /*
     * Set DB_LOG=1 to print every statement with its timing.
     *
     * Worth having permanently: the reads are cached, and the only way to tell
     * whether a cache is actually being hit is to count what reaches the
     * database. Off unless asked for, so it costs nothing in production.
     */
    debug: process.env.DB_LOG
      ? (_conn, query) => console.log("[sql]", query.replace(/\s+/g, " ").slice(0, 80))
      : undefined,
    // Not needed on the session pooler (5432) this site uses, but harmless,
    // and it keeps a URL accidentally pointed at 6543 from erroring outright.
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
