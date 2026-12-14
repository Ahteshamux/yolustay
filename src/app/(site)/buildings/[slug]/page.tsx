import type { Metadata } from "next";
import {
  getCachedApartmentsByBuilding,
  getCachedBuildingBySlug,
  getCachedBuildings,
} from "@/db/cached";
import Link from "next/link";
import Icon from "@/components/Icon";
import BuildingMap from "@/components/BuildingMap";
import { splitNearby } from "@/lib/nearby";
import { notFound } from "next/navigation";
import ApartmentCard from "@/components/ApartmentCard";
import ShowMore from "@/components/ShowMore";
import FaqList from "@/components/FaqList";
import SmartImage from "@/components/SmartImage";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import { RefCode } from "@/components/WhatsAppRef";
import { listingRefCode } from "@/lib/whatsappRef";
import WhatsAppButton from "@/components/WhatsAppButton";
import BuildingDisclaimer from "@/components/BuildingDisclaimer";
import { buildingFaqs } from "@/data/faqs";
import { site } from "@/data/site";
import { DEFAULT_OG_IMAGES, ogBase } from "@/lib/pageMetadata";
import StayPlanningGuides from "@/components/StayPlanningGuides";
import { buildingAreaLinks, guideSlugs } from "@/lib/internalLinking";
import { slugsForPrerender } from "@/lib/prerender";
import {
  buildingDefaults,
  liveFiguresFor,
  resolveH1,
  resolveImageAlt,
  resolveSeoDescription,
  resolveTitleMetadata,
  withLiveFigures,
} from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 60;

export async function generateStaticParams() {
  const rows = await slugsForPrerender("buildings", getCachedBuildings);
  return rows.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const building = await getCachedBuildingBySlug(slug);
  if (!building) return {};

  const defaults = buildingDefaults(building);
  const units = await getCachedApartmentsByBuilding(building.slug);

  // {count} and {from} in the stored text are filled from the same units the
  // page lists, so the snippet can never quote a price the page doesn't show.
  const figures = liveFiguresFor(units);
  const seo = {
    seoTitle: withLiveFigures(building.seoTitle, figures),
    seoDescription: withLiveFigures(building.seoDescription, figures),
  };

  return {
    title: resolveTitleMetadata(seo, defaults.title),
    description: resolveSeoDescription(seo, defaults.description),
    alternates: { canonical: `/buildings/${building.slug}` },
    // Its own card. Without this the page inherited the homepage's title and
    // address from the root layout, so every shared building link looked like
    // a link to the homepage.
    openGraph: {
      ...ogBase(`/buildings/${building.slug}`),
      title: resolveTitleMetadata(seo, defaults.title),
      description: resolveSeoDescription(seo, defaults.description),
      images: building.image
        ? [{ url: building.image, alt: building.imageAlts?.[0] || `${building.name}, ${building.area}, Lahore` }]
        : DEFAULT_OG_IMAGES,
    },
    // Nothing to book means nothing worth ranking. The page still works for
    // anyone who has the link, and is indexable again once a unit goes live.
    ...(units.length === 0 && { robots: { index: false, follow: true } }),
  };
}

