/**
 * Moves every photo from Supabase Storage to Cloudflare R2 and points the
 * database at the new copies.
 *
 *   npm run photos:to-r2            → dry run: counts, changes nothing
 *   npm run photos:to-r2 -- --apply → copies the photos, then rewrites URLs
 *
 * Why: Supabase's free plan meters photo downloads ("cached egress") at
 * 5 GB a month and the site went over it. R2 never charges for downloads.
 *
 * Order matters. Every photo is copied first, under the same path, and the
 * database is only touched once all of them are safely on R2 — so a failed
 * run leaves the site exactly as it was. The rewrite is one transaction over
 * every text and JSON column in public, so a URL can't hide in a column
 * nobody remembered. Safe to re-run: photos already on R2 are skipped.
 *
 * The Supabase copies are left in place. Delete the bucket by hand once the
 * site has run on R2 for a while.
 */
import postgres from "postgres";
import { r2Exists, r2Put, r2PublicUrl } from "@/lib/r2";

const apply = process.argv.includes("--apply");

function env(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set — add it to .env.local.`);
  return value;
}

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Every photo path the database refers to, from the URLs themselves. */
async function referencedPaths(
  sql: postgres.Sql,
  hits: { table: string; column: string }[],
  oldPrefix: string,
) {
  const pattern = new RegExp(`${escapeRegExp(oldPrefix)}([^"'\\s?#<>)]+)`, "g");
  const paths = new Set<string>();
  for (const h of hits) {
    const rows = await sql.unsafe<{ v: string }[]>(
      `select ${quote(h.column)}::text as v from public.${quote(h.table)} where ${quote(h.column)}::text like '%' || $1 || '%'`,
      [oldPrefix],
    );
    for (const { v } of rows) for (const m of v.matchAll(pattern)) paths.add(decodeURIComponent(m[1]));
  }
  return [...paths].sort();
}

/**
 * Copies each photo from its public Supabase address. The bucket is public,
 * so no Supabase key is needed, and only photos the site uses are moved.
 */
async function copyPhotos(oldPrefix: string, paths: string[]) {
  let copied = 0;
  let skipped = 0;
  const failed: string[] = [];
  for (const [i, path] of paths.entries()) {
    try {
      if (await r2Exists(path)) {
        skipped++;
      } else {
        const response = await fetch(oldPrefix + path.split("/").map(encodeURIComponent).join("/"));
        if (!response.ok) throw new Error(`download failed (${response.status})`);
        const type = response.headers.get("content-type") || "application/octet-stream";
        await r2Put(path, await response.arrayBuffer(), type);
        copied++;
      }
    } catch (error) {
      failed.push(`${path}: ${error instanceof Error ? error.message : error}`);
    }
    if ((i + 1) % 25 === 0 || i + 1 === paths.length) {
      process.stdout.write(`\r  ${i + 1}/${paths.length} (copied ${copied}, already there ${skipped})`);
    }
  }
  process.stdout.write("\n");
  return { copied, skipped, failed };
}

async function urlColumns(sql: postgres.Sql) {
  return sql<{ table: string; column: string; type: string }[]>`
    select c.table_name as table, c.column_name as column, c.data_type as type
    from information_schema.columns c
    join information_schema.tables t
      on t.table_schema = c.table_schema and t.table_name = c.table_name
    where c.table_schema = 'public' and t.table_type = 'BASE TABLE'
      and c.data_type in ('text', 'character varying', 'jsonb', 'json')
    order by 1, 2`;
}

const quote = (name: string) => `"${name.replace(/"/g, '""')}"`;

async function main() {
  const supabaseUrl = env("SUPABASE_URL").replace(/\/+$/, "");
  const bucket = process.env.SUPABASE_BUCKET || "yolu";
  const oldPrefix = `${supabaseUrl}/storage/v1/object/public/${bucket}/`;
  const newPrefix = r2PublicUrl("");

  const sql = postgres(env("DATABASE_URL"), { max: 1, prepare: false, onnotice: () => {} });

  try {
    console.log(`From: ${oldPrefix}\nTo:   ${newPrefix}\n`);

    const columns = await urlColumns(sql);
    const hits: { table: string; column: string; type: string; rows: number }[] = [];
    for (const c of columns) {
      const [{ n }] = await sql.unsafe<{ n: number }[]>(
        `select count(*)::int n from public.${quote(c.table)} where ${quote(c.column)}::text like '%' || $1 || '%'`,
        [oldPrefix],
      );
      if (n) hits.push({ ...c, rows: n });
    }
    console.log("Rows pointing at Supabase:");
    for (const h of hits) console.log(`  - ${h.table}.${h.column}: ${h.rows}`);
    if (!hits.length) console.log("  none");

    const paths = await referencedPaths(sql, hits, oldPrefix);
    console.log(`Photos to copy: ${paths.length}`);

    if (!apply) {
      console.log("\nDry run. Re-run with --apply to copy the photos and rewrite the URLs.");
      return;
    }

    console.log("\nCopying photos to R2…");
    const result = await copyPhotos(oldPrefix, paths);
    console.log(`Copied ${result.copied}, already on R2 ${result.skipped}, failed ${result.failed.length}.`);
    if (result.failed.length) {
      for (const f of result.failed) console.log(`  ✗ ${f}`);
      console.log("\nThe database was NOT changed. Fix the failures above and run again.");
      process.exitCode = 1;
      return;
    }

    // jsonb/json columns are rewritten as text and cast back, which keeps
    // arrays and HTML alike intact: the prefix never contains a quote.
    await sql.begin(async (tx) => {
      for (const h of hits) {
        const col = quote(h.column);
        const cast = h.type === "jsonb" || h.type === "json" ? `::${h.type}` : "";
        await tx.unsafe(
          `update public.${quote(h.table)}
             set ${col} = replace(${col}::text, $1, $2)${cast}
           where ${col}::text like '%' || $1 || '%'`,
          [oldPrefix, newPrefix],
        );
      }
    });

    let left = 0;
    for (const h of hits) {
      const [{ n }] = await sql.unsafe<{ n: number }[]>(
        `select count(*)::int n from public.${quote(h.table)} where ${quote(h.column)}::text like '%' || $1 || '%'`,
        [oldPrefix],
      );
      left += n;
    }
    console.log(
      left === 0
        ? "Database updated: every photo URL now points at R2."
        : `Database updated, but ${left} row(s) still mention the old address.`,
    );
    console.log("Redeploy (or purge the site cache) so pages pick up the new URLs.");
  } finally {
    await sql.end();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
