import type { Metadata } from "next";
import {
  getCachedApartmentBySlug,
  getCachedApartments,
  getCachedBuildingBySlug,
  getCachedBuildings,
} from "@/db/cached";
import Link from "next/link";
import { splitNearby } from "@/lib/nearby";
import { notFound } from "next/navigation";
import ApartmentCard from "@/components/ApartmentCard";
import FaqList from "@/components/FaqList";
import Gallery from "@/components/Gallery";
import ReadMore from "@/components/ReadMore";
import ShowMore from "@/components/ShowMore";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import { RefCode } from "@/components/WhatsAppRef";
import { listingRefCode } from "@/lib/whatsappRef";
import { WhatsAppIcon } from "@/components/WhatsAppButton";
import BookingCard from "@/components/BookingCard";
import BuildingMap from "@/components/BuildingMap";
import Icon, { type IconName } from "@/components/Icon";
import { APARTMENT_HIGHLIGHTS } from "@/data/highlights";
import { GUEST_FAVOURITES } from "@/data/guestFavourites";
import BuildingDisclaimer from "@/components/BuildingDisclaimer";
import { apartmentDetailFaqs } from "@/data/faqs";
import { bedroomLabel } from "@/lib/format";
import {
  apartmentDefaults,
  resolveH1,
  resolveImageAlt,
  resolveSeoDescription,
  resolveTitleMetadata,
} from "@/lib/seo";
import { slugsForPrerender } from "@/lib/prerender";
import { BUSINESS_ID, site, waLink } from "@/data/site";
import { ogBase } from "@/lib/pageMetadata";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 60;

/**
 * Pre-renders the apartments that exist at build time. Anything added later
 * through the admin renders on first visit and is then cached — no rebuild
 * needed to publish a new listing.
 */
export async function generateStaticParams() {
  const rows = await slugsForPrerender("apartments", getCachedApartments);
  return rows.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const apartment = await getCachedApartmentBySlug(slug);
  if (!apartment) return {};
  const building = await getCachedBuildingBySlug(apartment.buildingSlug);

  // Whatever was written in the admin's SEO panel wins; anything left empty
  // falls back to the same string the panel previewed in grey.
  const defaults = seoDefaultsFor(apartment, building);
  const description = resolveSeoDescription(apartment, defaults.description);

  return {
    title: resolveTitleMetadata(apartment, defaults.title),
    description,
    alternates: { canonical: `/apartments/${apartment.slug}` },
    openGraph: {
      ...ogBase(`/apartments/${apartment.slug}`),
      title: resolveTitleMetadata(
        apartment,
        building ? `${apartment.name} | ${building.name}, Lahore` : `${apartment.name} | Lahore`,
      ),
      description,
      images: apartment.images.slice(0, 1).map((url) => ({
        url,
        alt: apartment.imageAlts?.[0] || apartment.name,
      })),
    },
  };
}

/**
 * The defaults for this apartment, shared by the metadata above and the page
 * below so the two can never drift apart.
 */
function seoDefaultsFor(
  apartment: { name: string; summary: string; bedrooms: number },
  building: { name: string; area: string } | undefined,
) {
  return apartmentDefaults({
    name: apartment.name,
    summary: apartment.summary,
    bedroomLabel: bedroomLabel(apartment.bedrooms),
    buildingName: building?.name ?? "",
    buildingArea: building?.area ?? "",
  });
}

