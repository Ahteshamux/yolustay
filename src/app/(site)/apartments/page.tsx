import type { Metadata } from "next";
import { pageMetadata } from "@/lib/pageMetadata";
import { getCachedApartments, getCachedBuildingsWithInventory } from "@/db/cached";
import { Suspense } from "react";
import ApartmentFilters from "@/components/ApartmentFilters";
import FaqList from "@/components/FaqList";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import { site } from "@/data/site";
import { apartmentsFaqs } from "@/data/faqs";

/** Rebuilt hourly, and immediately whenever an apartment is saved in the admin. */
export const revalidate = 60;

/**
 * The words live in src/data/pages.ts and can be overridden per page from
 * /admin/pages, so the title and description are editable without a deploy.
 */
export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata("/apartments");
}

export default async function ApartmentsPage() {
  const [apartments, buildings] = await Promise.all([
    getCachedApartments(),
    // The "Where to?" filter offers only buildings with something to book.
    getCachedBuildingsWithInventory(),
  ]);

  return (
    <>
      {/*
        No hero block above the results. On a booking site the top of a
        listing page is the search: someone arriving here has already told us
        what they want and is looking for the way to change it, not for a
        sentence about the towers. The h1 rides along with the result count.
      */}
      <div className="section pb-10 pt-4 sm:pt-6">
        <Suspense fallback={<div className="h-40" />}>
          <ApartmentFilters apartments={apartments} buildings={buildings} />
        </Suspense>
      </div>

      <section className="section pb-16 pt-6 sm:pb-24">
        <div className="grid gap-6 lg:grid-cols-[1fr_2fr] lg:gap-16">
          <h2 className="title-xl">Common questions</h2>
          <FaqList faqs={apartmentsFaqs} />
        </div>
      </section>

      <StickyWhatsApp
        message={`Hi ${site.name}! I'm browsing your apartments and would like help choosing one.`}
        cta="Ask us on WhatsApp"
      />

      {/* The full list, unfiltered — the same set a crawler sees on first load. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            {
              "@context": "https://schema.org",
              "@type": "ItemList",
              name: "Serviced apartments in Lahore",
              numberOfItems: apartments.length,
              itemListElement: apartments.map((a, i) => ({
                "@type": "ListItem",
                position: i + 1,
                url: `${site.url}/apartments/${a.slug}`,
                name: a.name,
              })),
            },
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: site.url },
                { "@type": "ListItem", position: 2, name: "Apartments", item: `${site.url}/apartments` },
              ],
            },
          ]),
        }}
      />
    </>
  );
}
