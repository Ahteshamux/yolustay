/**
 * Empties Cloudflare's cached copy of yolustay.com.
 *
 * Admin saves do this by themselves (src/lib/cdnPurge.ts). Scripts in this
 * folder write to the database directly, so run this after one of them,
 * once the site's own cache has refreshed (see the note in each script).
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/purge-cdn.ts
 *
 * Needs CLOUDFLARE_ZONE_ID and CLOUDFLARE_API_TOKEN in .env.local.
 */
async function main() {
  const zone = process.env.CLOUDFLARE_ZONE_ID;
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!zone || !token) {
    console.error("Set CLOUDFLARE_ZONE_ID and CLOUDFLARE_API_TOKEN in .env.local first.");
    process.exit(1);
  }
  const res = await fetch(`https://api.cloudflare.com/client/v4/zones/${zone}/purge_cache`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ purge_everything: true }),
  });
  console.log(res.ok ? "Cloudflare cache emptied." : `Purge failed: ${res.status} ${await res.text()}`);
  process.exit(res.ok ? 0 : 1);
}

main();
