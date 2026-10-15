import type { Metadata } from "next";
import { pageMetadata } from "@/lib/pageMetadata";
import { getCachedApartments, getCachedBuildingsWithInventory } from "@/db/cached";
import ApartmentTypeLanding from "@/components/ApartmentTypeLanding";
import { monthlyRentalFaqs } from "@/data/faqs";

/**
 * The pair to /daily-rental-apartments-lahore. Monthly and six-month stays
 * are half the business, and until this page nothing ranked for them on its
 * own — they were one answer in the homepage FAQ.
 *
 * The cards show the cheapest unit in each building rather than all of them:
 * every apartment can be booked monthly, so listing all 33 again would just
 * be /apartments with a different heading.
 */
export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata("/monthly-rental-apartments-lahore");
}

export const revalidate = 60;

export default async function MonthlyRentalPage() {
  const [apartments, buildings] = await Promise.all([
    getCachedApartments(),
    getCachedBuildingsWithInventory(),
  ]);
  const buildingMap = Object.fromEntries(buildings.map((b) => [b.slug, b]));
  const units = [...apartments].sort((a, b) => a.pricePkr - b.pricePkr);
  const onePerBuilding = buildings
    .map((b) => units.find((u) => u.buildingSlug === b.slug))
    .filter((u) => u !== undefined)
    .sort((a, b) => a.pricePkr - b.pricePkr);

  return (
    <ApartmentTypeLanding
      title="Monthly rental apartments in Lahore"
      subtitle="Furnished, serviced apartments by the month or for six months, 10 to 15 percent below the nightly rate. DHA, Gulberg and Johar Town, booked on WhatsApp."
      statLabel="apartments available by the month"
      units={units}
      shownUnits={onePerBuilding}
      listHeading="Lowest rate in each building"
      buildingMap={buildingMap}
      faqs={monthlyRentalFaqs}
      breadcrumbName="Monthly rental apartments"
      path="/monthly-rental-apartments-lahore"
      buildings={buildings}
      intro={[
        "Every apartment we manage can be booked by the month or for six months, at a flat 10 to 15 percent off the standard nightly rate. The exact figure depends on the apartment and the dates, so message us and we'll quote it in the same WhatsApp thread.",
        "Six-month stays come in two versions: with utility bills included, or without, whichever suits you.",
        "The paperwork is the same as for a single night: a CNIC or passport, original or a clear copy. No marriage certificate, no questions about the purpose of your stay.",
      ]}
    />
  );
}
