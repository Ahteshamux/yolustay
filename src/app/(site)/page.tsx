import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { pageMetadata } from "@/lib/pageMetadata";
import {
  getCachedApartments,
  getCachedBuildings,
  getCachedFeaturedApartments,
  getCachedPosts,
} from "@/db/cached";
import type { ApartmentRow, BuildingRow, PostRow } from "@/db/schema";
import ApartmentCard from "@/components/ApartmentCard";
import CardGallery from "@/components/CardGallery";
import SmartImage from "@/components/SmartImage";
import { hasImage } from "@/data/imageManifest";
import { buildingDefaults, resolveImageAlt } from "@/lib/seo";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import WhatsAppButton from "@/components/WhatsAppButton";
import { BUSINESS_ID, site } from "@/data/site";
import FaqList from "@/components/FaqList";
import { homeFaqs } from "@/data/faqs";
import { ADVANCE_PERCENT } from "@/data/policies";
import RefundCards from "@/components/RefundCards";
import { guestReviews } from "@/data/reviews";
import { AREAS, inArea, type AreaKey } from "@/lib/areas";
import HeroSearch, { MobileSearchPill } from "@/components/HeroSearch";
import Icon, { type IconName } from "@/components/Icon";
import { GUEST_FAVOURITES } from "@/data/guestFavourites";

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

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata("/");
}

/** The cheaper row: every apartment under this nightly price. */
const BUDGET_PKR = 13_000;


export default async function HomePage() {
  const [featured, buildings, apartments, posts] = await Promise.all([
    getCachedFeaturedApartments(),
    getCachedBuildings(),
    getCachedApartments(),
    getCachedPosts(),
  ]);
  // Only buildings with something to book: "Opus" with no units led to an empty search.
  const buildingsWithInventory = buildings.filter((b) =>
    apartments.some((a) => a.buildingSlug === b.slug),
  );
  const buildingOf = (a: ApartmentRow) => buildings.find((b) => b.slug === a.buildingSlug);

  const handpicked = featured.slice(0, 6);
  const shown = new Set(handpicked.map((a) => a.slug));
  const favourites = [
    ...GUEST_FAVOURITES.map((slug) => apartments.find((a) => a.slug === slug)),
    ...apartments.filter((a) => a.badge),
    ...apartments,
  ]
    .filter((a): a is ApartmentRow => Boolean(a && !shown.has(a.slug)))
    .filter((a, i, list) => list.findIndex((b) => b.slug === a.slug) === i)
    .slice(0, 4);
  favourites.forEach((a) => shown.add(a.slug));

  const budgetAll = apartments.filter((a) => a.pricePkr > 0 && a.pricePkr < BUDGET_PKR);
  const budget = budgetAll.filter((a) => !shown.has(a.slug)).slice(0, 4);

  const pick = photoPicker(apartments);

  return (
    <>
      <Hero buildings={buildingsWithInventory} />

      <section className="section pt-10 sm:pt-16">
        <Heading
          title={
            <>
              Handpicked apartments<span className="max-sm:hidden"> in Lahore</span>
            </>
          }
          href="/apartments"
          linkLabel="Show all apartments"
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {handpicked.map((apartment, index) => (
            <div key={apartment.slug} className={index > 2 ? "hidden sm:block" : undefined}>
              <ApartmentCard
                apartment={apartment}
                building={buildingOf(apartment)}
                photoLoading={index < 3 ? "eager" : "lazy"}
              />
            </div>
          ))}
        </div>
        <Link href="/apartments" className="pill-link mt-5 w-full justify-center sm:hidden">
          Show all apartments
        </Link>
      </section>

      {favourites.length > 0 && (
        <CardRow
          title="Guest favourites"
          subtitle="The apartments our guests ask for again."
          href="/apartments"
          linkLabel="Show all apartments"
          apartments={favourites}
          buildingOf={buildingOf}
        />
      )}

      {budget.length > 0 && (
        <CardRow
          title={`Stays under PKR ${BUDGET_PKR.toLocaleString()} a night`}
          subtitle={`${budgetAll.length} apartments with the same housekeeping, backup power and security as every other stay.`}
          href="/apartments"
          linkLabel="Show all apartments"
          apartments={budget}
          buildingOf={buildingOf}
        />
      )}

      <Areas buildings={buildingsWithInventory} apartments={apartments} />
      <Buildings buildings={buildingsWithInventory} apartments={apartments} />
      <HowBookingWorks pick={pick} />
      <Included />
      <CancellationPolicy />
      <GuestReviews />
      <Guides posts={posts} />

      <section className="section py-10 sm:py-16">
        <div className="grid gap-6 lg:grid-cols-[1fr_2fr] lg:gap-16">
          <div>
            <h2 className="title-xl">Everything you need to know</h2>
            <Link href="/faq" className="pill-link mt-6">
              Visit the full FAQ
              <Icon name="arrow" direction="upRight" className="h-4 w-4" />
            </Link>
          </div>
          <FaqList faqs={homeFaqs} collapseAfter={5} group="home-faq" />
        </div>
      </section>

      <HomeJsonLd apartments={apartments} buildings={buildings} />

      <StickyWhatsApp
        message={`Hi ${site.name}! I'd like to book an apartment in Lahore. Can you share availability?`}
        cta="Book on WhatsApp"
      />
    </>
  );
}

