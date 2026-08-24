import { unstable_cache } from "next/cache";
import { getBuildings } from "./queries";

/**
 * Cached reads for pages.
 *
 * The footer names every building, so the list is needed by all 46 pages. Read
 * uncached, that is one round trip per page to a database in Sydney, and a
 * build that times out before it finishes. Cached, it is one.
 *
 * Kept apart from queries.ts because the terminal scripts import that file and
 * have no Next.js cache to talk to.
 *
 * The tag is invalidated whenever a building is saved or deleted, so the site
 * still updates the moment you press save.
 */
export const BUILDINGS_TAG = "buildings";

export const getCachedBuildings = unstable_cache(getBuildings, ["buildings"], {
  tags: [BUILDINGS_TAG],
  revalidate: 3600,
});
