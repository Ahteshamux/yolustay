import type { ReactNode } from "react";
import Link from "next/link";
import ApartmentCard from "@/components/ApartmentCard";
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

      <section className="section py-12">
        <div className="grid gap-8 sm:grid-cols-3">
          <div>
            <p className="text-3xl font-extrabold tracking-tight">{units.length}</p>
            <p className="mt-1.5 text-sm text-ink/60">{statLabel}</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold tracking-tight">{buildingCount}</p>
            <p className="mt-1.5 text-sm text-ink/60">buildings to choose from</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold tracking-tight">
              PKR {cheapest.toLocaleString()}
            </p>
            <p className="mt-1.5 text-sm text-ink/60">is the lowest nightly rate in this range.</p>
          </div>
        </div>

        {intro && (
          <div className="mt-10 max-w-3xl space-y-4 text-sm leading-relaxed text-ink/70">
            {intro.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        )}

        <WhatsAppButton
          message={`Hi ${site.name}! I'm looking at ${title.toLowerCase()} — can you tell me what's available?`}
          className="mt-7"
        >
          Check availability
        </WhatsAppButton>
      </section>

      {buildings && buildings.length > 0 && (
        <section className="section pb-14">
          <h2 className="mb-6 text-2xl font-extrabold tracking-tight">
            {buildings.length === 1 ? "The building" : `The ${buildings.length} buildings`}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {buildings.map((b) => {
              const inBuilding = units.filter((u) => u.buildingSlug === b.slug);
              const from = Math.min(...inBuilding.map((u) => u.pricePkr));
              return (
                <Link
                  key={b.slug}
                  href={`/buildings/${b.slug}`}
                  className="rounded-card border border-line/15 bg-white p-5 transition hover:-translate-y-0.5 hover:border-line/30 hover:shadow-[0_12px_40px_-12px_rgba(0,0,0,0.18)]"
                >
                  <p className="text-base font-bold">{b.name}</p>
                  <p className="mt-1 text-xs text-ink/55">{b.area}</p>
                  <p className="mt-3 text-sm leading-relaxed text-ink/70">{b.blurb}</p>
                  <p className="mt-3 text-sm font-semibold">
                    {inBuilding.length} {inBuilding.length === 1 ? "apartment" : "apartments"} · from PKR{" "}
                    {from.toLocaleString()}
                  </p>
                </Link>
              );
            })}
          </div>
          {notice && <div className="mt-5 max-w-3xl">{notice}</div>}
        </section>
      )}

      <section className="section pb-16">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="text-2xl font-extrabold tracking-tight">
            {listHeading ?? `All ${units.length} listed`}
          </h2>
          <Link href="/apartments" className="shrink-0 text-sm font-semibold text-brand hover:underline">
            See every apartment →
          </Link>
        </div>
        {cards.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((a) => (
              <ApartmentCard key={a.slug} apartment={a} building={buildingMap[a.buildingSlug]} />
            ))}
          </div>
        ) : (
          <div className="rounded-card border border-dashed border-line/30 py-16 text-center">
            <p className="text-base font-semibold">Nothing listed here right now</p>
            <p className="mt-2 text-sm text-ink/60">Message us. We often have units before they go on the site.</p>
          </div>
        )}
      </section>

      {landingGuideSlugs[path] && <StayPlanningGuides slugs={landingGuideSlugs[path]} />}

      <section className="section pb-16">
        <h2 className="mb-6 text-2xl font-extrabold tracking-tight">Common questions</h2>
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
          __html: JSON.stringify({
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
