import type { Metadata } from "next";
import { pageMetadata } from "@/lib/pageMetadata";
import { getCachedApartments, getCachedBuildingsWithInventory } from "@/db/cached";
import { countWord } from "@/lib/format";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import SmartImage from "@/components/SmartImage";
import { buildingDefaults, resolveImageAlt } from "@/lib/seo";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import { site } from "@/data/site";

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

      <div className="section space-y-6 py-10">
        {buildings.map((building) => {
          const units = all.filter((a) => a.buildingSlug === building.slug);
          const count = units.length;
          // Math.min() of an empty list is Infinity, so guard it.
          const from = count ? Math.min(...units.map((a) => a.pricePkr)) : 0;

          return (
            <Link
              key={building.slug}
              href={`/buildings/${building.slug}`}
              className="group grid overflow-hidden rounded-card border border-line/15 bg-white transition
                         hover:border-line/30 hover:shadow-[0_12px_40px_-16px_rgba(0,0,0,0.2)] sm:grid-cols-[340px_1fr]"
            >
              <div className="relative aspect-[16/10] bg-ink-2 sm:aspect-auto sm:min-h-[220px]">
                <SmartImage
                  src={building.image}
                  alt={resolveImageAlt(building, 0, buildingDefaults(building).alt(0))}
                  label={building.name}
                  sizes="(max-width: 640px) 100vw, 340px"
                  className="transition duration-500 group-hover:scale-105"
                />
              </div>

              <div className="flex flex-col justify-center p-6 sm:p-8">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-muted">
                  {building.area}, {building.city}
                </p>
                <h2 className="mt-1.5 text-xl font-extrabold sm:text-2xl">{building.name}</h2>
                <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-ink/60">
                  {building.about}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-brand px-3 py-1.5 text-xs font-bold text-white">
                    {count} {count === 1 ? "apartment" : "apartments"}
                  </span>
                  {count > 0 && (
                    <span className="text-sm text-ink/70">
                      From <strong>PKR {from.toLocaleString()}</strong> / night
                    </span>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <StickyWhatsApp
        message={`Hi ${site.name}! Which building would you recommend for my stay in Lahore?`}
        cta="Ask us on WhatsApp"
      />
    </>
  );
}
