import type { Metadata } from "next";
import { pageMetadata } from "@/lib/pageMetadata";
import { getCachedApartments, getCachedBuildingsWithInventory } from "@/db/cached";
import { countWord } from "@/lib/format";
import Link from "next/link";
import Icon from "@/components/Icon";
import PageHeader from "@/components/PageHeader";
import SmartImage from "@/components/SmartImage";
import { buildingDefaults, resolveImageAlt } from "@/lib/seo";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import { site } from "@/data/site";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";

export const revalidate = 60;

/**
 * The words live in src/data/pages.ts and can be overridden per page from
 * /admin/pages, so the title and description are editable without a deploy.
 */
export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata("/buildings");
}

export default async function BuildingsPage() {
  const [all, buildings] = await Promise.all([
    getCachedApartments(),
    getCachedBuildingsWithInventory(),
  ]);
  const areas = new Set(buildings.map((b) => b.area));

  return (
    <>
      <PageHeader
        title={`${countWord(buildings.length)} towers. One standard of service`}
        // "We manage" read as managing the buildings, which is what got the Ads
        // account suspended. We look after our own apartments inside them.
        subtitle={`Our private apartments are inside ${
          areas.size > 1 ? "recognisable towers across Lahore" : "one of Lahore's most recognisable towers"
        }. We look after the apartments; each building is run by its own management. Pick a building to see everything available in it`}
      />

      <div className="section grid gap-4 pb-16 pt-6 sm:grid-cols-2 sm:pb-24 sm:pt-10 lg:grid-cols-3 lg:gap-6">
        {buildings.map((building) => {
          const units = all.filter((a) => a.buildingSlug === building.slug);
          const count = units.length;
          // Math.min() of an empty list is Infinity, so guard it.
          const from = count ? Math.min(...units.map((a) => a.pricePkr)) : 0;

          return (
            <Link key={building.slug} href={`/buildings/${building.slug}`} className="group flex flex-col rounded-3xl bg-white p-2 transition hover:shadow-[0_16px_40px_-20px_rgba(0,0,0,0.25)]">
              <div className="relative aspect-[10/7] overflow-hidden rounded-[18px] bg-paper-2">
                <SmartImage
                  src={building.image}
                  alt={resolveImageAlt(building, 0, buildingDefaults(building).alt(0))}
                  label={building.name}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 370px"
                  className="transition duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col px-3 pb-3 pt-4">
              <h2 className="text-[19px] font-semibold leading-snug text-ink">{building.name}</h2>
              <p className="mt-1 flex items-center gap-1.5 text-[15px] text-muted">
                <Icon name="location" className="h-4 w-4 shrink-0" />
                {building.area}, {building.city}
              </p>
              <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-muted">{building.about}</p>
              <p className="mt-auto flex items-center justify-between gap-3 pt-4 text-[15px] text-ink">
                <span>
                {count} {count === 1 ? "apartment" : "apartments"}
                {count > 0 && (
                  <>
                    , from <span className="font-semibold">PKR {from.toLocaleString()}</span> night
                  </>
                )}
                </span>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-paper-2 transition group-hover:bg-ink group-hover:text-white">
                  <Icon name="arrow" direction="right" className="h-4 w-4" />
                </span>
              </p>
              </div>
            </Link>
          );
        })}
      </div>

      <StickyWhatsApp
        message={`Hi ${site.name}! Which building would you recommend for my stay in Lahore?`}
        cta="Ask us on WhatsApp"
      />
      <BreadcrumbJsonLd name="Buildings" path="/buildings" />
    </>
  );
}
