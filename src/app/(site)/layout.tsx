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
            address: {
              "@type": "PostalAddress",
              addressLocality: "Lahore",
              addressRegion: "Punjab",
              addressCountry: "PK",
              streetAddress: site.address,
            },
            areaServed: "Lahore",
          }),
        }}
      />
    </>
  );
}
