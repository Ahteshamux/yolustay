import type { Metadata } from "next";
import { pageMetadata } from "@/lib/pageMetadata";
import {
  getCachedApartments,
  getCachedBuildings,
  getCachedCars,
  getCachedFeaturedApartments,
  getCachedSecurityPhotos,
} from "@/db/cached";
import type { BuildingRow } from "@/db/schema";
import ApartmentCard from "@/components/ApartmentCard";
import SectionHeading from "@/components/SectionHeading";
import SmartImage from "@/components/SmartImage";
import { buildingDefaults, resolveImageAlt } from "@/lib/seo";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import WhatsAppButton from "@/components/WhatsAppButton";
import { site } from "@/data/site";
import { countWord } from "@/lib/format";
import Link from "next/link";
import FaqList from "@/components/FaqList";
import { homeFaqs } from "@/data/faqs";
import HeroSearch from "@/components/HeroSearch";

/**
 * Sixty seconds, not an hour.
 *
 * This number becomes the s-maxage the CDN in front of the site obeys, and
 * that cache is not purged when a page is revalidated: an apartment deleted
 * in the admin stayed on the live home page until the hour was up, which
 * reads as the delete having failed.
 *
 * Stale-while-revalidate means visitors are still served instantly from the
 * cache while the new copy is fetched behind them.
 */
export const revalidate = 60;

/**
 * The words live in src/data/pages.ts and can be overridden per page from
 * /admin/pages, so the title and description are editable without a deploy.
 */
export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata("/");
}

