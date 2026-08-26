import type { MetadataRoute } from "next";
import { getPublishedApartments, getPublishedPosts } from "@/db/queries";
import { site } from "@/data/site";
import { getCachedBuildings } from "@/db/cached";

export const revalidate = 60;

/**
 * Dates are emitted as plain YYYY-MM-DD.
 *
 * Passing a Date produces a full timestamp down to the millisecond
 * ("2026-08-24T16:10:00.195Z"). Search engines only care which day a page
 * changed, and the fussier parsers reject the fractional seconds outright.
 */
function day(date: Date) {
  return date.toISOString().slice(0, 10);
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [apartments, posts, buildings] = await Promise.all([
    getPublishedApartments(),
    getPublishedPosts(),
    getCachedBuildings(),
  ]);

  // The home page is "/" rather than the bare domain: a <loc> naming a host
  // with no path at all is the one entry parsers reliably complain about.
  const staticRoutes = [
    "/",
    "/apartments",
    "/buildings",
    "/rent-a-car",
    "/security",
    "/blog",
    "/contact",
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
