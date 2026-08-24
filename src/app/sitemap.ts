import type { MetadataRoute } from "next";
import { getPublishedApartments, getPublishedPosts} from "@/db/queries";
import { site } from "@/data/site";
import { getCachedBuildings } from "@/db/cached";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [apartments, posts, buildings] = await Promise.all([
    getPublishedApartments(),
    getPublishedPosts(),
    getCachedBuildings(),
  ]);

  const staticRoutes = [
    "",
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
      priority: route === "" ? 1 : 0.8,
    })),
    ...buildings.map((b) => ({
      url: `${site.url}/buildings/${b.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...apartments.map((a) => ({
      url: `${site.url}/apartments/${a.slug}`,
      lastModified: a.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    ...posts.map((p) => ({
      url: `${site.url}/blog/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
