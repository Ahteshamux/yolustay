import { landingPageList } from "@/data/landingPages";
import type { MetadataRoute } from "next";
import { site } from "@/data/site";
import { getCachedApartments, getCachedBuildingsWithInventory, getCachedPosts } from "@/db/cached";

export const revalidate = 60;

/**
 * Dates are emitted as plain YYYY-MM-DD.
 *
 * Passing a Date produces a full timestamp down to the millisecond
 * ("2026-08-24T16:10:00.195Z"). Search engines only care which day a page
 * changed, and the fussier parsers reject the fractional seconds outright.
 *
 * A string is accepted as well as a Date because the buildings are read
 * through the Next cache, which stores its entries as JSON: on a miss the
 * rows arrive with real Dates, on a hit the same field comes back a string.
 * Taking only the Date threw on every cache hit and returned no sitemap at
 * all — the one page whose whole job is to be read by a machine.
 */
function day(date: Date | string) {
  return new Date(date).toISOString().slice(0, 10);
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [apartments, posts, buildings] = await Promise.all([
    getCachedApartments(),
    getCachedPosts(),
    // Empty buildings are noindexed, so they stay out of here too.
    getCachedBuildingsWithInventory(),
  ]);

  // The home page is "/" rather than the bare domain: a <loc> naming a host
  // with no path at all is the one entry parsers reliably complain about.
  const staticRoutes = [
    "/",
    "/apartments",
    "/daily-rental-apartments-lahore",
    ...landingPageList.map((p) => p.path),
    "/apartments-in-dha-lahore",
    "/apartments-in-gulberg-lahore",
    "/apartments-in-johar-town-lahore",
    "/studio-apartments-lahore",
    "/1-bedroom-apartments-lahore",
    "/2-bedroom-apartments-lahore",
    "/buildings",
    "/how-booking-works",
    "/faq",
    "/blog",
    "/contact",
    "/about",
    "/privacy-policy",
  ];

  return [
    ...staticRoutes.map((route) => ({
      url: `${site.url}${route}`,
      changeFrequency: "weekly" as const,
      priority: route === "/" ? 1 : 0.8,
    })),
    ...buildings.map((b) => ({
      url: `${site.url}/buildings/${b.slug}`,
      lastModified: day(b.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...apartments.map((a) => ({
      url: `${site.url}/apartments/${a.slug}`,
      lastModified: day(a.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    ...posts.map((p) => ({
      url: `${site.url}/blog/${p.slug}`,
      lastModified: day(p.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
