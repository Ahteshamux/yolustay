/**
 * Turns on Row-Level Security for every table in the `public` schema.
 *
 *   npm run db:rls            → shows which tables are exposed, changes nothing
 *   npm run db:rls -- --apply → enables RLS on them, and on future tables too
 *
 * Why no policies: Supabase publishes every `public` table through its REST
 * and GraphQL APIs, reachable by anyone holding the project URL and the anon
 * key. This site never uses those APIs. Every query runs on the server through
 * DATABASE_URL as the `postgres` role, which owns the tables and so is not
 * subject to RLS; photo uploads use the service-role key, which bypasses it.
 * RLS with no policies therefore closes the public APIs completely and leaves
 * the site exactly as it was. If a browser-side Supabase client is ever added,
 * the tables it touches will need explicit policies.
 *
 * With --apply it also installs an event trigger that enables RLS on any table
 * created in `public` later, so a new Drizzle migration can't reopen the hole.
 * Safe to run more than once.
 */
import postgres from "postgres";

const apply = process.argv.includes("--apply");

async function exposedTables(sql: postgres.Sql) {
  const rows = await sql<{ tablename: string }[]>`
    select tablename from pg_tables
    where schemaname = 'public' and rowsecurity = false
    order by tablename`;
  return rows.map((r) => r.tablename);
}

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set — add it to .env.local.");

  const sql = postgres(url, { max: 1, prepare: false, onnotice: () => {} });
  try {
    const before = await exposedTables(sql);
    if (before.length === 0) {
      console.log("Every table in public already has RLS enabled.");
    } else {
      console.log(`Tables without RLS (${before.length}):`);
      for (const t of before) console.log(`  - ${t}`);
    }

    if (!apply) {
      console.log("\nDry run. Re-run with --apply to enable RLS on them.");
      return;
    }

    // All or nothing: a half-protected database is harder to reason about.
    await sql.begin(async (tx) => {
      for (const t of before) {
        const name = `"${t.replace(/"/g, '""')}"`;
        await tx.unsafe(`alter table public.${name} enable row level security`);
      }
    });
    if (before.length) console.log(`\nEnabled RLS on ${before.length} table(s).`);

    // Supabase's recommended guard: any table later created in public gets
    // RLS straight away. Kept separate so a refusal here can't undo the above.
    try {
      await sql.unsafe(`
        create or replace function public.rls_auto_enable()
        returns event_trigger
        language plpgsql
        security definer
        set search_path = pg_catalog
        as $$
        declare cmd record;
        begin
          for cmd in
            select * from pg_event_trigger_ddl_commands()
            where command_tag in ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
              and object_type in ('table', 'partitioned table')
              and schema_name = 'public'
          loop
            execute format('alter table if exists %s enable row level security', cmd.object_identity);
          end loop;
        end;
        $$;
        revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
        drop event trigger if exists ensure_rls;
        create event trigger ensure_rls on ddl_command_end
          when tag in ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
          execute function public.rls_auto_enable();
      `);
      console.log("Installed the ensure_rls trigger: new public tables get RLS automatically.");
    } catch (error) {
      console.warn(
        "Could not install the ensure_rls trigger (RLS on existing tables is still on):",
        error instanceof Error ? error.message : error,
      );
    }

    const after = await exposedTables(sql);
    console.log(
      after.length === 0
        ? "Done. No public table is left without RLS."
        : `Still without RLS: ${after.join(", ")}`,
    );
  } finally {
    await sql.end();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
