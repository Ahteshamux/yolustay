import { unstable_cache } from "next/cache";
import {
  getBuildings,
  getPageSeo,
  getPublishedApartments,
  getPublishedCars,
  getPublishedPosts,
  getSecurityPhotos,
} from "./queries";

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

export const CARS_TAG = "cars";

export const getCachedCars = unstable_cache(getPublishedCars, ["cars"], {
  tags: [CARS_TAG],
  revalidate: 3600,
});

export const SECURITY_TAG = "security-photos";

export const getCachedSecurityPhotos = unstable_cache(getSecurityPhotos, ["security-photos"], {
  tags: [SECURITY_TAG],
  revalidate: 3600,
});

/**
 * SEO overrides for the fixed pages.
 *
 * Every public page reads this to build its <head>, so it is one query for the
 * whole site rather than one per page, and it is invalidated the moment a page
 * is saved from the admin.
 */
export const PAGE_SEO_TAG = "page-seo";

export const getCachedPageSeo = unstable_cache(getPageSeo, ["page-seo"], {
  tags: [PAGE_SEO_TAG],
  revalidate: 3600,
});

/* ── Apartments and posts ─────────────────────────────────────────── */

/**
 * The published apartments, cached.
 *
 * This is the read behind nearly every page on the site — the home grid, the
 * listing, each building's units, each apartment page and its "similar" row,
 * and the sitemap. Uncached, that is one query per visitor against a database
 * in Sydney, and measured from here the same twenty-five rows came back
 * anywhere between 1.2 and 13.4 seconds. Past the client's fifteen-second
 * statement timeout the query fails outright, the page errors, and the retry
 * is why /apartments was taking a minute or more to answer at all.
 *
 * Cached it is one query an hour, or one per save. The buildings list has
 * worked this way since it was written, and it answers in 250ms.
 *
 * The cure is a database nearer the site than Sydney. This is the dressing.
 */
export const APARTMENTS_TAG = "apartments";

export const getCachedApartments = unstable_cache(getPublishedApartments, ["apartments"], {
  tags: [APARTMENTS_TAG],
  revalidate: 3600,
});

export const POSTS_TAG = "posts";

export const getCachedPosts = unstable_cache(getPublishedPosts, ["posts"], {
  tags: [POSTS_TAG],
  revalidate: 3600,
});

/*
 * Everything below narrows one of the cached lists in memory rather than
 * asking the database again. The filters are the same ones the equivalent
 * queries in queries.ts apply — published only, in the same order — so the
 * answers are identical, at the cost of no round trip instead of one.
 *
 * The admin keeps using the uncached reads in queries.ts: it has to see
 * unpublished rows, and it has to see them the instant they are saved.
 */

/** Published apartments in one building. */
export async function getCachedApartmentsByBuilding(buildingSlug: string) {
  const all = await getCachedApartments();
  return all.filter((a) => a.buildingSlug === buildingSlug);
}

/**
 * Buildings with at least one published apartment.
 *
 * A building page with nothing to book reads as a broken page to a visitor
 * and as a soft 404 to a crawler, so an empty building drops out of the
 * listings, the footer and the sitemap, and its page is noindexed. It comes
 * back on its own the moment a unit is published in it.
 */
export async function getCachedBuildingsWithInventory() {
  const [buildings, apartments] = await Promise.all([getCachedBuildings(), getCachedApartments()]);
  return buildings.filter((b) => apartments.some((a) => a.buildingSlug === b.slug));
}

/** The ones flagged for the home page. */
export async function getCachedFeaturedApartments() {
  const all = await getCachedApartments();
  return all.filter((a) => a.featured);
}

/** One published apartment, or undefined. */
export async function getCachedApartmentBySlug(slug: string) {
  const all = await getCachedApartments();
  return all.find((a) => a.slug === slug);
}

/** One building, or undefined. */
export async function getCachedBuildingBySlug(slug: string) {
  const all = await getCachedBuildings();
  return all.find((b) => b.slug === slug);
}

/** One published post, or undefined. */
export async function getCachedPostBySlug(slug: string) {
  const all = await getCachedPosts();
  return all.find((p) => p.slug === slug);
}
