import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import CarGrid from "@/components/CarGrid";
import WhatsAppButton from "@/components/WhatsAppButton";
import { site } from "@/data/site";
import { getCachedCars } from "@/db/cached";

export const metadata: Metadata = {
  title: "Rent a car in Lahore — with driver",
  description:
    "Chauffeured car rental in Lahore: Civic, Corolla, Prado, Land Cruiser, Grand Cabin, Coaster and luxury cars including Rolls-Royce and Bentley. Daily rates with driver.",
  alternates: { canonical: "/rent-a-car" },
};

export const revalidate = 60;

export default async function RentACarPage() {
  const cars = await getCachedCars();

  return (
    <>
      <PageHeader
        title="Cars with drivers, by the day"
        subtitle="Sedans for the commute, SUVs for the trip, vans for the group and luxury cars for the big day. Every rate below includes a vetted driver."
      />

      <div className="section py-10">
        <CarGrid cars={cars} />
      </div>

      <section className="section pb-10">
        <div className="grid gap-4 sm:grid-cols-3">
          <Note title="Driver included">
            All rates are with a professional driver. Self-drive is available on
            selected cars — ask us.
          </Note>
          <Note title="Fuel & tolls">
            Quoted separately based on your route, so you’re never surprised by
            the final bill.
          </Note>
          <Note title="Airport pickup">
            Send your flight number and we’ll have the car waiting at Allama
            Iqbal International.
          </Note>
        </div>
      </section>

      <section className="section pb-4">
        <div className="rounded-card bg-ink px-6 py-12 text-center text-white sm:px-12">
          <h2 className="mx-auto max-w-2xl text-2xl font-extrabold tracking-tight sm:text-3xl">
            Need a car and an apartment?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-white/65">
            Book both together and we’ll bundle the rate. Tell us your dates and
            we’ll send one quote for the stay and the car.
          </p>
          <WhatsAppButton
            message={`Hi ${site.name}! I'd like a quote for a car with driver in Lahore.\nDates: \nCar: \nRoute: `}
            className="mt-7 !px-7 !py-4 !text-base"
          >
            Get a quote
          </WhatsAppButton>
        </div>
      </section>

      <StickyWhatsApp
        message={`Hi ${site.name}! I'd like to rent a car with a driver in Lahore.`}
        cta="Get a quote"
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Service",
            name: "Chauffeured Car Rental in Lahore",
            description:
              "Chauffeured car rental in Lahore: sedans, SUVs, vans and luxury cars with vetted drivers. Daily rates include driver, fuel and tolls quoted separately.",
            provider: {
              "@type": "LodgingBusiness",
              name: site.name,
              url: site.url,
            },
            areaServed: {
              "@type": "City",
              name: "Lahore",
            },
            serviceType: "Car Rental with Driver",
          }),
        }}
      />
    </>
  );
}

function Note({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-card border border-line/15 bg-paper-2 p-5">
      <h3 className="text-sm font-bold">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-ink/60">{children}</p>
    </div>
  );
}
