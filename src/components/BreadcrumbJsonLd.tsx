import { jsonLd } from "@/lib/jsonLd";
import { site } from "@/data/site";

/**
 * BreadcrumbList for a page one level below home. Listing, building and blog
 * pages build their own deeper trails; this covers the simple pages that had
 * none, so every page except the homepage now states where it sits.
 */
export default function BreadcrumbJsonLd({ name, path }: { name: string; path: string }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: jsonLd({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: site.url },
            { "@type": "ListItem", position: 2, name, item: `${site.url}${path}` },
          ],
        }),
      }}
    />
  );
}
