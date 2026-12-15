import { getCachedApartments, getCachedBuildingsWithInventory } from "@/db/cached";
import ApartmentTypeLanding from "@/components/ApartmentTypeLanding";
import { landingPages, priceFrom, type LandingKey, type LandingPage } from "@/data/landingPages";

/** Renders one entry of landingPages with live units and prices. */
export default async function LandingPageView({ page: key }: { page: LandingKey }) {
  const page: LandingPage = landingPages[key];
  const [apartments, buildings] = await Promise.all([getCachedApartments(), getCachedBuildingsWithInventory()]);
  const units = page.units({ apartments, buildings });
  const used = new Set(units.map((u) => u.buildingSlug));

  return (
    <ApartmentTypeLanding
      title={page.title}
      subtitle={page.subtitle}
      statLabel={page.statLabel}
      units={units}
      shownUnits={page.pick?.(units)}
      listHeading={page.listHeading}
      buildingMap={Object.fromEntries(buildings.map((b) => [b.slug, b]))}
      buildings={buildings.filter((b) => used.has(b.slug))}
      intro={page.intro}
      sections={page.sections(priceFrom(apartments))}
      faqs={page.faqs}
      breadcrumbName={page.breadcrumb}
      path={page.path}
    />
  );
}
