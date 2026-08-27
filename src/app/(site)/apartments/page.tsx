import type { Metadata } from "next";
import { getCachedBuildings } from "@/db/cached";
import { Suspense } from "react";
import ApartmentFilters from "@/components/ApartmentFilters";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import { getPublishedApartments} from "@/db/queries";
import { site } from "@/data/site";

/** Rebuilt hourly, and immediately whenever an apartment is saved in the admin. */
export const revalidate = 60;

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
      {/*
        No hero block above the results. On a booking site the top of a
        listing page is the search: someone arriving here has already told us
        what they want and is looking for the way to change it, not for a
        sentence about the towers. The h1 rides along with the result count.
      */}
      <div className="section pb-10 pt-4">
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