export default async function ApartmentPage({ params }: Props) {
  const { slug } = await params;
  const apartment = await getCachedApartmentBySlug(slug);
  if (!apartment) notFound();

  const [building, apartments, buildings] = await Promise.all([
    getCachedBuildingBySlug(apartment.buildingSlug),
    getCachedApartments(),
    getCachedBuildings(),
  ]);

  const bookingHead =
    `Hi ${site.name}! I'd like to book the "${apartment.name}"` +
    (building ? ` at ${building.name}, ${building.area}` : "") +
    ` (PKR ${apartment.pricePkr.toLocaleString()}/night).`;
  const bookingMessage = `${bookingHead}\nCheck-in: \nCheck-out: \nGuests: `;

  const similar = apartments
    .filter((a) => a.slug !== apartment.slug)
    .sort((a, b) => {
      const score = (x: typeof apartment) =>
        (x.buildingSlug === apartment.buildingSlug ? 2 : 0) +
        (x.bedrooms === apartment.bedrooms ? 1 : 0);
      return score(b) - score(a);
    })
    .slice(0, 3);

  const highlights = APARTMENT_HIGHLIGHTS[apartment.slug] ?? [];
  const favourite = GUEST_FAVOURITES.includes(apartment.slug);
  const specs: { icon: IconName; label: string }[] = [
    { icon: "bed", label: apartment.bedrooms === 0 ? "Studio" : `${apartment.bedrooms} bedroom${apartment.bedrooms > 1 ? "s" : ""}` },
    { icon: "bath", label: `${apartment.bathrooms} bathroom${apartment.bathrooms > 1 ? "s" : ""}` },
    { icon: "user", label: `Up to ${apartment.guests} guests` },
    // Floor area isn't recorded for every listing yet, and "0 sq ft"
    // reads as a broken page, so it is left out rather than printed.
    ...(apartment.area > 0 ? [{ icon: "area" as const, label: `${apartment.area.toLocaleString()} sq ft` }] : []),
  ];
  const nearby = (building?.nearby ?? []).map(splitNearby);
  const askMessage = `Hi ${site.name}! Is the "${apartment.name}"${building ? ` at ${building.name}` : ""} available? I'd like to ask a few questions first.`;
  // Draft wording, waiting on the owner's OK before launch (Google Ads rule:
  // new pre-filled WhatsApp messages are approved first).
  const quickQuestions = [
    "Is it free on my dates?",
    "Can I check in early?",
    "Is parking included?",
    "How far is the airport?",
  ];

  return (
    <>
      <RefCode code={listingRefCode(building?.name, apartment.bedrooms)} />

      <div className="section flex flex-col pt-2 lg:pt-4">
        {/* Breadcrumb: the phone layout opens on the photo, and the schema below still carries it. */}
        <nav aria-label="Breadcrumb" className="hidden items-center justify-between gap-4 pb-6 sm:flex">
          <ol className="flex min-w-0 flex-wrap items-center gap-2 text-sm font-medium text-muted">
            <Crumb href="/">Home</Crumb>
            <Sep />
            <Crumb href="/apartments">Apartments</Crumb>
            <Sep />
            {building && (
              <>
                <Crumb href={`/buildings/${building.slug}`}>{building.name}</Crumb>
                <Sep />
              </>
            )}
            <li aria-current="page" className="truncate font-semibold text-ink">
              {apartment.name}
            </li>
          </ol>
          <Link href="/apartments" className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-ink hover:underline">
            <Icon name="arrow" direction="left" className="h-4 w-4" />
            Back to apartments
          </Link>
        </nav>

        {/* Title. On a phone it comes after the photos. */}
        <div className="mt-6 flex flex-col gap-4 lg:mt-0 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-[34px] font-normal leading-[1.1] tracking-[-0.03em] text-ink lg:text-[56px] lg:leading-[1.08]">
              {resolveH1(apartment, apartment.name)}
            </h1>
            <p className="mt-2.5 flex items-center gap-1.5 text-[15px] font-medium text-muted lg:text-base">
              <Icon name="location" className="h-[18px] w-[18px] shrink-0" />
              {building ? `${building.name}, ${building.area}, ${building.city}` : "Lahore"}
            </p>
          </div>
          <ul className="flex shrink-0 flex-wrap gap-2">
            {favourite && (
              <li className="flex items-center gap-2 rounded-full bg-white py-2.5 pl-3.5 pr-4 text-sm font-semibold text-ink">
                <Icon name="star" className="h-[18px] w-[18px] text-brand" />
                Guest favourite
              </li>
            )}
            <li className="flex items-center gap-2 rounded-full bg-white py-2.5 pl-3.5 pr-4 text-sm font-semibold text-ink">
              <Icon name="chat" className="h-[18px] w-[18px]" />
              Replies in 5 min
            </li>
          </ul>
        </div>

        <div className="max-lg:order-first lg:mt-6">
          {/* A listing with no photos yet still needs one placeholder frame. */}
          <Gallery
            images={apartment.images.length ? apartment.images : [""]}
            alt={apartment.name}
            alts={apartment.images.map((_, i) =>
              resolveImageAlt(apartment, i, seoDefaultsFor(apartment, building).alt(i)),
            )}
          />
        </div>
      </div>

      {highlights.length > 0 && (
        <section className="section mt-10 lg:mt-12">
          <h2 className="title-md">Why guests pick this one</h2>
          <div className="rail -mx-4 mt-5 px-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-4">
            {highlights.map((h) => (
              <div key={h.title} className="w-[250px] shrink-0 snap-start rounded-[20px] bg-white p-6 sm:w-auto">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-cream text-brand">
                  <Icon name={h.icon} className="h-[22px] w-[22px]" />
                </span>
                <h3 className="mt-5 font-bold text-ink">{h.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{h.body}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/*
        Phone order: specs, the price card, then the details.
        Desktop: details on the left, the booking card sticky on the right.
      */}
      <div className="section mt-8 grid gap-x-12 gap-y-10 lg:mt-12 lg:grid-cols-[minmax(0,1fr)_400px]">
        <ul className="grid grid-cols-2 gap-1 self-start rounded-[20px] bg-white p-2 sm:grid-cols-4 lg:col-start-1 lg:row-start-1">
          {specs.map((spec) => (
            <li key={spec.label} className="flex items-center gap-2.5 px-3 py-3 text-[15px] font-semibold text-ink sm:justify-center">
              <Icon name={spec.icon} className="h-[22px] w-[22px] shrink-0" />
              {spec.label}
            </li>
          ))}
        </ul>

        <aside className="lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          <BookingCard
            pricePkr={apartment.pricePkr}
            priceUsd={apartment.priceUsd}
            maxGuests={apartment.guests}
            messageHead={bookingHead}
            askMessage={askMessage}
            perks={[
              "Instant confirmation on WhatsApp",
              "No booking fee, no deposit on standard stays",
              "Full refund if you cancel 24 hours or more before check-in",
              "Check-in after 1 PM, check-out before 11:59 AM",
            ]}
          />
          <p className="mt-3 rounded-[20px] bg-white px-5 py-4 text-sm leading-relaxed text-muted">
            <span className="font-semibold text-ink">Staying longer?</span> Stay as long as the apartment is
            free, at the same nightly rate.
          </p>
        </aside>

        <div className="min-w-0 space-y-12 lg:col-start-1 lg:row-start-2">
          {/*
            Both sections are dropped when they have nothing in them. A heading
            reading "About this apartment" with an empty space under it is worse
            than no heading: a visitor reads it as a broken page, and a crawler
            counts the words on it, of which there are none.
          */}
          {apartment.description.trim() && (
            <section>
              <h2 className="title-md">About this apartment</h2>
              <ReadMore long={apartment.description.length > 450}>
                {/* A blank line in the admin starts a new paragraph. */}
                {apartment.description
                  .split(/\n\s*\n/)
                  .map((para) => para.trim())
                  .filter(Boolean)
                  .map((para, i) => (
                    <p key={i} className="mt-4 text-[15px] leading-[1.65] text-muted sm:text-base">
                      {para}
                    </p>
                  ))}
              </ReadMore>
            </section>
          )}

          {apartment.amenities.length > 0 && (
            <section>
              <h2 className="title-md">What’s included</h2>
              <div className="mt-5 rounded-3xl bg-white px-5 py-3 sm:px-6">
                <ShowMore
                  initial={6}
                  label={`Show all ${apartment.amenities.length} amenities`}
                  className="grid sm:grid-cols-2 sm:gap-x-8"
                >
                  {apartment.amenities.map((a) => (
                    <p key={a} className="flex items-center gap-3 py-3 text-[15px] font-medium text-ink">
                      <Icon name="tick" className="h-5 w-5 shrink-0" />
                      {a}
                    </p>
                  ))}
                </ShowMore>
              </div>
            </section>
          )}

          <section>
            <h2 className="title-md">Check-in and house rules</h2>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              {[
                ["Check-in", "After 1 PM"],
                ["Check-out", "Before 11:59 AM"],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-col gap-3 rounded-[20px] bg-white p-4 sm:flex-row sm:items-center sm:p-5">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-paper-2">
                    <Icon name="calendar" className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block text-[13px] font-medium text-muted">{label}</span>
                    <span className="block text-base font-bold text-ink sm:text-lg">{value}</span>
                  </span>
                </div>
              ))}
            </div>
            <ul className="mt-2.5 space-y-3 rounded-[20px] bg-white px-5 py-5 sm:px-6">
              {[
                "A CNIC or passport at check-in, original or a clear copy",
                "No booking fee, no deposit on standard stays",
                "Full refund if you cancel 24 hours or more before check-in",
                "One night is the minimum stay",
              ].map((rule) => (
                <li key={rule} className="flex gap-3 text-[15px] font-medium leading-snug text-ink">
                  <Icon name="tick" className="h-[18px] w-[18px] shrink-0" />
                  {rule}
                </li>
              ))}
            </ul>
            <Link href="/how-booking-works" className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
              How booking works and the cancellation policy
            </Link>
          </section>

          {building && (
            <section>
              <h2 className="title-md">Where you’ll be</h2>
              <p className="mt-3 text-[15px] leading-[1.65] text-muted sm:text-base">{building.about}</p>
              <BuildingDisclaimer building={building} className="mt-4" />
              <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                <BuildingMap building={building} />
                {nearby.length > 0 && (
                  <ul className="rounded-3xl bg-white px-5 py-2 sm:px-6">
                    {nearby.map((n) => (
                      <li key={n.place} className="flex items-center gap-3 py-2.5">
                        <Icon name={/airport/i.test(n.place) ? "airplane" : "location"} className="h-5 w-5 shrink-0" />
                        <span className="min-w-0 flex-1 text-[15px] font-medium text-ink">{n.place}</span>
                        {n.time && <span className="shrink-0 text-sm font-semibold text-muted">{n.time}</span>}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <Link
                href={`/buildings/${building.slug}`}
                className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-[15px] font-bold text-ink hover:underline"
              >
                See all apartments in {building.name}
                <Icon name="arrow" direction="right" className="h-4 w-4" />
              </Link>
            </section>
          )}

          <section className="rounded-[28px] bg-white p-6 sm:p-7">
            <h2 className="text-2xl font-normal tracking-[-0.02em] text-ink sm:text-[28px]">Questions? Just ask.</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">
              Tap a question and it opens WhatsApp with it already typed. We reply within five minutes.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <a
                href={waLink(askMessage)}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#25D366] px-4 text-sm font-bold text-ink"
              >
                <WhatsAppIcon className="h-[18px] w-[18px]" />
                Ask anything
              </a>
              {quickQuestions.map((q) => (
                <a
                  key={q}
                  href={waLink(`Hi ${site.name}! A question about the "${apartment.name}": ${q}`)}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="inline-flex min-h-11 items-center rounded-full bg-paper-2 px-4 text-sm font-semibold text-ink transition hover:bg-subtle"
                >
                  {q}
                </a>
              ))}
            </div>
          </section>
        </div>
      </div>

      <section className="section pt-14 sm:pt-20">
        <h2 className="title-md">Common questions</h2>
        <div className="mt-5">
          <FaqList
            faqs={apartmentDetailFaqs({
              name: apartment.name,
              buildingName: building?.name ?? "Yolu Stay",
              buildingSlug: building?.slug,
              pricePkr: apartment.pricePkr,
            })}
          />
        </div>
      </section>

      {/* Similar */}
      <section className="section pb-6 pt-14 sm:pt-20">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="title-xl">You might also like</h2>
          <Link href="/apartments" className="pill-link hidden shrink-0 sm:inline-flex">
            All apartments
            <Icon name="arrow" direction="upRight" className="h-4 w-4" />
          </Link>
        </div>
        <div className="rail -mx-4 px-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 lg:grid-cols-3">
          {similar.map((a) => (
            <div key={a.slug} className="w-[290px] shrink-0 snap-start sm:w-auto">
              <ApartmentCard apartment={a} building={buildings.find((b) => b.slug === a.buildingSlug)} />
            </div>
          ))}
        </div>
      </section>

      <StickyWhatsApp
        message={bookingMessage}
        cta="Book on WhatsApp"
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            /*
             * The accommodation and what it costs are two separate things in
             * schema.org — Apartment describes a place and has no price, so a
             * nightly rate can only be stated by an Offer that points back at
             * it. Hence the graph rather than one node.
             */
            "@graph": [
              {
                "@type": "Apartment",
                "@id": `${site.url}/apartments/${apartment.slug}#accommodation`,
                name: apartment.name,
                description: apartment.description,
                url: `${site.url}/apartments/${apartment.slug}`,
                // The same photos the gallery shows. Uploads are absolute
                // storage URLs; anything else is a placeholder, not a photo.
                ...(apartment.images.some((src) => src.startsWith("http")) && {
                  image: apartment.images.filter((src) => src.startsWith("http")).slice(0, 10),
                }),
                ...(apartment.amenities.length > 0 && {
                  amenityFeature: apartment.amenities.map((name) => ({
                    "@type": "LocationFeatureSpecification",
                    name,
                    value: true,
                  })),
                }),
                offers: { "@id": `${site.url}/apartments/${apartment.slug}#offer` },
                numberOfBedrooms: apartment.bedrooms,
                numberOfBathroomsTotal: apartment.bathrooms,
                occupancy: { "@type": "QuantitativeValue", maxValue: apartment.guests },
                // Omitted rather than sent as 0 when floor area isn't
                // recorded — a floorSize of zero is false data, not a gap.
                ...(apartment.area > 0
                  ? {
                      floorSize: {
                        "@type": "QuantitativeValue",
                        value: apartment.area,
                        unitCode: "FTK",
                      },
                    }
                  : {}),
                address: {
                  "@type": "PostalAddress",
                  addressLocality: "Lahore",
                  addressRegion: "Punjab",
                  addressCountry: "PK",
                  streetAddress: building ? `${building.name}, ${building.area}` : undefined,
                },
                ...(building && {
                  containedInPlace: { "@id": `${site.url}/buildings/${building.slug}#building` },
                }),
              },
              {
                "@type": "Offer",
                "@id": `${site.url}/apartments/${apartment.slug}#offer`,
                itemOffered: { "@id": `${site.url}/apartments/${apartment.slug}#accommodation` },
                url: `${site.url}/apartments/${apartment.slug}`,
                price: apartment.pricePkr,
                priceCurrency: "PKR",
                /*
                 * Stated per night rather than as a flat number, so nothing
                 * reading this can mistake a nightly rate for the whole cost
                 * of a stay. No availability is claimed — bookings are
                 * arranged by phone and the site does not know a calendar.
                 */
                priceSpecification: {
                  "@type": "UnitPriceSpecification",
                  price: apartment.pricePkr,
                  priceCurrency: "PKR",
                  unitCode: "DAY",
                  referenceQuantity: {
                    "@type": "QuantitativeValue",
                    value: 1,
                    unitCode: "DAY",
                  },
                },
                // The business node is on every page (site layout); pointing
                // at it keeps one Yolu Stay entity rather than a second,
                // id-less copy inside each offer.
                seller: { "@id": BUSINESS_ID },
              },
            ],
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: site.url,
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "Apartments",
                item: `${site.url}/apartments`,
              },
              ...(building
                ? [
                    {
                      "@type": "ListItem",
                      position: 3,
                      name: building.name,
                      item: `${site.url}/buildings/${building.slug}`,
                    },
                    {
                      "@type": "ListItem",
                      position: 4,
                      name: apartment.name,
                    },
                  ]
                : [
                    {
                      "@type": "ListItem",
                      position: 3,
                      name: apartment.name,
                    },
                  ]),
            ],
          }),
        }}
      />
    </>
  );
}

/** "DHA Phase 5 Main Boulevard, 2 min" → place and time, for the two-column nearby list. */

function Crumb({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="transition hover:text-ink">
        {children}
      </Link>
    </li>
  );
}

const Sep = () => (
  <li aria-hidden className="text-ink/25">
    /
  </li>
);
