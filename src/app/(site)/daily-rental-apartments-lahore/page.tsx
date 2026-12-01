import { jsonLd } from "@/lib/jsonLd";
import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/pageMetadata";
import { getCachedApartments, getCachedBuildings, getCachedBuildingsWithInventory } from "@/db/cached";
import { photoLoadingFor } from "@/lib/photoLoading";
import ApartmentCard from "@/components/ApartmentCard";
import BuildingLink from "@/components/BuildingLink";
import ShowMore from "@/components/ShowMore";
import FaqList from "@/components/FaqList";
import PageHeader from "@/components/PageHeader";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import WhatsAppButton from "@/components/WhatsAppButton";
import { dailyRentalFaqs } from "@/data/faqs";
import { site } from "@/data/site";
import StayPlanningGuides from "@/components/StayPlanningGuides";
import { landingGuideSlugs } from "@/lib/internalLinking";
import { ID_SUMMARY } from "@/data/policies";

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

      <section className="section pb-2 pt-5 sm:pt-8">
        <div className="grid gap-1.5 sm:grid-cols-3 sm:gap-8">
          <div className="flex flex-wrap items-baseline gap-x-2 sm:block">
            <p className="text-base font-semibold sm:text-3xl sm:tracking-tight">1 night</p>
            <p className="text-[15px] text-ink/60 sm:mt-1 sm:text-sm">minimum stay, with no lease</p>
          </div>
          <div className="flex flex-wrap items-baseline gap-x-2 sm:block">
            <p className="text-base font-semibold sm:text-3xl sm:tracking-tight">No deposit</p>
            <p className="text-[15px] text-ink/60 sm:mt-1 sm:text-sm">on standard stays</p>
          </div>
          {lowest && (
            <div className="flex flex-wrap items-baseline gap-x-2 sm:block">
              <p className="text-base font-semibold sm:text-3xl sm:tracking-tight">
                PKR {lowest.pricePkr.toLocaleString()}
              </p>
              <p className="text-[15px] text-ink/60 sm:mt-1 sm:text-sm">
                lowest nightly rate, at {lowestBuilding?.name ?? "one of the buildings we have apartments in"}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* On a phone the apartments come first: most visitors arrive from an ad to see what is available. */}
      <div className="flex flex-col">
        <section className="section pb-10 pt-8 sm:pb-12">
          <div className="max-w-3xl space-y-4 text-[15px] leading-relaxed text-ink/70">
            <p>
              A nightly booking here is simple: you message us the
              dates and the apartment you want, and we confirm the price in the same WhatsApp
              thread. There is no separate process for one night versus thirty, and no agent
              standing between you and the unit.
            </p>
            <p>
              Check-in is one verification at reception: a CNIC or passport, nothing else.{" "}
              {ID_SUMMARY} It is a legal requirement under Hotel Eye, the Punjab Police
              guest-registration system, not a house policy, and it is the same for every stay
              length. After that the apartment is yours privately for however many nights you have
              booked.
            </p>
          </div>

          <WhatsAppButton
            message={`Hi ${site.name}! I'd like to book an apartment for a night or two. Can you tell me what's available?`}
            className="mt-6"
          >
            Check tonight&apos;s availability
          </WhatsAppButton>
        </section>

        <section className="section pb-10 sm:pb-14">
          <h2 className="mb-5 text-2xl font-semibold tracking-tight">Where a nightly stay makes sense</h2>
          <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2 sm:gap-y-5 lg:grid-cols-3">
            {buildingsWithInventory.map((b) => (
              <BuildingLink key={b.slug} building={b} detail={b.area} />
            ))}
          </div>
        </section>

        <section className="section pb-10 pt-6 max-sm:order-first sm:pb-16 sm:pt-0">
          <div className="mb-5 flex items-end justify-between gap-4">
            <h2 className="text-2xl font-semibold tracking-tight">Tonight&apos;s lowest rates</h2>
            <Link href="/apartments" className="inline-flex min-h-11 shrink-0 items-center text-sm font-semibold underline underline-offset-4 hover:text-ink/70">
              Show all
            </Link>
          </div>
          <ShowMore
            initial={4}
            label={`Show all ${cheapest.length} of the lowest rates`}
            className="grid gap-x-6 gap-y-8 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-3"
          >
            {cheapest.map((a, index) => (
              <ApartmentCard
                key={a.slug}
                apartment={a}
                building={buildingMap[a.buildingSlug]}
                photoLoading={photoLoadingFor(index)}
              />
            ))}
          </ShowMore>
        </section>
      </div>

      <StayPlanningGuides slugs={landingGuideSlugs["/daily-rental-apartments-lahore"]} />

      <section className="section pb-6 sm:pb-16">
        <h2 className="mb-5 text-2xl font-semibold tracking-tight">Common questions</h2>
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
          __html: jsonLd({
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
