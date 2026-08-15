import Link from "next/link";
import ApartmentCard from "@/components/ApartmentCard";
import SectionHeading from "@/components/SectionHeading";
import SmartImage from "@/components/SmartImage";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import WhatsAppButton from "@/components/WhatsAppButton";
import { buildings } from "@/data/buildings";
import { cars } from "@/data/cars";
import { site } from "@/data/site";
import { getFeaturedApartments, getPublishedApartments } from "@/db/queries";
import FaqList from "@/components/FaqList";

export const revalidate = 3600;

export default async function HomePage() {
  const topCars = cars.slice(0, 4);
  const [featured, all] = await Promise.all([
    getFeaturedApartments(),
    getPublishedApartments(),
  ]);

  return (
    <>
      <Hero apartmentCount={all.length} />
      <TrustStrip />

      {/* Featured apartments */}
      <section className="section py-16 sm:py-20">
        <SectionHeading
          eyebrow="Apartments"
          title="Handpicked stays in Lahore's best towers"
          subtitle="Every unit is managed by us, cleaned daily and priced per night. No agents, no deposits — confirm on WhatsApp and the keys are ready."
          href="/apartments"
          linkLabel="View all apartments"
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.slice(0, 6).map((apartment) => (
            <ApartmentCard key={apartment.slug} apartment={apartment} />
          ))}
        </div>
      </section>

      <BuildingStrip />
      <Features />

      {/* Rent a car teaser */}
      <section className="section py-16 sm:py-20">
        <SectionHeading
          eyebrow="Also available"
          title="Rent a car, with a driver"
          subtitle="From a Civic for the week to a Rolls-Royce for the wedding. Every car comes with a vetted driver, fuel and tolls quoted up front."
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

      <SecurityTeaser />

      {/* FAQ */}
      <section className="section py-16 sm:py-20">
        <SectionHeading
          eyebrow="Questions"
          title="Everything you need to know"
          align="center"
        />
        <div className="mx-auto max-w-3xl">
          <FaqList />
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

function Hero({ apartmentCount }: { apartmentCount: number }) {
  return (
    <section className="relative overflow-hidden bg-ink text-white">
      <div className="absolute inset-0">
        <SmartImage
          src="/images/hero.jpg"
          alt="Luxury apartment tower in DHA Lahore"
          label="Hero image"
          sizes="100vw"
          priority
          className="opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/40" />
      </div>

      <div className="section relative py-20 sm:py-28 lg:py-36">
        <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium backdrop-blur">
          <span className="h-1.5 w-1.5 rounded-full bg-brand" />
          Now hosting in DHA Phase 4, 5 &amp; 6 — Lahore
        </p>

        <h1 className="mt-6 max-w-3xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
          Luxury apartments in Lahore.
          <span className="mt-2 block text-brand">Booked in one message.</span>
        </h1>

        <p className="mt-5 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
          Serviced studios to three-bedroom residences inside Penta Square, Gold
          Crest, Opus, Goldberg and Aurum. Nightly and monthly rates, daily
          housekeeping, 24/7 security.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <WhatsAppButton
            message={`Hi ${site.name}! I'd like to check availability for an apartment in Lahore.`}
            className="w-full sm:w-auto !px-7 !py-4 !text-base"
          >
            Check availability
          </WhatsAppButton>
          <Link
            href="/apartments"
            className="w-full rounded-full border border-white/20 bg-white/5 px-7 py-4 text-center text-base font-semibold backdrop-blur transition hover:bg-white/10 sm:w-auto"
          >
            Browse apartments
          </Link>
        </div>

        <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-white/10 pt-8">
          <Stat value={`${apartmentCount}`} label="Managed units" />
          <Stat value={`${buildings.length}`} label="Premium towers" />
          <Stat value="24/7" label="Reception" />
        </dl>
      </div>
    </section>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <dt className="text-2xl font-extrabold text-brand sm:text-3xl">{value}</dt>
      <dd className="mt-1 text-xs text-white/55 sm:text-sm">{label}</dd>
    </div>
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
    <div className="border-y border-line/15 bg-brand">
      <div className="section flex gap-6 overflow-x-auto py-3 text-sm font-semibold text-ink [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((item) => (
          <span key={item} className="flex shrink-0 items-center gap-2 whitespace-nowrap">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="m5 13 4 4L19 7" />
            </svg>
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

function BuildingStrip() {
  return (
    <section className="bg-paper-2 py-16 sm:py-20">
      <div className="section">
        <SectionHeading
          eyebrow="Buildings"
          title="Five addresses, one standard"
          subtitle="Pick the tower that suits your plans — every one of them is inside DHA, minutes from the boulevard."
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
                  alt={building.name}
                  label={building.name}
                  sizes="(max-width: 640px) 90vw, 33vw"
                  className="opacity-70 transition duration-500 group-hover:scale-105 group-hover:opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
              </div>
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-brand">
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
    { title: "Backup power", body: "Generator and UPS cover — the AC and Wi-Fi never drop." },
    { title: "Housekeeping", body: "Daily cleaning with fresh linen and towels included in the rate." },
  ];

  return (
    <section className="section py-16 sm:py-20">
      <SectionHeading
        eyebrow="What's included"
        title="The things that actually matter on a stay"
        align="center"
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature, i) => (
          <div
            key={feature.title}
            className={`rounded-card border p-5 transition ${
              i === 0
                ? "border-brand bg-brand"
                : "border-line/15 bg-white hover:border-line/30"
            }`}
          >
            <div
              className={`grid h-9 w-9 place-items-center rounded-full ${
                i === 0 ? "bg-ink text-brand" : "bg-ink text-white"
              }`}
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="m5 13 4 4L19 7" />
              </svg>
            </div>
            <h3 className="mt-4 text-base font-bold">{feature.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink/65">{feature.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function SecurityTeaser() {
  return (
    <section className="bg-ink py-16 text-white sm:py-20">
      <div className="section grid items-center gap-10 lg:grid-cols-2">
        <div>
          <p className="mb-3 inline-block rounded-full bg-brand px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-ink">
            Also available
          </p>
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Private armed security &amp; bouncers
          </h2>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/65 sm:text-base">
            Licensed armed guards, event bouncers and close protection details
            across Lahore. Tailored to your needs, timeline and budget — with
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
              Learn more
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="relative col-span-1 aspect-square overflow-hidden rounded-card bg-ink-2">
            <SmartImage src="/images/security/armed-guards.jpg" alt="Armed guards" label="Guards" sizes="45vw" />
          </div>
          <div className="relative col-span-1 aspect-square overflow-hidden rounded-card bg-ink-2">
            <SmartImage src="/images/security/bouncers.jpg" alt="Event bouncers" label="Bouncers" sizes="45vw" />
          </div>
          <div className="relative col-span-2 aspect-[16/9] overflow-hidden rounded-card bg-ink-2">
            <SmartImage
              src="/images/security/close-protection.jpg"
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
        <h2 className="mx-auto max-w-2xl text-2xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
          Tell us your dates. We’ll send you what’s free tonight.
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ink/70 sm:text-base">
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
