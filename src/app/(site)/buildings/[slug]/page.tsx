import type { Metadata } from "next";
import {
  getCachedApartmentsByBuilding,
  getCachedBuildingBySlug,
  getCachedBuildings,
} from "@/db/cached";
import Link from "next/link";
import { notFound } from "next/navigation";
import ApartmentCard from "@/components/ApartmentCard";
import FaqList from "@/components/FaqList";
import SmartImage from "@/components/SmartImage";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import WhatsAppButton from "@/components/WhatsAppButton";
import BuildingDisclaimer from "@/components/BuildingDisclaimer";
import { buildingFaqs } from "@/data/faqs";
import { site } from "@/data/site";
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
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="absolute inset-0">
          <SmartImage
            src={building.image}
            alt={resolveImageAlt(building, 0, buildingDefaults(building).alt(0))}
            label={building.name}
            sizes="100vw"
            priority
            className="opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/75 to-ink/40" />
        </div>

        <div className="section relative py-16 sm:py-24">
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-xs text-white/50">
            <Link href="/" className="hover:text-brand-on-dark">Home</Link>
            <span aria-hidden>/</span>
            <Link href="/buildings" className="hover:text-brand-on-dark">Buildings</Link>
            <span aria-hidden>/</span>
            <span className="text-white/80">{building.name}</span>
          </nav>

          <p className="text-[11px] font-semibold uppercase tracking-widest text-brand-on-dark">
            {building.area}, {building.city}
          </p>
          <h1 className="mt-2 max-w-2xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            {resolveH1(building, building.name)}
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/70 sm:text-base">
            {building.blurb}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <WhatsAppButton
              message={`Hi ${site.name}! I'm interested in an apartment at ${building.name}, ${building.area}. What's available?`}
            >
              Check availability
            </WhatsAppButton>
            {units.length > 0 && (
              <span className="rounded-full border border-white/20 px-4 py-2.5 text-sm">
                {units.length} {units.length === 1 ? "apartment" : "apartments"} · from{" "}
                <strong className="text-brand-on-dark">PKR {from.toLocaleString()}</strong> / night
              </span>
            )}
          </div>
        </div>
      </section>

      {/*
       * On a phone the apartments come first: most visitors arrive from an ad
       * and want to see what is available, and About plus What's nearby fill
       * a whole screen. Desktop keeps the original order, where the two sit
       * side by side.
       */}
      <div className="flex flex-col">
        <div className="section grid gap-10 py-12 max-lg:pt-4 lg:grid-cols-[1.6fr_minmax(280px,1fr)] lg:items-start">
          <div>
            <h2 className="text-xl font-bold">About {building.name}</h2>
            <p className="mt-3 leading-relaxed text-ink/70">{building.about}</p>
            {areaLink && (
              <p className="mt-3 text-sm leading-relaxed text-ink/70">
                To compare other places in the same area, browse our{" "}
                <Link href={areaLink.href} className="font-semibold underline underline-offset-4">
                  {areaLink.label}
                </Link>.
              </p>
            )}
            <BuildingDisclaimer building={building} className="mt-4" />
          </div>
          <div className="rounded-card border border-line/15 bg-paper-2 p-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-muted">What’s nearby</h2>
            <ul className="mt-4 space-y-2.5">
              {building.nearby.map((n) => (
                <li key={n} className="flex items-start gap-2.5 text-sm text-ink/70">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand ring-1 ring-ink/20" />
                  {n}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <section className="section pb-10 max-lg:order-first max-lg:pt-10">
          <h2 className="mb-6 text-2xl font-extrabold tracking-tight">
            Apartments in {building.name}
          </h2>
          <BuildingDisclaimer building={building} short className="-mt-3 mb-6 lg:hidden" />
          {units.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {units.map((a) => (
                <ApartmentCard key={a.slug} apartment={a} building={building} />
              ))}
            </div>
          ) : (
            <div className="rounded-card border border-dashed border-line/30 py-16 text-center">
              <p className="text-base font-semibold">Nothing listed here right now</p>
              <p className="mt-2 text-sm text-ink/60">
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
        <section className="section pb-16">
          <h2 className="mb-6 text-2xl font-extrabold tracking-tight">Common questions</h2>
          <div className="max-w-3xl">
            <FaqList faqs={buildingFaqs[building.slug]} />
          </div>
        </section>
      )}

      <StickyWhatsApp
        message={`Hi ${site.name}! I'd like to book an apartment at ${building.name}, ${building.area}.`}
        label={building.name}
        sublabel={units.length ? `From PKR ${from.toLocaleString()} / night` : undefined}
        cta="Enquire"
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
