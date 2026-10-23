import type { Metadata } from "next";
import { pageMetadata } from "@/lib/pageMetadata";
import { getCachedApartments, getCachedBuildings } from "@/db/cached";
import ApartmentTypeLanding from "@/components/ApartmentTypeLanding";
import BuildingDisclaimer from "@/components/BuildingDisclaimer";
import { gulbergApartmentsFaqs } from "@/data/faqs";
import { inArea } from "@/lib/areas";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata("/apartments-in-gulberg-lahore");
}

export const revalidate = 60;

export default async function GulbergApartmentsPage() {
  const [apartments, all] = await Promise.all([getCachedApartments(), getCachedBuildings()]);
  const buildingMap = Object.fromEntries(all.map((b) => [b.slug, b]));
  const { buildings, units } = inArea("gulberg", all, apartments);
  const aurum = buildings.find((b) => b.slug.startsWith("zameen-"));

  return (
    <ApartmentTypeLanding
      title="Apartments in Gulberg Lahore"
      subtitle="Furnished, serviced apartments in central Lahore, a few minutes from Main Boulevard and Liberty Market. Nightly or monthly, booked on WhatsApp."
      statLabel="apartments listed in Gulberg"
      units={units}
      buildingMap={buildingMap}
      faqs={gulbergApartmentsFaqs}
      breadcrumbName="Apartments in Gulberg"
      path="/apartments-in-gulberg-lahore"
      buildings={buildings}
      notice={aurum && <BuildingDisclaimer building={aurum} />}
      intro={[
        "Gulberg is central Lahore. Main Boulevard and Liberty Market are a few minutes from each building we have apartments in here, and MM Alam Road's restaurants and cafes are close by.",
        "Park House was built as studios and one-bedrooms only, so its apartments are compact by design, and they are our most affordable in Gulberg. Zameen Aurum is a fifteen-level tower near Main Boulevard, with Gaddafi Stadium a short drive away. Indigo Heights is a twenty-two-level hotel and suites building close to the commercial area.",
        "Whichever you choose, the booking is the same: message us the dates on WhatsApp, and bring a CNIC or passport to check in.",
      ]}
    />
  );
}
