import type { Metadata } from "next";
import { pageMetadata } from "@/lib/pageMetadata";
import { getCachedApartments, getCachedBuildings } from "@/db/cached";
import ApartmentTypeLanding from "@/components/ApartmentTypeLanding";
import { twoAndThreeBedroomApartmentsFaqs } from "@/data/faqs";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata("/2-bedroom-apartments-lahore");
}

export const revalidate = 60;

/**
 * Covers 2-bed and 3-bed together — 3-bed alone is 2 units sitewide, too
 * thin for its own page. See the note on this page's pages.ts entry.
 */
export default async function TwoBedroomApartmentsPage() {
  const [apartments, buildings] = await Promise.all([
    getCachedApartments(),
    getCachedBuildings(),
  ]);
  const buildingMap = Object.fromEntries(buildings.map((b) => [b.slug, b]));
  const units = apartments
    .filter((a) => a.bedrooms >= 2)
    .sort((a, b) => a.pricePkr - b.pricePkr);

  return (
    <ApartmentTypeLanding
      title="2 & 3-bedroom apartments in Lahore"
      subtitle="Full kitchen, separate living room, room for a family or a group — sized for more than a couple of nights."
      statLabel="2 & 3-bedroom apartments listed"
      units={units}
      buildingMap={buildingMap}
      faqs={twoAndThreeBedroomApartmentsFaqs}
      breadcrumbName="2 & 3-bedroom apartments"
      path="/2-bedroom-apartments-lahore"
    />
  );
}