export default async function HomePage() {
  const [featured, buildings, apartments, cars, securityPhotos] = await Promise.all([
    getCachedFeaturedApartments(),
    getCachedBuildings(),
    getCachedApartments(),
    getCachedCars(),
    getCachedSecurityPhotos(),
  ]);
  const topCars = cars.slice(0, 4);
  const buildingsWithInventory = buildings.filter((b) =>
    apartments.some((a) => a.buildingSlug === b.slug),
  );

  return (
    <>
      {/* Only buildings with something to book: "Opus" with no units led to an empty search. */}
      <Hero buildings={buildingsWithInventory} />
      <TrustStrip />

      {/* Featured apartments */}
      <section className="section py-16 sm:py-20">
        <SectionHeading
          title="Handpicked private apartments in well-known Lahore towers"
          subtitle="We look after every apartment ourselves, cleaned daily and priced per night. No agents, and no deposit on standard stays. Confirm on WhatsApp and the keys are ready"
          href="/apartments"
          linkLabel="View all apartments"
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.slice(0, 6).map((apartment) => (
            <ApartmentCard
              key={apartment.slug}
              apartment={apartment}
              building={buildings.find((b) => b.slug === apartment.buildingSlug)}
            />
          ))}
        </div>
      </section>

      <BuildingStrip buildings={buildingsWithInventory} />
      <Features />

      {/* Rent a car teaser */}
      <section className="section py-16 sm:py-20">
        <SectionHeading
          title="Rent a car, with a driver"
          subtitle="From a Civic for the week to a Rolls-Royce for the wedding. Every car comes with a vetted driver, fuel and tolls quoted up front"
          href="/rent-a-car"
          linkLabel="See all cars"
        />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {topCars.map((car) => (
            <Link
              key={car.slug}
              href="/rent-a-car"
              className="group overflow-hidden rounded-card border border-line/15 bg-white transition hover:border-line/30 hover:shadow-lg"
            >
              <div className="relative aspect-[4/3] bg-ink-2">
                <SmartImage
                  src={car.image}
                  alt={car.name}
                  label={car.name}
                  sizes="(max-width: 640px) 45vw, 22vw"
                  className="transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-muted">
                  {car.category}
                </p>
                <h3 className="mt-1 text-sm font-bold leading-snug">{car.name}</h3>
                <p className="mt-1.5 text-xs text-ink/60">
                  PKR {car.pricePkr.toLocaleString()} / day · with driver
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <SecurityTeaser photos={securityPhotos} />

      {/* FAQ */}
      <section className="section py-16 sm:py-20">
        <SectionHeading
          title="Everything you need to know"
          align="center"
        />
        <div className="mx-auto max-w-3xl">
          <FaqList faqs={homeFaqs} />
        </div>
      </section>

      <FinalCta />

      <StickyWhatsApp
        message={`Hi ${site.name}! I'd like to book an apartment in Lahore. Can you share availability?`}
        cta="Book on WhatsApp"
      />
    </>
  );
}

/* ─────────────────────────────────────────────────────────── */

function Hero({ buildings }: { buildings: BuildingRow[] }) {
  return (
    <section className="relative overflow-hidden bg-paper pt-8 pb-10 sm:pt-16 sm:pb-16 md:pb-20">
      <div className="section relative flex flex-col items-center text-center gap-0">

        {/* Eyebrow Subheading */}
        <p className="mb-2 block text-[11px] font-bold uppercase tracking-wide text-brand sm:text-sm sm:tracking-widest lg:whitespace-nowrap">
          Serviced residences in Lahore&rsquo;s premium towers
        </p>

        {/* Main Heading (One Line on desktop) */}
        <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-ink sm:text-5xl md:text-6xl lg:text-7xl lg:whitespace-nowrap">
          Luxury apartments in Lahore
        </h1>

        {/* Subheading (One Line on desktop) */}
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/65 sm:text-base font-medium lg:whitespace-nowrap">
          Daily housekeeping, backup power, and 24/7 security. Booked instantly over WhatsApp.
        </p>

        {/* Centered Search Bar below subheading */}
        <div className="relative z-10 mt-8 flex w-full justify-center">
          <HeroSearch buildings={buildings} />
        </div>

      </div>
    </section>
  );
}

function TrustStrip() {
  const items = [
    "No booking fees",
    "Instant WhatsApp confirmation",
    "Daily housekeeping",
    "Backup power in every unit",
    "Airport pickup available",
  ];
  return (
    <div className="bg-brand">
      <div className="section flex gap-6 overflow-x-auto py-3 text-sm font-semibold text-white [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((item) => (
          <span key={item} className="flex shrink-0 items-center gap-2 whitespace-nowrap">
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
              <path d="m5 13 4 4L19 7" />
            </svg>
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

function BuildingStrip({ buildings }: { buildings: BuildingRow[] }) {
  const areas = new Set(buildings.map((b) => b.area));
  const areaLabel =
    areas.size > 1 ? "across DHA, Gulberg and Johar Town" : "minutes from the boulevard";

  return (
    <section className="bg-paper-2 py-16 sm:py-20">
      <div className="section">
        <SectionHeading
          title={`${countWord(buildings.length)} addresses, one standard`}
          subtitle={`Pick the tower that suits your plans in ${areaLabel}`}
          href="/buildings"
          linkLabel="All buildings"
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {buildings.map((building) => (
            <Link
              key={building.slug}
              href={`/buildings/${building.slug}`}
              className="group relative overflow-hidden rounded-card bg-ink text-white"
            >
              <div className="relative aspect-[16/10]">
                <SmartImage
                  src={building.image}
                  alt={resolveImageAlt(building, 0, buildingDefaults(building).alt(0))}
                  label={building.name}
                  sizes="(max-width: 640px) 90vw, 33vw"
                  className="opacity-70 transition duration-500 group-hover:scale-105 group-hover:opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
              </div>
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-brand-on-dark">
                  {building.area}
                </p>
                <h3 className="mt-1 text-lg font-bold">{building.name}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-white/65">{building.blurb}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function Features() {
  const features = [
    { title: "Reception 24/7", body: "Staffed desks and lift access at every hour, in every building." },
    { title: "Covered parking", body: "Secure basement or covered bays reserved for your stay." },
    { title: "Security systems", body: "CCTV, access control and guards on the residential floors." },
    { title: "Grocery & food court", body: "Supermarkets and restaurants downstairs or a minute's walk away." },
    { title: "Backup power", body: "Generator and UPS cover, so the AC and Wi-Fi never drop." },
    { title: "Housekeeping", body: "Daily cleaning with fresh linen and towels included in the rate." },
  ];

  return (
    <section className="section py-16 sm:py-20">
      <SectionHeading
        title="The things that actually matter on a stay"
        align="center"
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => (
          <div
            key={feature.title}
            className="group rounded-card border border-line/15 bg-white p-5 transition-all duration-300 hover:border-brand hover:bg-brand"
          >
            <div className="grid h-9 w-9 place-items-center rounded-full bg-ink text-white transition-colors duration-300 group-hover:text-brand-on-dark">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="m5 13 4 4L19 7" />
              </svg>
            </div>
            <h3 className="mt-4 text-base font-bold text-ink transition-colors duration-300 group-hover:text-white">
              {feature.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink/65 transition-colors duration-300 group-hover:text-white/85">
              {feature.body}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function SecurityTeaser({ photos }: { photos: Record<string, string> }) {
  return (
    <section className="bg-ink py-16 text-white sm:py-20">
      <div className="section grid items-center gap-10 lg:grid-cols-2">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Private armed security &amp; bouncers
          </h2>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/65 sm:text-base">
            Licensed armed guards, event bouncers and close protection details
            across Lahore. Tailored to your needs, timeline and budget, with
            trained, vetted personnel and up-to-date equipment.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <WhatsAppButton message={`Hi ${site.name}! I'd like a quote for security services in Lahore.`}>
              Get a quote
            </WhatsAppButton>
            <Link
              href="/security"
              className="rounded-full border border-white/20 px-5 py-3 text-center text-sm font-semibold transition hover:bg-white/10"
            >
              {/* "Learn more" alone tells a crawler nothing about where it goes. */}
              About our security service
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="relative col-span-1 aspect-square overflow-hidden rounded-card bg-ink-2">
            <SmartImage
              src={photos["armed-guards"] || "/images/security/armed-guards.jpg"}
              alt="Armed guards"
              label="Guards"
              sizes="45vw"
            />
          </div>
          <div className="relative col-span-1 aspect-square overflow-hidden rounded-card bg-ink-2">
            <SmartImage
              src={photos["event-bouncers"] || "/images/security/bouncers.jpg"}
              alt="Event bouncers"
              label="Bouncers"
              sizes="45vw"
            />
          </div>
          <div className="relative col-span-2 aspect-[16/9] overflow-hidden rounded-card bg-ink-2">
            <SmartImage
              src={photos["close-protection"] || "/images/security/close-protection.jpg"}
              alt="Security team"
              label="Security team"
              sizes="90vw"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="section pb-4 pt-16 sm:pt-20">
      <div className="rounded-card bg-brand px-6 py-12 text-center sm:px-12 sm:py-16">
        <h2 className="mx-auto max-w-2xl text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
          Tell us your dates. We’ll send you what’s free tonight
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
          No forms, no sign-ups, no waiting on email. One WhatsApp message and
          we’ll come back with photos, prices and availability.
        </p>
        <WhatsAppButton
          message={`Hi ${site.name}! I'd like to book an apartment. My dates are: `}
          variant="ink"
          className="mt-8 !px-8 !py-4 !text-base"
        >
          Message us on WhatsApp
        </WhatsAppButton>
      </div>
    </section>
  );
}
