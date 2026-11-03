import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/pageMetadata";
import { getCachedApartments, getCachedBuildings, getCachedBuildingsWithInventory } from "@/db/cached";
import ApartmentCard from "@/components/ApartmentCard";
import FaqList from "@/components/FaqList";
import PageHeader from "@/components/PageHeader";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import WhatsAppButton from "@/components/WhatsAppButton";
import { dailyRentalFaqs } from "@/data/faqs";
import { site } from "@/data/site";
import StayPlanningGuides from "@/components/StayPlanningGuides";
import { landingGuideSlugs } from "@/lib/internalLinking";

/**
 * The gap flagged repeatedly across this project's SEO work: nothing on the
 * site targeted "daily" or "per night" as its own page, despite that being
 * the literal business model. Every other page either lists inventory
 * (/apartments) or documents a policy (/contact, the FAQ). This one exists
 * to rank for the search itself — "daily rental apartments Lahore" — and to
 * say plainly that a single night needs no lease and no agent, and no
 * deposit on a standard stay.
 */
export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata("/daily-rental-apartments-lahore");
}

export const revalidate = 60;

export default async function DailyRentalPage() {
  const [apartments, buildings, buildingsWithInventory] = await Promise.all([
    getCachedApartments(),
    getCachedBuildings(),
    // The list below links to building pages; one with nothing to book would
    // be a dead end for someone looking for tonight.
    getCachedBuildingsWithInventory(),
  ]);

  const buildingMap = Object.fromEntries(buildings.map((b) => [b.slug, b]));
  const cheapest = [...apartments]
    .sort((a, b) => a.pricePkr - b.pricePkr)
    .slice(0, 6);
  const lowest = cheapest[0];
  const lowestBuilding = lowest ? buildingMap[lowest.buildingSlug] : undefined;

  return (
    <>
      <PageHeader
        title="Daily rental apartments in Lahore"
        subtitle="Furnished apartments booked by the night. No lease, no deposit on standard stays, no agent. Studios to 3-bedrooms across DHA, Gulberg and Johar Town, confirmed on WhatsApp in minutes."
      />

      <section className="section py-12">
        <div className="grid gap-8 sm:grid-cols-3">
          <div>
            <p className="text-3xl font-extrabold tracking-tight">1 night</p>
            <p className="mt-1.5 text-sm text-ink/60">is the minimum stay. No lease, no monthly minimum.</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold tracking-tight">No deposit</p>
            <p className="mt-1.5 text-sm text-ink/60">on standard stays. Just a CNIC or passport at check-in.</p>
          </div>
          {lowest && (
            <div>
              <p className="text-3xl font-extrabold tracking-tight">
                PKR {lowest.pricePkr.toLocaleString()}
              </p>
              <p className="mt-1.5 text-sm text-ink/60">
                is the lowest nightly rate on the site, at {lowestBuilding?.name ?? "one of the buildings we have apartments in"}.
              </p>
            </div>
          )}
        </div>

        <div className="mt-10 max-w-3xl space-y-4 text-sm leading-relaxed text-ink/70">
          <p>
            A nightly booking here works the same way a month-long one does: you message us the
            dates and the apartment you want, and we confirm the price in the same WhatsApp
            thread. There is no separate process for one night versus thirty, and no agent
            standing between you and the unit.
          </p>
          <p>
            Check-in is one verification at reception: a CNIC or passport, original or a clear
            copy, nothing else. It is a legal requirement under Hotel Eye, the Punjab Police
            guest-registration system, not a house policy, and it is the same for every stay
            length. After that the apartment is yours privately for however many nights you have
            booked.
          </p>
        </div>

        <WhatsAppButton
          message={`Hi ${site.name}! I'd like to book an apartment for a night or two. Can you tell me what's available?`}
          className="mt-7"
        >
          Check tonight&apos;s availability
        </WhatsAppButton>
      </section>

      <section className="section pb-14">
        <h2 className="mb-6 text-2xl font-extrabold tracking-tight">Where a nightly stay makes sense</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {buildingsWithInventory.map((b) => (
            <Link
              key={b.slug}
              href={`/buildings/${b.slug}`}
              className="rounded-card border border-line/15 bg-white p-5 transition hover:-translate-y-0.5 hover:border-line/30 hover:shadow-[0_12px_40px_-12px_rgba(0,0,0,0.18)]"
            >
              <p className="text-sm font-bold">{b.name}</p>
              <p className="mt-1 text-xs text-ink/55">{b.area}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section pb-16">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="text-2xl font-extrabold tracking-tight">Tonight&apos;s lowest rates</h2>
          <Link href="/apartments" className="shrink-0 text-sm font-semibold text-brand hover:underline">
            See all apartments →
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cheapest.map((a) => (
            <ApartmentCard key={a.slug} apartment={a} building={buildingMap[a.buildingSlug]} />
          ))}
        </div>
      </section>

      <StayPlanningGuides slugs={landingGuideSlugs["/daily-rental-apartments-lahore"]} />

      <section className="section pb-16">
        <h2 className="mb-6 text-2xl font-extrabold tracking-tight">Common questions</h2>
        <div className="max-w-3xl">
          <FaqList faqs={dailyRentalFaqs} />
        </div>
      </section>

      <StickyWhatsApp
        message={`Hi ${site.name}! I'd like to book a Lahore apartment for a night or two.`}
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
              {
                "@type": "ListItem",
                position: 2,
                name: "Daily rental apartments",
                item: `${site.url}/daily-rental-apartments-lahore`,
              },
            ],
          }),
        }}
      />
    </>
  );
}
