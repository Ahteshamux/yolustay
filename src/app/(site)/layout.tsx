import Analytics from "@/components/Analytics";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { site } from "@/data/site";

/** Chrome for every public page. The admin section deliberately skips this. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <Analytics />
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "LodgingBusiness",
            name: site.name,
            description: site.description,
            url: site.url,
            telephone: `+${site.whatsapp}`,
            email: site.email,
            image: `${site.url}/og-image.jpg`,
            priceRange: "PKR 13,499 – 45,000 / night",
            address: {
              "@type": "PostalAddress",
              addressLocality: "Lahore",
              addressRegion: "Punjab",
              addressCountry: "PK",
              streetAddress: site.address,
            },
            geo: {
              "@type": "GeoCoordinates",
              latitude: 31.4697,
              longitude: 74.3762,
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
            areaServed: {
              "@type": "City",
              name: "Lahore",
            },
            sameAs: [
              site.socials.instagram,
              site.socials.facebook,
            ].filter((url) => url && !url.endsWith(".com/")),
          }),
        }}
      />
    </>
  );
}
