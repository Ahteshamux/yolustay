import type { Metadata } from "next";
import {
  getCachedApartmentBySlug,
  getCachedApartments,
  getCachedBuildingBySlug,
  getCachedBuildings,
} from "@/db/cached";
import Link from "next/link";
import { notFound } from "next/navigation";
import ApartmentCard from "@/components/ApartmentCard";
import FaqList from "@/components/FaqList";
import Gallery from "@/components/Gallery";
import SectionHeading from "@/components/SectionHeading";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import WhatsAppButton from "@/components/WhatsAppButton";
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
import { site } from "@/data/site";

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
      title: resolveTitleMetadata(
        apartment,
        building ? `${apartment.name} — ${building.name}, Lahore` : `${apartment.name} — Lahore`,
      ),
      description,
      images: apartment.images.slice(0, 1),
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

  const bookingMessage =
    `Hi ${site.name}! I'd like to book the "${apartment.name}"` +
    (building ? ` at ${building.name}, ${building.area}` : "") +
    ` (PKR ${apartment.pricePkr.toLocaleString()}/night).\n` +
    `Check-in: \nCheck-out: \nGuests: `;

  // Same building first, then anything else with a similar layout.
  const similar = apartments
    .filter((a) => a.slug !== apartment.slug)
    .sort((a, b) => {
      const score = (x: typeof apartment) =>
        (x.buildingSlug === apartment.buildingSlug ? 2 : 0) +
        (x.bedrooms === apartment.bedrooms ? 1 : 0);
      return score(b) - score(a);
    })
    .slice(0, 3);

  return (
    <>
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="section pt-6">
        <ol className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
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
          <li aria-current="page" className="font-medium text-ink">
            {apartment.name}
          </li>
        </ol>
      </nav>

      <div className="section pb-8 pt-5">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-muted">
          {building ? `${building.name} · ${building.area}, ${building.city}` : "Lahore"}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
          {resolveH1(apartment, apartment.name)}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink/60 sm:text-base">
          {apartment.summary}
        </p>
      </div>

      <div className="section grid gap-10 lg:grid-cols-[1.6fr_minmax(300px,1fr)] lg:items-start">
        <div>
          {/* A listing with no photos yet still needs one placeholder frame. */}
          <Gallery
            images={apartment.images.length ? apartment.images : [""]}
            alt={apartment.name}
            alts={apartment.images.map((_, i) =>
              resolveImageAlt(apartment, i, seoDefaultsFor(apartment, building).alt(i)),
            )}
          />

          {/* Specs */}
          <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Spec label="Bedrooms" value={bedroomLabel(apartment.bedrooms)} />
            <Spec label="Bathrooms" value={`${apartment.bathrooms}`} />
            <Spec label="Sleeps" value={`${apartment.guests} guests`} />
            {/* Floor area isn't recorded for every listing yet — "0 sq ft"
                reads as a broken page, not an honest gap, so the tile is
                left out entirely rather than printing a false number. */}
            {apartment.area > 0 && (
              <Spec label="Area" value={`${apartment.area.toLocaleString()} sq ft`} />
            )}
          </dl>

          {/*
            Both sections are dropped when they have nothing in them. A heading
            reading "About this apartment" with an empty space under it is worse
            than no heading: a visitor reads it as a broken page, and a crawler
            counts the words on it, of which there are none.
          */}
          {apartment.description.trim() && (
            <section className="mt-10">
              <h2 className="text-xl font-bold">About this apartment</h2>
              {/* A blank line in the admin starts a new paragraph. */}
              {apartment.description
                .split(/\n\s*\n/)
                .map((para) => para.trim())
                .filter(Boolean)
                .map((para, i) => (
                  <p key={i} className="mt-3 leading-relaxed text-ink/70">
                    {para}
                  </p>
                ))}
            </section>
          )}

          {apartment.amenities.length > 0 && (
            <section className="mt-10">
              <h2 className="text-xl font-bold">What’s included</h2>
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {apartment.amenities.map((a) => (
                  <li key={a} className="flex items-center gap-2.5 text-sm text-ink/75">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand">
                      <svg viewBox="0 0 24 24" className="h-3 w-3 text-white" fill="none" stroke="currentColor" strokeWidth="3.5">
                        <path d="m5 13 4 4L19 7" />
                      </svg>
                    </span>
                    {a}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {building && (
            <section className="mt-10 rounded-card border border-line/15 bg-paper-2 p-6">
              <h2 className="text-xl font-bold">The building</h2>
              <p className="mt-3 text-sm leading-relaxed text-ink/70">{building.about}</p>
              <BuildingDisclaimer building={building} className="mt-4 bg-white" />
              <h3 className="mt-6 text-sm font-bold uppercase tracking-wider text-muted">
                What’s nearby
              </h3>
              <ul className="mt-3 space-y-2">
                {building.nearby.map((n) => (
                  <li key={n} className="flex items-start gap-2.5 text-sm text-ink/70">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand ring-1 ring-ink/20" />
                    {n}
                  </li>
                ))}
              </ul>
              <Link
                href={`/buildings/${building.slug}`}
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold hover:text-ink/70"
              >
                See all apartments in {building.name}
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14m-6-6 6 6-6 6" />
                </svg>
              </Link>
            </section>
          )}
        </div>

        {/* Booking card — sticky on desktop, inline on mobile */}
        <aside className="lg:sticky lg:top-24">
          <div className="rounded-card border border-line/20 bg-white p-6 shadow-[0_8px_40px_-20px_rgba(0,0,0,0.3)]">
            <div className="flex items-end gap-2">
              <span className="text-3xl font-extrabold leading-none">
                PKR {apartment.pricePkr.toLocaleString()}
              </span>
              <span className="pb-0.5 text-sm text-muted">/ night</span>
            </div>
            <p className="mt-1.5 text-sm text-muted">
              ≈ ${apartment.priceUsd} per night · taxes included
            </p>

            <div className="mt-5 rounded-xl bg-paper-2 p-4 text-sm text-ink/70">
              <p className="font-semibold text-ink">Weekly &amp; monthly rates available</p>
              <p className="mt-1 leading-relaxed">
                Staying longer than a week? Ask for the long-stay rate when you message.
              </p>
            </div>

            <WhatsAppButton message={bookingMessage} className="mt-5 w-full !py-4 !text-base">
              Book on WhatsApp
            </WhatsAppButton>

            <a
              href={`tel:${site.phone}`}
              className="btn-ink mt-2.5 w-full flex items-center justify-center gap-2 !py-3.5 !text-sm"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              Call {site.phoneDisplay}
            </a>

            <WhatsAppButton
              message={`Hi ${site.name}! Is the "${apartment.name}"${building ? ` at ${building.name}` : ""} available? I'd like to ask a few questions first.`}
              variant="outline"
              className="mt-2.5 w-full"
            >
              Ask a question
            </WhatsAppButton>

            <ul className="mt-6 space-y-2.5 border-t border-line/15 pt-5 text-sm text-ink/65">
              <Perk>Instant confirmation on WhatsApp</Perk>
              <Perk>No booking fee, no deposit on standard stays</Perk>
              <Perk>Free cancellation up to 48h before</Perk>
              <Perk>Airport pickup available</Perk>
            </ul>
          </div>
        </aside>
      </div>

      <section className="section pb-16">
        <SectionHeading title="Common questions" />
        <div className="max-w-3xl">
          <FaqList
            faqs={apartmentDetailFaqs({
              name: apartment.name,
              buildingName: building?.name ?? "Yolu Stay",
              pricePkr: apartment.pricePkr,
            })}
          />
        </div>
      </section>

      {/* Similar */}
      <section className="section py-16">
        <SectionHeading
          title="You might also like"
          href="/apartments"
          linkLabel="All apartments"
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {similar.map((a) => (
            <ApartmentCard
              key={a.slug}
              apartment={a}
              building={buildings.find((b) => b.slug === a.buildingSlug)}
            />
          ))}
        </div>
      </section>

      <StickyWhatsApp
        message={bookingMessage}
        label={`PKR ${apartment.pricePkr.toLocaleString()}`}
        sublabel="per night"
        cta="Book now"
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
                seller: {
                  "@type": "LodgingBusiness",
                  name: site.name,
                  url: site.url,
                  telephone: site.phone,
                },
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

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line/15 bg-paper-2 p-4">
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">{label}</dt>
      <dd className="mt-1 text-sm font-bold">{value}</dd>
    </div>
  );
}

function Perk({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-2.5">
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-ink" fill="none" stroke="currentColor" strokeWidth="2.5">
        <path d="m5 13 4 4L19 7" />
      </svg>
      {children}
    </li>
  );
}

function Crumb({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="hover:text-ink">
        {children}
      </Link>
    </li>
  );
}

const Sep = () => (
  <li aria-hidden className="text-line">
    /
  </li>
);
