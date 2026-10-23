import type { Metadata } from "next";
import { pageMetadata } from "@/lib/pageMetadata";
import { getCachedApartments, getCachedBuildings } from "@/db/cached";
import ApartmentTypeLanding from "@/components/ApartmentTypeLanding";
import BuildingDisclaimer from "@/components/BuildingDisclaimer";
import { joharTownApartmentsFaqs } from "@/data/faqs";
import { inArea } from "@/lib/areas";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata("/apartments-in-johar-town-lahore");
}

export const revalidate = 60;

export default async function JoharTownApartmentsPage() {
  const [apartments, all] = await Promise.all([getCachedApartments(), getCachedBuildings()]);
  const buildingMap = Object.fromEntries(all.map((b) => [b.slug, b]));
  const { buildings, units } = inArea("johar-town", all, apartments);
  const opal = buildings.find((b) => b.slug.startsWith("zameen-"));

  return (
    <ApartmentTypeLanding
      title="Apartments in Johar Town Lahore"
      subtitle="Our lowest-priced apartments in Lahore, close to the Expo Centre and Emporium Mall. Studios to two-bedrooms, nightly or monthly, booked on WhatsApp."
      statLabel="apartments listed in Johar Town"
      units={units}
      buildingMap={buildingMap}
      faqs={joharTownApartmentsFaqs}
      breadcrumbName="Apartments in Johar Town"
      path="/apartments-in-johar-town-lahore"
      buildings={buildings}
      notice={opal && <BuildingDisclaimer building={opal} />}
      intro={[
        "Our Johar Town apartments are in Zameen Opal, a nine-level building with six floors above ground over two basements. It is handy for the Expo Centre, Emporium Mall, and the hospitals and offices along Khayaban-e-Firdousi.",
        "It is also the lowest-priced building we operate anywhere in Lahore, with reception, lifts, backup power and covered parking. That suits students, visitors in town for an exhibition at the Expo Centre, and anyone staying long enough that the nightly rate matters.",
        "Any guest 18 or older can book with their own CNIC. No guardian, and no other paperwork.",
      ]}
    />
  );
}
