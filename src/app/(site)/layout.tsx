import { getCachedApartments } from "@/db/cached";
import Analytics from "@/components/Analytics";
import Clarity from "@/components/Clarity";
import OpenAIConversions from "@/components/OpenAIConversions";
import WhatsAppRef from "@/components/WhatsAppRef";
import AgentTools from "@/components/AgentTools";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { BUSINESS_ID, site } from "@/data/site";
import { AREAS } from "@/lib/areas";

/** Chrome for every public page. The admin section deliberately skips this. */
export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  /*
   * The nightly range Google reads. It was written out by hand and had gone
   * stale — it claimed a floor of PKR 13,499 while the cheapest apartment on
   * the site was 9,500, understating the entry price by four thousand rupees
   * in the one field a price-sensitive searcher sees.
   *
   * Read from the same cached list the pages use, so it cannot drift again.
   */
  const published = await getCachedApartments();
  const prices = published.map((a) => a.pricePkr).filter((price) => price > 0);
  const priceRange = prices.length
    ? `PKR ${Math.min(...prices).toLocaleString("en-US")} to ${Math.max(...prices).toLocaleString("en-US")} / night`
    : undefined;

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <Analytics />
      <Clarity />
      <OpenAIConversions />
      <WhatsAppRef />
      <AgentTools />
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebSite",
                "@id": `${site.url}/#website`,
                name: site.name,
                alternateName: "Yolustay",
                url: site.url,
                inLanguage: "en-PK",
                publisher: { "@id": BUSINESS_ID },
              },
              {
                // One entity with both types: the brand (Organization, which
                // agents look for to identify who runs the site) and the
                // lodging business guests book.
                "@type": ["Organization", "LodgingBusiness"],
                "@id": BUSINESS_ID,
                name: site.name,
                description: site.description,
                url: site.url,
                telephone: `+${site.whatsapp}`,
                email: site.email,
                contactPoint: {
                  "@type": "ContactPoint",
                  contactType: "reservations",
                  telephone: `+${site.whatsapp}`,
                  email: site.email,
                  areaServed: "PK",
                },
                image: `${site.url}/og-image.jpg`,
                logo: `${site.url}/apple-icon.png`,
                priceRange,
                checkinTime: "13:00",
                checkoutTime: "11:59",
                // City-level only. The business is run from a private residence
                // with no walk-in office, so its Business Profile hides the
                // address, and the schema should not publish what the profile
                // hides — no street, and no map pin. The buildings guests
                // actually go to carry their own location on their own pages.
                address: {
                  "@type": "PostalAddress",
                  addressLocality: "Lahore",
                  addressRegion: "Punjab",
                  addressCountry: "PK",
                },
                openingHoursSpecification: {
                  "@type": "OpeningHoursSpecification",
                  dayOfWeek: [
                    "Monday",
                    "Tuesday",
                    "Wednesday",
                    "Thursday",
                    "Friday",
                    "Saturday",
                    "Sunday",
                  ],
                  opens: "00:00",
                  closes: "23:59",
                },
                areaServed: Object.values(AREAS).map((area) => ({
                  "@type": "Place",
                  name: `${area.name}, Lahore`,
                  containedInPlace: { "@type": "City", name: "Lahore" },
                })),
                sameAs: [
                  site.socials.instagram,
                  site.socials.facebook,
                  site.google.profile,
                  site.trustpilot.profile,
                ].filter((url) => url && !url.endsWith(".com/")),
              },
            ],
          }),
        }}
      />
    </>
  );
}
