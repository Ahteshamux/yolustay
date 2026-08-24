import type { Metadata } from "next";
import { getCachedBuildings } from "@/db/cached";
import { Suspense } from "react";
import ApartmentFilters from "@/components/ApartmentFilters";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import PageHeader from "@/components/PageHeader";
import { getPublishedApartments} from "@/db/queries";
import { site } from "@/data/site";

/** Rebuilt hourly, and immediately whenever an apartment is saved in the admin. */
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Apartments for rent in Lahore",
  description:
    "Browse serviced studio, one, two and three-bedroom apartments in DHA Lahore. Nightly and monthly rates, daily housekeeping, booked on WhatsApp.",
  alternates: { canonical: "/apartments" },
};

export default async function ApartmentsPage() {
  const [apartments, buildings] = await Promise.all([
    getPublishedApartments(),
    getCachedBuildings(),
  ]);

  return (
    <>
      <PageHeader
        title="Find your apartment in Lahore"
        subtitle="Studios to three-bedroom residences across five DHA towers. Filter by building, size or group — then send us your dates on WhatsApp."
      />

      <div className="section py-10">
        <Suspense fallback={<div className="h-40" />}>
          <ApartmentFilters apartments={apartments} buildings={buildings} />
        </Suspense>
      </div>

      <StickyWhatsApp
        message={`Hi ${site.name}! I'm browsing your apartments and would like help choosing one.`}
        cta="Ask us on WhatsApp"
      />
    </>
  );
}
