import type { Metadata } from "next";
import { pageMetadata } from "@/lib/pageMetadata";
import PageHeader from "@/components/PageHeader";
import SmartImage from "@/components/SmartImage";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import WhatsAppButton from "@/components/WhatsAppButton";
import { securityServices } from "@/data/security";
import { getCachedSecurityPhotos } from "@/db/cached";
import { site } from "@/data/site";

/**
 * The words live in src/data/pages.ts and can be overridden per page from
 * /admin/pages, so the title and description are editable without a deploy.
 */
export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata("/security");
}

export const revalidate = 60;

export default async function SecurityPage() {
  const photos = await getCachedSecurityPhotos();

  return (
    <>
      <PageHeader
        dark
        title="Private armed security & bouncers"
        subtitle="We provide top-notch security solutions tailored to your needs, timeline and budget — with highly trained, vetted personnel and state-of-the-art equipment"
      />

      <div className="section space-y-6 py-12">
        {securityServices.map((service, i) => (
          <article
            key={service.slug}
            className={`grid overflow-hidden rounded-card border border-line/15 bg-white lg:grid-cols-2 ${
              i % 2 === 1 ? "lg:[&>div:first-child]:order-2" : ""
            }`}
          >
            <div className="relative aspect-[16/10] bg-ink-2 lg:aspect-auto lg:min-h-[280px]">
              <SmartImage
                src={photos[service.slug] || service.image}
                alt={service.name}
                label={service.name}
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>

            <div className="p-6 sm:p-8 lg:p-10">
              <h2 className="text-xl font-extrabold sm:text-2xl">{service.name}</h2>
              <p className="mt-3 text-sm leading-relaxed text-ink/65">{service.description}</p>

              <ul className="mt-6 space-y-2.5">
                {service.points.map((p) => (
                  <li key={p} className="flex items-start gap-2.5 text-sm text-ink/75">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand">
                      <svg viewBox="0 0 24 24" className="h-3 w-3 text-white" fill="none" stroke="currentColor" strokeWidth="3.5">
                        <path d="m5 13 4 4L19 7" />
                      </svg>
                    </span>
                    {p}
                  </li>
                ))}
              </ul>

              <WhatsAppButton
                message={`Hi ${site.name}! I'd like a quote for ${service.name} in Lahore.\nDate/duration: \nLocation: \nNumber of personnel: `}
                className="mt-7"
              >
                Request a quote
              </WhatsAppButton>
            </div>
          </article>
        ))}
      </div>

      <section className="section pb-4">
        <div className="rounded-card bg-brand px-6 py-12 text-center sm:px-12">
          <h2 className="mx-auto max-w-2xl text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Not sure how many guards you need?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-white/80">
            Tell us the venue, the date and the guest count. We’ll recommend a
            detail and quote it in the same message.
          </p>
          <WhatsAppButton
            message={`Hi ${site.name}! I need security in Lahore but I'm not sure what's required. Can you advise?`}
            variant="ink"
            className="mt-7 !px-7 !py-4 !text-base"
          >
            Talk to us
          </WhatsAppButton>
        </div>
      </section>

      <StickyWhatsApp
        message={`Hi ${site.name}! I'd like a quote for security services in Lahore.`}
        cta="Request a quote"
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Service",
            name: "Private Armed Security & Bouncers in Lahore",
            description:
              "Licensed armed guards, event bouncers and close protection details in Lahore. Trained, vetted personnel with modern equipment.",
            provider: {
              "@type": "LodgingBusiness",
              name: site.name,
              url: site.url,
            },
            areaServed: {
              "@type": "City",
              name: "Lahore",
            },
            serviceType: "Security Guard Service",
          }),
        }}
      />
    </>
  );
}
