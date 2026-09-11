import type { Metadata } from "next";
import { pageMetadata } from "@/lib/pageMetadata";
import { getCachedApartments, getCachedBuildings } from "@/db/cached";
import ApartmentTypeLanding from "@/components/ApartmentTypeLanding";
import { oneBedroomApartmentsFaqs } from "@/data/faqs";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata("/1-bedroom-apartments-lahore");
}

export const revalidate = 60;

export default async function OneBedroomApartmentsPage() {
  const [apartments, buildings] = await Promise.all([
    getCachedApartments(),
    getCachedBuildings(),
  ]);
  const buildingMap = Object.fromEntries(buildings.map((b) => [b.slug, b]));
  const units = apartments
    .filter((a) => a.bedrooms === 1)
    .sort((a, b) => a.pricePkr - b.pricePkr);

  return (
    <ApartmentTypeLanding
      title="1-bedroom apartments in Lahore"
      subtitle="A separate bedroom with a door, a real living area, and a kitchen — our deepest category, across five buildings."
      statLabel="1-bedroom apartments listed"
      units={units}
      buildingMap={buildingMap}
      faqs={oneBedroomApartmentsFaqs}
      breadcrumbName="1-bedroom apartments"
      path="/1-bedroom-apartments-lahore"
    />
  );
}