/* ── Hero ─────────────────────────────────────────────────────────────── */

const HERO_IMAGE = "/images/home/hero-living-room.jpg";

/**
 * What the home page is, for search engines and AI agents: a page about the
 * business whose main content is the list of apartments. Each apartment uses
 * the same @id as the Apartment node on its own page, so the two join up.
 */
function HomeJsonLd({ apartments, buildings }: { apartments: ApartmentRow[]; buildings: BuildingRow[] }) {
  const listId = `${site.url}/#apartments`;
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebPage",
              "@id": `${site.url}/#webpage`,
              url: site.url,
              name: `${site.name} | ${site.tagline}`,
              description: site.description,
              inLanguage: "en-PK",
              isPartOf: { "@id": `${site.url}/#website` },
              about: { "@id": BUSINESS_ID },
              mainEntity: { "@id": listId },
            },
            {
              "@type": "ItemList",
              "@id": listId,
              name: "Apartments in Lahore",
              numberOfItems: apartments.length,
              itemListElement: apartments.map((a, index) => {
                const building = buildings.find((b) => b.slug === a.buildingSlug);
                const photo = a.images.find((src) => src.startsWith("http"));
                return {
                  "@type": "ListItem",
                  position: index + 1,
                  item: {
                    "@type": "Apartment",
                    "@id": `${site.url}/apartments/${a.slug}#accommodation`,
                    name: a.name,
                    url: `${site.url}/apartments/${a.slug}`,
                    ...(photo && { image: photo }),
                    numberOfBedrooms: a.bedrooms,
                    numberOfBathroomsTotal: a.bathrooms,
                    occupancy: { "@type": "QuantitativeValue", maxValue: a.guests },
                    ...(building && {
                      containedInPlace: {
                        "@type": "ApartmentComplex",
                        name: building.name,
                        url: `${site.url}/buildings/${building.slug}`,
                      },
                    }),
                  },
                };
              }),
            },
          ],
        }),
      }}
    />
  );
}

const CATEGORIES: { label: string; href: string; icon: IconName }[] = [
  { label: "All apartments", href: "/apartments", icon: "home" },
  { label: "Studios", href: "/studio-apartments-lahore", icon: "bed" },
  { label: "One bedroom", href: "/1-bedroom-apartments-lahore", icon: "building" },
  { label: "Two bedroom", href: "/2-bedroom-apartments-lahore", icon: "bed" },
  { label: "Family stays", href: "/family-apartments-lahore", icon: "user" },
  { label: "Weddings", href: "/wedding-group-apartments-lahore", icon: "calendar" },
  { label: "Near the airport", href: "/apartments-near-lahore-airport", icon: "airplane" },
  { label: "From abroad", href: "/apartments-for-overseas-pakistanis-lahore", icon: "globe" },
  { label: "Mall in building", href: "/buildings", icon: "bag" },
  { label: "DHA", href: "/apartments-in-dha-lahore", icon: "location" },
  { label: "Gulberg", href: "/apartments-in-gulberg-lahore", icon: "location" },
  { label: "Johar Town", href: "/apartments-in-johar-town-lahore", icon: "location" },
];

