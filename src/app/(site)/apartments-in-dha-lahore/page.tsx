import type { Metadata } from "next";
import { pageMetadata } from "@/lib/pageMetadata";
import { getCachedApartments, getCachedBuildings } from "@/db/cached";
import ApartmentTypeLanding from "@/components/ApartmentTypeLanding";
import { dhaApartmentsFaqs } from "@/data/faqs";
import { inArea } from "@/lib/areas";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata("/apartments-in-dha-lahore");
}

export const revalidate = 60;

export default async function DhaApartmentsPage() {
  const [apartments, all] = await Promise.all([getCachedApartments(), getCachedBuildings()]);
  const buildingMap = Object.fromEntries(all.map((b) => [b.slug, b]));
  const { buildings, units } = inArea("dha", all, apartments);

  return (
    <ApartmentTypeLanding
      title="Apartments in DHA Lahore"
      subtitle="Furnished, serviced apartments in DHA Phase 4 and Phase 5, each in a tower with a mall in the same building. Nightly or monthly, booked on WhatsApp."
      statLabel="apartments listed in DHA"
      units={units}
      buildingMap={buildingMap}
      faqs={dhaApartmentsFaqs}
      breadcrumbName="Apartments in DHA"
      path="/apartments-in-dha-lahore"
      buildings={buildings}
      intro={[
        "Our DHA apartments are in two buildings: Gold Crest in Phase 4 and Penta Square in Phase 5. Both are residential towers with a mall in the same building, so groceries, food and shopping do not mean going back out onto the road.",
        "Gold Crest is the busier address, with the apartments on floors five to fourteen directly above Gold Crest Mall. Penta Square is a complex rather than a single tower, and our units are on the upper residential floors of the main block, away from the mall traffic. Both have reception, lifts and covered basement parking, free for guests.",
        "Check-in is the same as anywhere else we operate: a CNIC or passport, original or a clear copy, and nothing else.",
      ]}
    />
  );
}
