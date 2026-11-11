import type { Metadata } from "next";
import { pageMetadata } from "@/lib/pageMetadata";
import {
  getCachedApartments,
  getCachedBuildings,
  getCachedFeaturedApartments,
} from "@/db/cached";
import type { ApartmentRow, BuildingRow } from "@/db/schema";
import ApartmentCard from "@/components/ApartmentCard";
import CardGallery from "@/components/CardGallery";
import SmartImage from "@/components/SmartImage";
import { hasImage } from "@/data/imageManifest";
import { resolveImageAlt } from "@/lib/seo";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import WhatsAppButton from "@/components/WhatsAppButton";
import { site } from "@/data/site";
import Link from "next/link";
import FaqList from "@/components/FaqList";
import { homeFaqs } from "@/data/faqs";
import { ADVANCE_PERCENT } from "@/data/policies";
import BuildingLink from "@/components/BuildingLink";
import RefundCards from "@/components/RefundCards";
import { guestReviews } from "@/data/reviews";
import { AREAS, inArea, type AreaKey } from "@/lib/areas";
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
  const [featured, buildings, apartments] = await Promise.all([
    getCachedFeaturedApartments(),
    getCachedBuildings(),
    getCachedApartments(),
  ]);
  const buildingsWithInventory = buildings.filter((b) =>
    apartments.some((a) => a.buildingSlug === b.slug),
  );
  const pick = photoPicker(apartments);

  return (
    <>
      {/* Only buildings with something to book: "Opus" with no units led to an empty search. */}
      <Hero buildings={buildingsWithInventory} />
      <TrustStrip />

      {/* Featured apartments */}
      <section className="section py-10 sm:py-20">
        <Heading
          title={
            <>
              Handpicked apartments<span className="max-sm:hidden"> in Lahore</span>
            </>
          }
          href="/apartments"
          linkLabel="Show all apartments"
          linkOnPhone={false}
        />
        <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-3">
          {featured.slice(0, 6).map((apartment, index) => (
            // Four on a phone: six full-width cards is a long way to the next section.
            <div key={apartment.slug} className={index > 3 ? "hidden sm:block" : undefined}>
              <ApartmentCard
                apartment={apartment}
                building={buildings.find((b) => b.slug === apartment.buildingSlug)}
                // Below the hero: fetch the first row early, but leave high
                // priority to the hero photo.
                photoLoading={index < 3 ? "eager" : "lazy"}
              />
            </div>
          ))}
        </div>
        <Link
          href="/apartments"
          className="mt-6 flex min-h-12 items-center justify-center rounded-2xl bg-cool text-sm font-semibold text-ink sm:hidden"
        >
          Show all apartments
        </Link>
      </section>

      <Areas buildings={buildingsWithInventory} apartments={apartments} />
      <Buildings buildings={buildingsWithInventory} apartments={apartments} />
      <HowBookingWorks pick={pick} />
      <GuestReviews />
      <Included pick={pick} />

      {/* FAQ */}
      <section className="section py-10 sm:py-20">
        <div className="grid gap-2 lg:grid-cols-[1fr_2fr] lg:gap-16">
          <Heading title="Everything you need to know" href="/faq" linkLabel="Visit the full FAQ" stacked />
          <FaqList faqs={homeFaqs} collapseAfter={5} group="home-faq" />
        </div>
      </section>

      <Gallery pick={pick} />
      <FinalCta />
      <CancellationPolicy />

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
    <section className="relative overflow-hidden bg-paper pt-8 pb-5 sm:pt-16 sm:pb-16 md:pb-20">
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
    "Full refund 24 hours before check-in",
  ];
  // Three facts a phone visitor can take in at a glance. The hero line above
  // already covers housekeeping and backup power.
  const phoneItems = [
    { label: "No booking fee", icon: "M3 7a2 2 0 0 1 2-2h13v4M3 7v10a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2ZM16 14h.01" },
    { label: "Instant confirmation", icon: "M21 12a8 8 0 0 1-11.600 7.100L4 20l1-5A8 8 0 1 1 21 12ZM9 12l2 2 4-4" },
    { label: "Refund 24h before", icon: "M3 12a9 9 0 1 0 3-6.700L3 8M3 3v5h5" },
  ];
  return (
    <>
      <ul className="section grid grid-cols-3 gap-2 sm:hidden">
        {phoneItems.map((item) => (
          <li key={item.label} className="rounded-2xl bg-cool px-2.5 py-3 text-center">
            <svg viewBox="0 0 24 24" className="mx-auto h-5 w-5 text-ink" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d={item.icon} />
            </svg>
            <p className="mt-1.5 text-[13px] font-medium leading-tight text-ink">{item.label}</p>
          </li>
        ))}
      </ul>

      <div className="hidden bg-brand sm:block">
        <div className="section flex flex-wrap justify-center gap-x-5 gap-y-1.5 py-3 text-sm font-semibold text-white lg:flex-nowrap lg:justify-between lg:text-[13px]">
          {items.map((item) => (
            <span key={item} className="flex items-center gap-2">
              <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
                <path d="m5 13 4 4L19 7" />
              </svg>
              {item}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}

/* The sections below share one quiet language: white page, words under photos, no boxes. */

function Heading({
  title,
  subtitle,
  href,
  linkLabel,
  stacked,
  external,
  linkOnPhone = true,
}: {
  title: React.ReactNode;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
  /** Keeps the link under the title, for a heading that sits in a narrow column. */
  stacked?: boolean;
  /** The link leaves the site, so it opens in a new tab. */
  external?: boolean;
  /** Off when the page puts its own button below the content on a phone. */
  linkOnPhone?: boolean;
}) {
  return (
    <div className={`mb-6 flex flex-col gap-1 sm:mb-10 ${stacked ? "" : "sm:flex-row sm:items-end sm:justify-between sm:gap-10"}`}>
      <div className="max-w-2xl">
        <h2 className="text-2xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl">{title}</h2>
        {subtitle && <p className="mt-2 text-sm leading-relaxed text-ink/60 sm:text-base">{subtitle}</p>}
      </div>
      {href && linkLabel && (
        <Link
          href={href}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className={`min-h-11 shrink-0 items-center self-start text-sm font-semibold text-ink underline underline-offset-4 hover:text-ink/70 sm:inline-flex sm:self-auto ${linkOnPhone ? "inline-flex" : "hidden"}`}
        >
          {linkLabel}
        </Link>
      )}
    </div>
  );
}

type Photo = { src: string; alt: string; href: string };
type PickPhoto = (slug: string) => Photo | null;

/**
 * Real apartment photos for the home page sections, each used once. A listing
 * that comes off the site is replaced by the next unused one, so removing an
 * apartment in the admin never leaves a hole.
 */
function photoPicker(apartments: ApartmentRow[]): PickPhoto {
  const withPhotos = apartments.filter((a) => a.images[0]);
  const used = new Set<string>();
  return (slug) => {
    const apartment =
      withPhotos.find((a) => a.slug === slug && !used.has(a.slug)) ??
      withPhotos.find((a) => !used.has(a.slug));
    if (!apartment) return null;
    used.add(apartment.slug);
    return {
      src: apartment.images[0],
      alt: resolveImageAlt(apartment, 0, `${apartment.name} in Lahore`),
      href: `/apartments/${apartment.slug}`,
    };
  };
}

function PhotoFill({ photo, sizes }: { photo: Photo | null; sizes: string }) {
  if (!photo) return null;
  return <SmartImage src={photo.src} alt={photo.alt} sizes={sizes} className="object-cover" />;
}

function Gallery({ pick }: { pick: PickPhoto }) {
  const tiles = [
    {
      photo: pick("studio-apartment-park-house-gulberg"),
      place: "col-span-2 aspect-[4/3] lg:col-span-1 lg:row-span-2 lg:aspect-auto",
      sizes: "(max-width: 1024px) 100vw, 370px",
    },
    {
      photo: pick("1bhk-penta-square"),
      place: "aspect-square lg:col-start-2 lg:row-start-1 lg:aspect-auto",
      sizes: "(max-width: 1024px) 50vw, 370px",
    },
    {
      photo: pick("gold-crest-1bhk-dark-theme"),
      place: "aspect-square lg:col-start-2 lg:row-start-2 lg:aspect-auto",
      sizes: "(max-width: 1024px) 50vw, 370px",
    },
    {
      photo: pick("park-house-silver-leaf-one-bed"),
      place: "col-span-2 aspect-[4/3] lg:col-span-1 lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:aspect-auto",
      sizes: "(max-width: 1024px) 100vw, 370px",
    },
  ];

  return (
    <section className="section py-10 sm:py-20">
      <div className="mb-8 grid gap-5 sm:mb-10 lg:grid-cols-2 lg:items-start lg:gap-16">
        <h2 className="text-3xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-5xl">
          See inside our apartments
        </h2>
        <div>
          <p className="max-w-lg text-sm leading-relaxed text-ink/65 sm:text-base">
            Every photo is one of our own private apartments in Lahore. Open any of them to see the
            full gallery and the price per night.
          </p>
          <Link
            href="/apartments"
            className="group mt-5 inline-flex items-center gap-3 rounded-full border border-ink/25 py-1.5 pl-5 pr-1.5 text-sm font-medium text-ink transition hover:border-ink"
          >
            View all apartments
            <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-white transition group-hover:bg-brand">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.25" aria-hidden>
                <path d="M7 17 17 7M8 7h9v9" />
              </svg>
            </span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:h-[680px] lg:grid-cols-3 lg:grid-rows-2">
        {tiles.map(
          ({ photo, place, sizes }) =>
            photo && (
              <Link
                key={photo.href}
                href={photo.href}
                className={`group relative block overflow-hidden rounded-2xl bg-paper-2 ${place}`}
              >
                <div className="absolute inset-0 transition duration-700 group-hover:scale-[1.03]">
                  <PhotoFill photo={photo} sizes={sizes} />
                </div>
              </Link>
            ),
        )}
      </div>
    </section>
  );
}

const AREA_GUIDE: Record<AreaKey, { href: string; line: string; photos: string[] }> = {
  dha: {
    href: "/apartments-in-dha-lahore",
    line: "A mall in the building, and Gold Crest is 15 minutes at most from the airport.",
    photos: [
      "gold-crest-1bhk-forest-green",
      "penta-square-one-bed-apartment-dha",
      "gold-crest-1bhk-blue",
      "gold-crest-2bhk-champagne",
      "gold-crest-1bhk-balcony",
    ],
  },
  gulberg: {
    href: "/apartments-in-gulberg-lahore",
    line: "Restaurants, shopping and meetings near Main Boulevard and Liberty Market.",
    photos: [
      "zameen-aurum-1bhk-panelled",
      "park-house-taupe-one-bed",
      "indigo-one-bed",
      "park-house-hexagon-one-bed",
      "1bhk-zameen-aurum",
    ],
  },
  "johar-town": {
    href: "/apartments-in-johar-town-lahore",
    line: "Close to the Expo Centre, Emporium Mall and the hospitals along Khayaban-e-Firdousi.",
    photos: [
      "zameen-opal-1bhk-walnut",
      "zameen-opal-2bhk-opal-nest",
      "zameen-opal-studio-apartment-cozy-vibe",
      "zameen-opal-apartment-2bhk-opal-haven",
      "zameen-opal-1bhk-opal-vista",
    ],
  },
};

function Areas({ buildings, apartments }: { buildings: BuildingRow[]; apartments: ApartmentRow[] }) {
  return (
    <section className="section py-10 sm:py-20">
      <Heading
        title="Where in Lahore?"
        subtitle="Apartments in DHA, Gulberg and Johar Town, each area suited to a different kind of trip."
      />
      <div className="grid gap-x-6 gap-y-10 md:grid-cols-3">
        {(Object.keys(AREAS) as AreaKey[]).map((key) => {
          const { buildings: inBuildings, units } = inArea(key, buildings, apartments);
          if (!units.length) return null;
          const guide = AREA_GUIDE[key];
          // The chosen photos first, then any other listing in the area, so the
          // card still fills if one of them comes off the site.
          const chosen = guide.photos
            .map((slug) => units.find((u) => u.slug === slug))
            .filter((u): u is ApartmentRow => Boolean(u?.images[0]));
          const shown = [...chosen, ...units.filter((u) => u.images[0] && !chosen.includes(u))].slice(0, 5);
          return (
            <Link key={key} href={guide.href} draggable={false} className="group block">
              <div className="aspect-square overflow-hidden rounded-2xl bg-paper-2">
                <CardGallery
                  images={shown.map((u) => u.images[0])}
                  alts={shown.map((u) => resolveImageAlt(u, 0, `${u.name} in ${AREAS[key].name}, Lahore`))}
                  alt={`Apartments in ${AREAS[key].name}, Lahore`}
                  label={AREAS[key].name}
                  sizes="(max-width: 1024px) 100vw, 370px"
                />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-ink group-hover:underline group-hover:underline-offset-4">
                {AREAS[key].name}
              </h3>
              <p className="mt-1 text-[15px] leading-relaxed text-ink/60">{guide.line}</p>
              <p className="mt-1 text-[15px] text-ink/60">
                {units.length} apartments in {inBuildings.map((b) => b.name).join(", ")}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function Buildings({ buildings, apartments }: { buildings: BuildingRow[]; apartments: ApartmentRow[] }) {
  return (
    <section className="section py-10 sm:py-20">
      <Heading title="Browse by building" href="/buildings" linkLabel="Show all buildings" />
      {/* A plain list rather than a sideways rail: every building is one tap away on a phone. */}
      <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2 sm:gap-y-5 lg:grid-cols-3">
        {buildings.map((building) => {
          const count = apartments.filter((a) => a.buildingSlug === building.slug).length;
          return (
            <BuildingLink
              key={building.slug}
              building={building}
              detail={`${building.area}, ${count} ${count === 1 ? "apartment" : "apartments"}`}
            />
          );
        })}
      </div>
    </section>
  );
}

const BOOKING_IMAGE = "/images/home/booking-on-whatsapp.jpg";

function HowBookingWorks({ pick }: { pick: PickPhoto }) {
  const steps = [
    { title: "Send your dates", body: "Message us on WhatsApp. No form, no account and no booking fee." },
    { title: "Get photos and the final price", body: "We confirm what is free and what it costs in the same chat." },
    { title: `Pay ${ADVANCE_PERCENT}% to confirm`, body: `The advance is part of your stay price. You pay the remaining ${ADVANCE_PERCENT}% at check-in.` },
    { title: "Check in with your ID", body: "One CNIC or passport check at reception, and then the apartment is yours." },
  ];

  return (
    <section className="section py-10 sm:py-20">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
        <div>
          <Heading title="How booking works" subtitle="Know exactly what you pay before you send any money." />
          <ol className="space-y-7">
            {steps.map((step, index) => (
              <li key={step.title} className="flex gap-5">
                <span className="w-5 shrink-0 text-lg font-semibold text-ink">{index + 1}</span>
                <div>
                  <h3 className="text-lg font-semibold leading-snug text-ink">{step.title}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-ink/60">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link
            href="/how-booking-works"
            className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold text-ink underline underline-offset-4 hover:text-ink/70"
          >
            Read the full booking terms
          </Link>
        </div>
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-paper-2">
          {/* AI-generated illustration of booking. Never pair it with a review or present her as a real guest. */}
          {hasImage(BOOKING_IMAGE) ? (
            <SmartImage src={BOOKING_IMAGE} alt="A woman booking her stay on her phone, with apartment keys and a cup of chai on the table" sizes="(max-width: 1024px) 100vw, 540px" />
          ) : (
            <PhotoFill photo={pick("zameen-aurum-1bhk-black-gold")} sizes="(max-width: 1024px) 100vw, 540px" />
          )}
        </div>
      </div>
    </section>
  );
}

function CancellationPolicy() {
  return (
    <section className="section py-10 sm:py-20">
      <Heading
        title="If your plans change"
        subtitle="Our cancellation policy is simple. Tell us in the same WhatsApp chat you booked in, and your refund depends only on when you let us know."
      />
      <RefundCards />
    </section>
  );
}

function GuestReviews() {
  const [lead, ...others] = guestReviews;
  const stars = (
    <div className="text-sm tracking-wider text-brand" role="img" aria-label="5 out of 5 stars">
      <span aria-hidden>★★★★★</span>
    </div>
  );

  return (
    <section className="section py-10 sm:py-20">
      <Heading title="What guests say on Google" href={site.google.profile} linkLabel="Read all reviews on Google" external />
      <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
        {/* One guest told large, in their own words, so this reads as a story rather than a row of cards. */}
        <figure>
          {stars}
          <blockquote className="mt-4 text-xl font-medium leading-snug tracking-tight text-ink sm:text-3xl">
            {lead.text}
          </blockquote>
          <figcaption className="mt-5 text-[15px] text-ink/60">
            <span className="font-semibold text-ink">{lead.name}</span>
            {lead.stayedAt && <>, stayed at {lead.stayedAt}</>}
          </figcaption>
        </figure>
        <div className="space-y-8">
          {others.map((review) => (
            <figure key={review.name}>
              {stars}
              <blockquote className="mt-2.5 text-[15px] leading-relaxed text-ink/75">{review.text}</blockquote>
              <figcaption className="mt-2.5 text-[15px] font-semibold text-ink">{review.name}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

const INCLUDED_ICONS = {
  bed: "M3 19v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5M3 17h18M5 12V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v5M9 12V9.500h6V12",
  bell: "M4 17h16M6 17a6 6 0 0 1 12 0M12 11V8M10 8h4M3 20h18",
  bolt: "M13 3 6 13.500h5L10 21l7-10.500h-5L13 3Z",
  car: "M5 17h14M4 13l2-6a2 2 0 0 1 1.900-1.400h8.200A2 2 0 0 1 18 7l2 6M4 13h16v4H4v-4ZM6 17v2M18 17v2M7.500 15h.01M16.500 15h.01",
  shield: "M12 3 5 6v5.500c0 4.400 3 7.700 7 9.500 4-1.800 7-5.100 7-9.500V6l-7-3Z",
  bag: "M6 8h12l1 12H5L6 8ZM9 8V6.500a3 3 0 0 1 6 0V8",
} as const;

function Included({ pick }: { pick: PickPhoto }) {
  const items = [
    { icon: "bed", title: "Daily housekeeping", body: "Cleaning, fresh linen and towels, included in the rate." },
    { icon: "bell", title: "Reception, day and night", body: "Staffed desks and lift access at every hour, in every building." },
    { icon: "bolt", title: "Backup power", body: "Generator and UPS cover, so the AC and Wi-Fi stay on." },
    { icon: "car", title: "Covered parking", body: "Secure basement or covered bays for your stay." },
    { icon: "shield", title: "Building security", body: "CCTV, access control and guards on the residential floors." },
    { icon: "bag", title: "Groceries and food", body: "Supermarkets and restaurants downstairs or a minute's walk away." },
  ] as const;

  return (
    <section className="section py-10 sm:py-20">
      <Heading title="Included in every stay" />
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
        <div className="relative aspect-[3/2] overflow-hidden rounded-2xl bg-paper-2">
          <PhotoFill photo={pick("indigo-one-bed")} sizes="(max-width: 640px) 100vw, 560px" />
        </div>
        <div className="relative hidden aspect-[3/2] overflow-hidden rounded-2xl bg-paper-2 sm:block">
          <PhotoFill photo={pick("park-house-one-1bhk-cozy-flat-gulberg")} sizes="560px" />
        </div>
      </div>
      <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8 sm:mt-12 lg:grid-cols-3 lg:gap-x-12 lg:gap-y-10">
        {items.map((item) => (
          <div key={item.title}>
            <svg viewBox="0 0 24 24" className="h-7 w-7 text-ink" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d={INCLUDED_ICONS[item.icon]} />
            </svg>
            <h3 className="mt-3 font-semibold leading-snug text-ink">{item.title}</h3>
            <p className="mt-1 text-[15px] leading-relaxed text-ink/60">{item.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="section py-10 sm:py-20">
      <div className="rounded-card bg-brand px-6 py-12 text-center sm:px-12 sm:py-16">
        <h2 className="mx-auto max-w-2xl text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
          Tell us your dates. We’ll send you what’s free tonight
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white sm:text-base">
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
