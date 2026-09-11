import type { Metadata } from "next";
import { pageMetadata } from "@/lib/pageMetadata";
import { getCachedApartments, getCachedBuildings } from "@/db/cached";
import ApartmentTypeLanding from "@/components/ApartmentTypeLanding";
import { studioApartmentsFaqs } from "@/data/faqs";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata("/studio-apartments-lahore");
}

export const revalidate = 60;

export default async function StudioApartmentsPage() {
  const [apartments, buildings] = await Promise.all([
    getCachedApartments(),
    getCachedBuildings(),
  ]);
  const buildingMap = Object.fromEntries(buildings.map((b) => [b.slug, b]));
  const units = apartments
    .filter((a) => a.bedrooms === 0)
    .sort((a, b) => a.pricePkr - b.pricePkr);

  return (
    <ApartmentTypeLanding
      title="Studio apartments in Lahore"
      subtitle="One open room, done well — bed, seating and kitchenette together. Furnished, nightly or monthly, booked on WhatsApp."
      statLabel="studio apartments listed"
      units={units}
      buildingMap={buildingMap}
      faqs={studioApartmentsFaqs}
      breadcrumbName="Studio apartments"
      path="/studio-apartments-lahore"
    />
  );
}
