import type { MetadataRoute } from "next";
import { apartments } from "@/data/apartments";
import { buildings } from "@/data/buildings";
import { publishedPosts } from "@/data/blog";
import { site } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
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
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    ...publishedPosts.map((p) => ({
      url: `${site.url}/blog/${p.slug}`,
      lastModified: p.date,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