export default async function BuildingPage({ params }: Props) {
  const { slug } = await params;
  const building = await getCachedBuildingBySlug(slug);
  if (!building) notFound();

  const units = await getCachedApartmentsByBuilding(building.slug);
  const { from } = liveFiguresFor(units);
  const areaLink = buildingAreaLinks[building.slug];

  return (
    <>
      <RefCode code={listingRefCode(building.name)} />
      <section className="section pb-4 pt-2 lg:pt-4">
        <nav aria-label="Breadcrumb" className="mb-5 hidden items-center gap-1.5 text-sm text-muted sm:flex">
          <Link href="/" className="hover:text-ink">Home</Link>
          <span aria-hidden>/</span>
          <Link href="/buildings" className="hover:text-ink">Buildings</Link>
          <span aria-hidden>/</span>
          <span className="font-medium text-ink">{building.name}</span>
        </nav>

        <h1 className="title-xl max-w-4xl">
          {resolveH1(building, building.name)}
        </h1>
        <p className="mt-3 flex flex-wrap items-center gap-x-1.5 text-[15px] text-muted sm:text-[17px]">
          <Icon name="location" className="h-[18px] w-[18px] shrink-0" />
          {building.area}, {building.city}
          {units.length > 0 && (
            <>
              {" · "}
              {units.length} {units.length === 1 ? "apartment" : "apartments"}, from{" "}
              <span className="font-semibold text-ink">PKR {from.toLocaleString()}</span> night
            </>
          )}
        </p>

        <div className="relative mt-6 aspect-[358/260] overflow-hidden rounded-3xl bg-paper-2 sm:aspect-[21/9]">
          <SmartImage
            src={building.image}
            alt={resolveImageAlt(building, 0, buildingDefaults(building).alt(0))}
            label={building.name}
            sizes="(max-width: 1200px) 100vw, 1150px"
            priority
          />
        </div>

        <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-muted sm:text-[17px]">{building.blurb}</p>

        <WhatsAppButton
          message={`Hi ${site.name}! I'm interested in an apartment at ${building.name}, ${building.area}. What's available?`}
          className="mt-5"
        >
          Check availability
        </WhatsAppButton>
      </section>

      {/*
       * On a phone the apartments come first: most visitors arrive from an ad
       * and want to see what is available, and About plus What's nearby fill
       * a whole screen. Desktop keeps the original order, where the two sit
       * side by side.
       */}
      <div className="flex flex-col">
        <div className="section grid gap-4 py-10 max-lg:pt-2 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-start lg:gap-6 lg:py-16">
          <div className="rounded-3xl bg-white p-6 sm:p-8">
            <h2 className="title-md">About {building.name}</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted sm:text-[17px]">{building.about}</p>
            {areaLink && (
              <p className="mt-3 text-[15px] leading-relaxed text-muted">
                To compare other places in the same area, browse our{" "}
                <Link href={areaLink.href} className="font-semibold underline underline-offset-4">
                  {areaLink.label}
                </Link>.
              </p>
            )}
            <BuildingDisclaimer building={building} className="mt-4" />
          </div>
          <div className="grid gap-2.5">
            <BuildingMap building={building} />
            {building.nearby.length > 0 && (
              <div className="rounded-3xl bg-white px-5 py-5 sm:px-6">
                <h2 className="text-lg font-bold tracking-tight">What’s nearby</h2>
                <ul className="mt-2">
                  {building.nearby.map(splitNearby).map((n) => (
                    <li key={n.place} className="flex items-center gap-3 py-2.5">
                      <Icon name={/airport/i.test(n.place) ? "airplane" : "location"} className="h-5 w-5 shrink-0" />
                      <span className="min-w-0 flex-1 text-[15px] font-medium text-ink">{n.place}</span>
                      {n.time && <span className="shrink-0 text-sm font-semibold text-muted">{n.time}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <section className="section pb-10 max-lg:order-first max-lg:pt-8">
          <h2 className="title-md mb-6">
            Apartments in {building.name}
          </h2>
          <BuildingDisclaimer building={building} short className="-mt-2 mb-6 lg:hidden" />
          {units.length > 0 ? (
            <ShowMore
              initial={4}
              label={`Show all ${units.length} apartments`}
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6"
            >
              {units.map((a) => (
                <ApartmentCard key={a.slug} apartment={a} building={building} />
              ))}
            </ShowMore>
          ) : (
            <div className="rounded-3xl bg-white px-6 py-16 text-center">
              <p className="text-base font-semibold">Nothing listed here right now</p>
              <p className="mt-2 text-sm text-muted">
                Message us. We often have units before they go on the site.
              </p>
            </div>
          )}
        </section>
      </div>

      <StayPlanningGuides
        slugs={building.slug === "gold-crest" || building.slug === "penta-square"
          ? [guideSlugs.comparison, guideSlugs.booking]
          : [guideSlugs.safety, guideSlugs.booking]}
      />

      {buildingFaqs[building.slug] && (
        <section className="section pb-10 pt-6 sm:pb-24">
          <div className="grid gap-6 lg:grid-cols-[1fr_2fr] lg:gap-16">
            <h2 className="title-xl">Common questions</h2>
            <FaqList faqs={buildingFaqs[building.slug]} />
          </div>
        </section>
      )}

      <StickyWhatsApp
        message={`Hi ${site.name}! I'd like to book an apartment at ${building.name}, ${building.area}.`}
        label={building.name}
        sublabel={units.length ? `From PKR ${from.toLocaleString()} / night` : undefined}
        cta="Book now"
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            {
              /*
               * The building as a place. The business schema is
               * deliberately city-level (it is run from a private address);
               * this is where the address a guest actually goes to lives.
               * containsPlace ties it to each unit's Apartment node, and the
               * units point back with containedInPlace. No geo until real
               * building coordinates are confirmed: a guessed pin is worse
               * than none.
               */
              "@context": "https://schema.org",
              "@type": "ApartmentComplex",
              "@id": `${site.url}/buildings/${building.slug}#building`,
              name: building.name,
              description: building.about || building.blurb,
              url: `${site.url}/buildings/${building.slug}`,
              ...(building.image && {
                image: building.image.startsWith("http") ? building.image : `${site.url}${building.image}`,
              }),
              address: {
                "@type": "PostalAddress",
                streetAddress: `${building.name}, ${building.area}`,
                addressLocality: building.city || "Lahore",
                addressRegion: "Punjab",
                addressCountry: "PK",
              },
              numberOfAvailableAccommodationUnits: {
                "@type": "QuantitativeValue",
                value: units.length,
              },
              containsPlace: units.map((u) => ({
                "@id": `${site.url}/apartments/${u.slug}#accommodation`,
              })),
            },
            {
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
                  name: "Buildings",
                  item: `${site.url}/buildings`,
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: building.name,
                },
              ],
            },
          ]),
        }}
      />
    </>
  );
}
