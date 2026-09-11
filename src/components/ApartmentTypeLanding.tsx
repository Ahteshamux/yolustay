import Link from "next/link";
import ApartmentCard from "@/components/ApartmentCard";
import FaqList from "@/components/FaqList";
import PageHeader from "@/components/PageHeader";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import WhatsAppButton from "@/components/WhatsAppButton";
import type { Faq } from "@/data/faqs";
import { site } from "@/data/site";
import type { ApartmentRow, BuildingRow } from "@/db/schema";

/**
 * Shared shell for the three bedroom-count landing pages — 1-Bedroom,
 * 2 & 3-Bedroom, Studio. One component rather than three near-identical
 * page files, the same reasoning as buildingFaqs being keyed data instead
 * of three copy-pasted building pages.
 *
 * Each caller supplies its own subtitle, stat line and FAQ set — distinct
 * wording per page is what keeps three pages from carrying duplicate
 * FAQPage schema, the exact problem this project fixed once already.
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
}: {
  title: string;
  subtitle: string;
  statLabel: string;
  units: ApartmentRow[];
  buildingMap: Record<string, BuildingRow>;
  faqs: Faq[];
  breadcrumbName: string;
  path: string;
}) {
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

        <WhatsAppButton
          message={`Hi ${site.name}! I'm looking at ${title.toLowerCase()} — can you tell me what's available?`}
          className="mt-7"
        >
          Check availability
        </WhatsAppButton>
      </section>

      <section className="section pb-16">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="text-2xl font-extrabold tracking-tight">All {units.length} listed</h2>
          <Link href="/apartments" className="shrink-0 text-sm font-semibold text-brand hover:underline">
            See every apartment →
          </Link>
        </div>
        {units.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {units.map((a) => (
              <ApartmentCard key={a.slug} apartment={a} building={buildingMap[a.buildingSlug]} />
            ))}
          </div>
        ) : (
          <div className="rounded-card border border-dashed border-line/30 py-16 text-center">
            <p className="text-base font-semibold">Nothing listed here right now</p>
            <p className="mt-2 text-sm text-ink/60">Message us — we often have units before they go on the site.</p>
          </div>
        )}
      </section>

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
