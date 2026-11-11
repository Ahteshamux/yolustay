import type { Metadata } from "next";
import { getCachedPageSeo } from "@/db/cached";
import { getSitePageByPath } from "@/data/pages";
import { site } from "@/data/site";

/**
 * Builds the metadata for one of the fixed pages, applying whatever the admin
 * has overridden at /admin/pages on top of the copy in src/data/pages.ts.
 *
 * Kept apart from src/lib/seo.ts because that module is imported by the SEO
 * card, which is a client component — it must stay free of anything that
 * touches the database.
 *
 * The read goes through the Next cache and is shared by every page in a
 * render, so the whole site's <head> costs one query, invalidated the moment
 * a page is saved.
 */
export async function pageMetadata(
  path: string,
  extra?: Omit<Metadata, "title" | "description" | "alternates">,
): Promise<Metadata> {
  const page = getSitePageByPath(path);
  if (!page) return {};

  const overrides = await getCachedPageSeo();
  const row = overrides[path];

  const title = row?.seoTitle?.trim() || page.title;
  const description = row?.seoDescription?.trim() || page.description;

  // A title written in the admin is always absolute. So is a default that
  // already ends in the brand name. Everything else keeps the layout's
  // "· Yolu Stay" template, which is what these pages have always done.
  const isAbsolute = Boolean(row?.seoTitle?.trim()) || page.absoluteTitle;

  return {
    title: isAbsolute ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    ...extra,
    // Open Graph inherits the same words unless the page says otherwise, so
    // a description edited in the admin does not leave a stale one behind
    // on WhatsApp and Facebook previews.
    //
    // The image has to be repeated here: Next replaces a parent's openGraph
    // object rather than merging into it, so returning one at all drops the
    // root layout's default card, and every share of these pages went out
    // blank.
    openGraph: { ...ogBase(path), title, description, images: DEFAULT_OG_IMAGES, ...extra?.openGraph },
  };
}

/**
 * The Open Graph fields every page needs. Next replaces the layout's openGraph
 * object instead of merging into it, so any page that sets its own card has to
 * repeat these or its link preview loses its type, address and site name.
 * og:url is the page's canonical address.
 */
export function ogBase(path: string) {
  return {
    type: "website" as const,
    url: path,
    siteName: site.name,
    locale: "en_PK",
  };
}

/** The site-wide share card, for any page that has no image of its own. */
export const DEFAULT_OG_IMAGES = [
  { url: "/og-image.jpg", width: 1200, height: 630, alt: `${site.name} | serviced apartments in Lahore` },
];