function Hero({ buildings }: { buildings: BuildingRow[] }) {
  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 pt-3 sm:px-6 lg:px-10 lg:pt-6">
      <div className="flex flex-col items-center text-center">
        {/*
          The keyword line is the h1, so the page still says what it is to
          Google; "Your second home" is the large brand line under it.
        */}
        <h1 className="text-[15px] font-normal leading-snug text-ink sm:text-lg">
          Luxury apartments in <strong className="font-bold">Lahore</strong>,
          <br className="sm:hidden" /> booked on WhatsApp.
        </h1>
        <p className="mt-1 text-[60px] font-normal leading-[1] tracking-[-0.05em] text-ink sm:text-[96px] lg:text-[120px]">
          Your second home
        </p>
      </div>

      {/* The photo clips itself, not the box around it, so the search popups can hang below the photo. */}
      <div className="relative z-20 mt-5 aspect-[350/219] sm:mt-8 lg:aspect-[1360/480]">
        <div className="absolute inset-0 overflow-hidden rounded-[28px] bg-paper-2 sm:rounded-[40px]">
          {hasImage(HERO_IMAGE) && (
            <Image
              src={HERO_IMAGE}
              alt="Bright open plan living room with a red armchair, dining table and tall windows"
              fill
              priority
              sizes="(max-width: 1440px) 100vw, 1360px"
              className="object-cover"
            />
          )}
        </div>
        <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 sm:inset-x-10">
          <div className="mx-auto max-w-md lg:hidden">
            <MobileSearchPill buildings={buildings} />
          </div>
          <div className="hidden justify-center lg:flex">
            <HeroSearch buildings={buildings} />
          </div>
        </div>
      </div>

      <nav aria-label="Browse apartments" className="mt-5 sm:mt-8">
        <ul className="rail -mx-4 gap-1 px-4 sm:mx-0 sm:px-0 lg:flex-wrap lg:justify-center lg:gap-0 xl:justify-between">
          {CATEGORIES.map((c) => (
            <li key={c.label} className="snap-start">
              <Link
                href={c.href}
                className="flex min-w-[92px] flex-col items-center gap-2 rounded-2xl px-3 py-3 lg:min-w-[72px] lg:px-2 text-[13px] font-medium text-muted transition hover:bg-subtle hover:text-ink"
              >
                <Icon name={c.icon} className="h-6 w-6 text-ink" />
                <span className="whitespace-nowrap">{c.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}

/* ── Shared pieces ───────────────────────────────────────────────────── */

function Heading({
  title,
  subtitle,
  href,
  linkLabel,
  external,
  dark,
}: {
  title: React.ReactNode;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
  external?: boolean;
  dark?: boolean;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-end sm:justify-between sm:gap-10">
      <div className="max-w-4xl">
        <h2 className={`title-xl ${dark ? "!text-white" : ""}`}>{title}</h2>
        {subtitle && (
          <p className={`mt-3 text-[15px] leading-relaxed sm:text-base ${dark ? "text-white/60" : "text-muted"}`}>
            {subtitle}
          </p>
        )}
      </div>
      {href && linkLabel && (
        <Link
          href={href}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="pill-link hidden shrink-0 sm:inline-flex"
        >
          {linkLabel}
          <Icon name="arrow" direction="upRight" className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

/** A row of four cards: a grid on desktop, a sideways rail on a phone. */
function CardRow({
  title,
  subtitle,
  href,
  linkLabel,
  apartments,
  buildingOf,
}: {
  title: string;
  subtitle: string;
  href: string;
  linkLabel: string;
  apartments: ApartmentRow[];
  buildingOf: (a: ApartmentRow) => BuildingRow | undefined;
}) {
  return (
    <section className="section pt-12 sm:pt-20">
      <Heading title={title} subtitle={subtitle} href={href} linkLabel={linkLabel} />
      <div className="rail -mx-4 px-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-4">
        {apartments.map((apartment) => (
          <div key={apartment.slug} className="w-[290px] shrink-0 snap-start sm:w-auto">
            <ApartmentCard
              apartment={apartment}
              building={buildingOf(apartment)}
              sizes="(max-width: 640px) 290px, (max-width: 1024px) 45vw, 290px"
            />
          </div>
        ))}
      </div>
    </section>
  );
}

type Photo = { src: string; alt: string; href: string };
type PickPhoto = (slug: string) => Photo | null;

/**
 * Hands out a different apartment's cover photo to each section, so the same
 * room never appears twice. Asks for a slug by name; if that apartment is gone
 * it falls back to the next unused one rather than leaving a hole.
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

/* ── Where in Lahore ─────────────────────────────────────────────────── */

const AREA_GUIDE: Record<AreaKey, { href: string; line: string; photos: string[] }> = {
  dha: {
    href: "/apartments-in-dha-lahore",
    line: "A mall in the building, and Gold Crest is 10 to 12 minutes from the airport.",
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
    <section className="section pt-12 sm:pt-20">
      <Heading
        title="Where in Lahore?"
        subtitle="Apartments in DHA, Gulberg and Johar Town, each area suited to a different kind of trip."
        href="/apartments-in-lahore"
        linkLabel="See all of Lahore"
      />
      <div className="rail -mx-4 px-4 md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0">
        {(Object.keys(AREAS) as AreaKey[]).map((key) => {
          const { buildings: inBuildings, units } = inArea(key, buildings, apartments);
          if (!units.length) return null;
          const guide = AREA_GUIDE[key];
          const chosen = guide.photos
            .map((slug) => units.find((u) => u.slug === slug))
            .filter((u): u is ApartmentRow => Boolean(u?.images[0]));
          const photos = [...chosen, ...units.filter((u) => u.images[0] && !chosen.includes(u))].slice(0, 5);
          return (
            <Link
              key={key}
              href={guide.href}
              draggable={false}
              className="group block w-[290px] shrink-0 snap-start rounded-3xl bg-white p-2 md:w-auto"
            >
              <div className="aspect-[4/3] overflow-hidden rounded-[18px] bg-paper-2">
                <CardGallery
                  images={photos.map((u) => u.images[0])}
                  alts={photos.map((u) => resolveImageAlt(u, 0, `${u.name} in ${AREAS[key].name}, Lahore`))}
                  alt={`Apartments in ${AREAS[key].name}, Lahore`}
                  label={AREAS[key].name}
                  sizes="(max-width: 768px) 290px, 400px"
                />
              </div>
              <div className="px-2.5 pb-3 pt-4">
                <h3 className="flex items-center justify-between text-lg font-semibold text-ink">
                  {AREAS[key].name}
                  <Icon name="arrow" direction="right" className="h-5 w-5 transition group-hover:translate-x-0.5" />
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{guide.line}</p>
                <p className="mt-2 text-sm font-semibold text-ink">
                  {units.length} apartments in {inBuildings.map((b) => b.name).join(", ")}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
      <Link href="/apartments-in-lahore" className="pill-link mt-5 w-full justify-center sm:hidden">
        See all of Lahore
      </Link>
    </section>
  );
}

/* ── Buildings ───────────────────────────────────────────────────────── */

function Buildings({ buildings, apartments }: { buildings: BuildingRow[]; apartments: ApartmentRow[] }) {
  return (
    <section className="section pt-12 sm:pt-20">
      <Heading title="Browse by building" href="/buildings" linkLabel="Show all buildings" />
      <div className="rail -mx-4 px-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-4">
        {buildings.map((building) => {
          const count = apartments.filter((a) => a.buildingSlug === building.slug).length;
          return (
            <Link
              key={building.slug}
              href={`/buildings/${building.slug}`}
              className="group block w-[200px] shrink-0 snap-start sm:w-auto"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-[22px] bg-subtle">
                <div className="absolute inset-0 transition duration-700 group-hover:scale-[1.03]">
                  <SmartImage
                    src={building.image}
                    alt={resolveImageAlt(building, 0, buildingDefaults(building).alt(0))}
                    label={building.name}
                    sizes="(max-width: 640px) 200px, 240px"
                  />
                </div>
              </div>
              <h3 className="mt-3 font-semibold text-ink">{building.name}</h3>
              <p className="mt-0.5 text-sm text-muted">
                {building.area}, {count} {count === 1 ? "apartment" : "apartments"}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

/* ── How booking works ───────────────────────────────────────────────── */

const BOOKING_IMAGE = "/images/home/booking-on-whatsapp.jpg";

function HowBookingWorks({ pick }: { pick: PickPhoto }) {
  const steps = [
    { title: "Send your dates", body: "Message us on WhatsApp. No form, no account and no booking fee." },
    { title: "Get photos and the final price", body: "We confirm what is free and what it costs in the same chat." },
    { title: `Pay ${ADVANCE_PERCENT}% to confirm`, body: `The advance is part of your stay price. You pay the remaining ${ADVANCE_PERCENT}% at check-in.` },
    { title: "Check in with your ID", body: "One CNIC or passport check at reception, and then the apartment is yours." },
  ];
  const fallback = hasImage(BOOKING_IMAGE) ? null : pick("zameen-aurum-1bhk-black-gold");

  return (
    <section className="section pt-12 sm:pt-20">
      <div className="grid gap-2 rounded-[32px] bg-white p-2 lg:grid-cols-[1fr_1.15fr] lg:gap-6 lg:p-3">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-paper-2 lg:aspect-auto lg:min-h-[520px]">
          {/* AI-generated illustration of booking. Never pair it with a review or present her as a real guest. */}
          {fallback ? (
            <SmartImage src={fallback.src} alt={fallback.alt} sizes="(max-width: 1024px) 100vw, 560px" />
          ) : (
            <SmartImage
              src={BOOKING_IMAGE}
              alt="A woman booking her stay on her phone, with apartment keys and a cup of chai on the table"
              sizes="(max-width: 1024px) 100vw, 560px"
            />
          )}
        </div>
        <div className="flex flex-col justify-center px-4 pb-6 pt-4 sm:px-8 lg:py-10 lg:pr-12">
          <h2 className="title-xl">How booking works</h2>
          <p className="mt-3 text-[15px] text-muted sm:text-base">Know exactly what you pay before you send any money.</p>
          <ol className="mt-8 grid gap-x-8 gap-y-7 sm:grid-cols-2">
            {steps.map((step, index) => (
              <li key={step.title}>
                <span className="text-[28px] font-normal leading-none tracking-[-0.03em] text-brand">{index + 1}</span>
                <h3 className="mt-3 font-semibold leading-snug text-ink">{step.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            <WhatsAppButton message={`Hi ${site.name}! I'd like to book an apartment. My dates are: `}>
              Book on WhatsApp
            </WhatsAppButton>
            <Link
              href="/how-booking-works"
              className="inline-flex min-h-11 items-center text-sm font-semibold text-ink underline underline-offset-4 hover:text-ink/70"
            >
              Read the full booking terms
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Included ────────────────────────────────────────────────────────── */

function Included() {
  const items: { icon: IconName; title: string; body: string }[] = [
    { icon: "home", title: "Daily housekeeping", body: "Cleaning, fresh linen and towels, included in the rate." },
    { icon: "bolt", title: "Backup power in every unit", body: "Generator and UPS cover, so the AC and Wi-Fi stay on." },
    { icon: "shieldCheck", title: "Building security", body: "CCTV, access control and guards on the residential floors." },
    { icon: "bell", title: "Reception, day and night", body: "Staffed desks and lift access at every hour, in every building." },
    { icon: "car", title: "Covered parking", body: "Secure basement or covered bays for your stay." },
    { icon: "bag", title: "Groceries and food", body: "Supermarkets and restaurants downstairs or a minute's walk away." },
    { icon: "chat", title: "Instant WhatsApp confirmation", body: "Know exactly what you pay before you send any money." },
    { icon: "wallet", title: "No booking fees", body: "We confirm what is free and what it costs in the same chat." },
  ];

  return (
    <section className="section pt-12 sm:pt-20">
      <Heading title="Included in every stay" />
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.title} className="rounded-3xl bg-white p-5 sm:p-7">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-paper-2 text-ink">
              <Icon name={item.icon} className="h-[22px] w-[22px]" />
            </span>
            <h3 className="mt-5 text-[15px] font-bold leading-snug text-ink sm:text-base">{item.title}</h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted sm:text-sm">{item.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── Cancellation ────────────────────────────────────────────────────── */

function CancellationPolicy() {
  return (
    <section className="section pt-12 sm:pt-20">
      <div className="grid gap-8 rounded-[32px] bg-ink p-6 sm:p-10 lg:grid-cols-[1fr_1.5fr] lg:items-center lg:gap-12 lg:p-14">
        <div>
          <h2 className="title-xl !text-white">If your plans change</h2>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/60 sm:text-base">
            Our cancellation policy is simple. Tell us in the same WhatsApp chat you booked in, and
            your refund depends only on when you let us know.
          </p>
        </div>
        <RefundCards tone="dark" />
      </div>
    </section>
  );
}

/* ── Reviews ─────────────────────────────────────────────────────────── */

function GuestReviews() {
  return (
    <section className="section pt-12 sm:pt-20">
      <Heading
        title="What guests say on Google"
        href={site.google.profile}
        linkLabel="Read all reviews on Google"
        external
      />
      <div className="rail -mx-4 px-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-4">
        {guestReviews.map((review) => (
          <figure
            key={review.name}
            className="flex w-[300px] shrink-0 snap-start flex-col rounded-3xl bg-white p-6 sm:w-auto sm:p-7"
          >
            <div className="flex gap-0.5 text-brand" role="img" aria-label="5 out of 5 stars">
              {[0, 1, 2, 3, 4].map((i) => (
                <Icon key={i} name="star" className="h-4 w-4" />
              ))}
            </div>
            <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-ink/80">{review.text}</blockquote>
            <figcaption className="mt-5">
              <span className="block text-[15px] font-bold text-ink">{review.name}</span>
              <span className="text-[13px] text-muted">
                {review.stayedAt ? `Stayed at ${review.stayedAt}` : "Google review"}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
      <a
        href={site.google.profile}
        target="_blank"
        rel="noopener noreferrer"
        className="pill-link mt-5 w-full justify-center sm:hidden"
      >
        Read all reviews on Google
      </a>
    </section>
  );
}

/* ── Guides ──────────────────────────────────────────────────────────── */

/** Arrival, area and price: what a guest reads before booking. Newest posts fill any gap. */
const HOME_GUIDES = [
  "landing-at-lahore-airport-getting-to-dha",
  "dha-phase-4-vs-5-vs-6-where-to-stay",
  "lahore-apartment-rates-per-night",
];

function Guides({ posts }: { posts: PostRow[] }) {
  const chosen = HOME_GUIDES.flatMap((slug) => posts.find((p) => p.slug === slug) ?? []);
  const guides = [...chosen, ...posts.filter((p) => !chosen.includes(p))].slice(0, 3);
  if (!guides.length) return null;

  return (
    <section className="section pt-12 sm:pt-20">
      <Heading
        title="Lahore guides"
        subtitle="What things cost, which area to pick and what to expect when you land."
        href="/blog"
        linkLabel="See all guides"
      />
      <div className="rail -mx-4 px-4 md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0">
        {guides.map((post) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            draggable={false}
            className="group block w-[290px] shrink-0 snap-start rounded-3xl bg-white p-2 md:w-auto"
          >
            {post.coverImage && (
              <div className="relative aspect-[16/10] overflow-hidden rounded-[18px] bg-paper-2">
                <SmartImage
                  src={post.coverImage}
                  alt={post.imageAlts?.[0] ?? ""}
                  sizes="(max-width: 768px) 290px, 400px"
                  className="transition duration-500 group-hover:scale-105"
                />
              </div>
            )}
            <div className="px-2.5 pb-3 pt-4">
              <h3 className="text-lg font-semibold leading-snug text-ink">{post.title}</h3>
              <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">{post.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
      <Link href="/blog" className="pill-link mt-5 w-full justify-center sm:hidden">
        See all guides
      </Link>
    </section>
  );
}
