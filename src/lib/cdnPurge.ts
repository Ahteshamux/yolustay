import "server-only";
import { after } from "next/server";

/**
 * Empties Cloudflare's copy of the site after an admin save.
 *
 * Cloudflare keeps public pages for ten minutes (the "Cache public pages"
 * rule), so without this an edit made in the admin could take that long to
 * reach a visitor. The site's own cache is already refreshed by
 * revalidatePath/updateTag; this does the same one layer further out.
 *
 * Purges twice: once straight away, and again about a minute and a half
 * later. Hostinger's CDN still sits between Cloudflare and the app and may
 * hand Cloudflare one last stale copy in that first minute; the second purge
 * clears it.
 *
 * Does nothing unless CLOUDFLARE_ZONE_ID and CLOUDFLARE_API_TOKEN are set in
 * the hosting environment, and never throws: a failed purge must not fail the
 * save that triggered it. Runs after the response, so the admin is not kept
 * waiting.
 */
export function purgeCdn() {
  const zone = process.env.CLOUDFLARE_ZONE_ID;
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!zone || !token) return;

  const purge = async () => {
    try {
      const res = await fetch(`https://api.cloudflare.com/client/v4/zones/${zone}/purge_cache`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ purge_everything: true }),
      });
      if (!res.ok) console.error("Cloudflare purge failed", res.status, await res.text());
    } catch (error) {
      console.error("Cloudflare purge failed", error);
    }
  };

  after(async () => {
    await purge();
    await new Promise((resolve) => setTimeout(resolve, 90_000));
    await purge();
  });
}
