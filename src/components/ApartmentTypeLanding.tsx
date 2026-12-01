import { jsonLd } from "@/lib/jsonLd";
import type { ReactNode } from "react";
import Link from "next/link";
import { photoLoadingFor } from "@/lib/photoLoading";
import ApartmentCard from "@/components/ApartmentCard";
import BuildingLink from "@/components/BuildingLink";
import ShowMore from "@/components/ShowMore";
import FaqList from "@/components/FaqList";
import PageHeader from "@/components/PageHeader";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import WhatsAppButton from "@/components/WhatsAppButton";
import type { Faq } from "@/data/faqs";
import { site } from "@/data/site";
import type { ApartmentRow, BuildingRow } from "@/db/schema";
import StayPlanningGuides from "@/components/StayPlanningGuides";
import { landingGuideSlugs } from "@/lib/internalLinking";

/**
 * Shared shell for the three bedroom-count landing pages — 1-Bedroom,
 * 2 & 3-Bedroom, Studio. One component rather than three near-identical
 * page files, the same reasoning as buildingFaqs being keyed data instead
 * of three copy-pasted building pages.
 *
 * Each caller supplies its own subtitle, stat line and FAQ set — distinct
 * wording per page is what keeps three pages from carrying duplicate
 * FAQPage schema, the exact problem this project fixed once already.
 *
 * The area pages (DHA, Gulberg, Johar Town) use the same shell with an intro
 * and their buildings listed above the units. The intro is what makes an
 * area page more than a filtered copy of /apartments, so it is required
 * there in practice, if not in the type.
 */
export default function ApartmentTypeLanding({
  title,
  subtitle,
  statLabel,
  units,
  buildingMap,
  faqs,
  breadcrumbName,
  path,
  intro,
  buildings,
  notice,
  shownUnits,
  listHeading,
}: {
  title: string;
  subtitle: string;
  statLabel: string;
  units: ApartmentRow[];
  buildingMap: Record<string, BuildingRow>;
  faqs: Faq[];
  breadcrumbName: string;
  path: string;
  /** Paragraphs under the stats — what this page says that no other does. */
  intro?: string[];
  /** Buildings to link to, with their own count and starting price. */
  buildings?: BuildingRow[];
  /** Anything that must sit beside the listings, e.g. the Zameen disclaimer. */
  notice?: ReactNode;
  /** A subset to show as cards when listing every unit would repeat /apartments. */
  shownUnits?: ApartmentRow[];
  listHeading?: string;
}) {
  const cards = shownUnits ?? units;
  const cheapest = units.length ? Math.min(...units.map((u) => u.pricePkr)) : 0;
  const buildingCount = new Set(units.map((u) => u.buildingSlug)).size;

  return (
    <>
      <PageHeader title={title} subtitle={subtitle} />

      <section className="section pb-2 pt-5 sm:pt-8">
        <dl className="grid gap-1.5 sm:grid-cols-3 sm:gap-8">
          {[
            { value: `${units.length}`, label: statLabel },
            { value: `${buildingCount}`, label: buildingCount === 1 ? "building to choose from" : "buildings to choose from" },
            { value: `PKR ${cheapest.toLocaleString()}`, label: "lowest nightly rate here" },
          ].map((stat) => (
            <div key={stat.label} className="flex items-baseline gap-2 sm:block">
              <dt className="sr-only">{stat.label}</dt>
              <dd className="text-base font-semibold text-ink sm:text-3xl sm:tracking-tight">{stat.value}</dd>
              <dd className="text-[15px] text-ink/60 sm:mt-1 sm:text-sm">{stat.label}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* On a phone the apartments come first: most visitors arrive from an ad to see what is available. */}
      <div className="flex flex-col">
        {intro && (
          <section className="section pb-10 pt-8 sm:pb-12">
            <div className="max-w-3xl space-y-4 text-[15px] leading-relaxed text-ink/70">
              {intro.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <WhatsAppButton
              message={`Hi ${site.name}! I'm looking at ${title.toLowerCase()} — can you tell me what's available?`}
              className="mt-6"
            >
              Check availability
            </WhatsAppButton>
          </section>
        )}

        {!intro && (
          <section className="section pt-6">
            <WhatsAppButton
              message={`Hi ${site.name}! I'm looking at ${title.toLowerCase()} — can you tell me what's available?`}
            >
              Check availability
            </WhatsAppButton>
          </section>
        )}

        {buildings && buildings.length > 0 && (
          <section className="section pb-10 sm:pb-14">
            <h2 className="mb-5 text-2xl font-semibold tracking-tight">
              {buildings.length === 1 ? "The building" : `The ${buildings.length} buildings`}
            </h2>
            <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2 sm:gap-y-5 lg:grid-cols-3">
              {buildings.map((b) => {
                const inBuilding = units.filter((u) => u.buildingSlug === b.slug);
                const from = Math.min(...inBuilding.map((u) => u.pricePkr));
                return (
                  <BuildingLink
                    key={b.slug}
                    building={b}
                    detail={`${inBuilding.length} ${inBuilding.length === 1 ? "apartment" : "apartments"}, from PKR ${from.toLocaleString()}`}
                  />
                );
              })}
            </div>
            {notice && <div className="mt-5 max-w-3xl">{notice}</div>}
          </section>
        )}

        <section className="section pb-10 pt-6 max-sm:order-first sm:pb-16 sm:pt-0">
          <div className="mb-5 flex items-end justify-between gap-4">
            <h2 className="text-2xl font-semibold tracking-tight">
              {listHeading ?? `All ${units.length} listed`}
            </h2>
            <Link href="/apartments" className="inline-flex min-h-11 shrink-0 items-center text-sm font-semibold underline underline-offset-4 hover:text-ink/70">
              Show all
            </Link>
          </div>
          {cards.length > 0 ? (
            <ShowMore
              initial={4}
              label={`Show all ${cards.length} apartments`}
              className="grid gap-x-6 gap-y-8 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-3"
            >
              {cards.map((a, index) => (
                <ApartmentCard
                  key={a.slug}
                  apartment={a}
                  building={buildingMap[a.buildingSlug]}
                  photoLoading={photoLoadingFor(index)}
                />
              ))}
            </ShowMore>
          ) : (
            <div className="rounded-2xl bg-cool py-16 text-center">
              <p className="text-base font-semibold">Nothing listed here right now</p>
              <p className="mt-2 text-sm text-ink/60">Message us. We often have units before they go on the site.</p>
            </div>
          )}
        </section>
      </div>

      {landingGuideSlugs[path] && <StayPlanningGuides slugs={landingGuideSlugs[path]} />}

      <section className="section pb-6 sm:pb-16">
        <h2 className="mb-5 text-2xl font-semibold tracking-tight">Common questions</h2>
        <div className="max-w-3xl">
          <FaqList faqs={faqs} />
        </div>
      </section>

      <StickyWhatsApp
        message={`Hi ${site.name}! I'm looking at ${title.toLowerCase()}.`}
        cta="Check availability"
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: site.url },
              { "@type": "ListItem", position: 2, name: breadcrumbName, item: `${site.url}${path}` },
            ],
          }),
        }}
      />
    </>
  );
}
