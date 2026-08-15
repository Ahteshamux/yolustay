import type { Metadata } from "next";
import { Suspense } from "react";
import ApartmentFilters from "@/components/ApartmentFilters";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import PageHeader from "@/components/PageHeader";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Apartments for rent in Lahore",
  description:
    "Browse serviced studio, one, two and three-bedroom apartments in DHA Lahore. Nightly and monthly rates, daily housekeeping, booked on WhatsApp.",
};

export default function ApartmentsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Apartments"
        title="Find your apartment in Lahore"
        subtitle="Studios to three-bedroom residences across five DHA towers. Filter by building, size or group — then send us your dates on WhatsApp."
      />

      <div className="section py-10">
        <Suspense fallback={<div className="h-40" />}>
          <ApartmentFilters />
        </Suspense>
      </div>

      <StickyWhatsApp
        message={`Hi ${site.name}! I'm browsing your apartments and would like help choosing one.`}
        cta="Ask us on WhatsApp"
      />
    </>
  );
}
