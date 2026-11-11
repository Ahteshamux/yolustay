import type { Metadata } from "next";
import { pageMetadata } from "@/lib/pageMetadata";
import PageHeader from "@/components/PageHeader";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import WhatsAppButton from "@/components/WhatsAppButton";
import FaqList from "@/components/FaqList";
import { contactFaqs } from "@/data/faqs";
import { site } from "@/data/site";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";

/**
 * The words live in src/data/pages.ts and can be overridden per page from
 * /admin/pages, so the title and description are editable without a deploy.
 */
export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata("/contact");
}

export default function ContactPage() {
  return (
    <>
      <PageHeader
        title="One message is all it takes"
        subtitle="We run everything on WhatsApp: availability, photos, prices and confirmation, all in one chat. Usually answered within minutes"
      />

      <div className="section grid gap-8 py-6 sm:py-10 lg:grid-cols-[1.2fr_minmax(280px,1fr)] lg:items-start">
        <div className="rounded-[28px] bg-cool p-6 sm:p-8">
          <h2 className="text-xl font-semibold tracking-tight">What are you looking for?</h2>
          <p className="mt-2 text-sm text-ink/60">
            Pick the closest option and we’ll open WhatsApp with your message
            ready to send.
          </p>

          <div className="mt-6 grid gap-3">
            <WhatsAppButton
              message={`Hi ${site.name}! I'd like to book an apartment in Lahore.\nCheck-in: \nCheck-out: \nGuests: `}
              className="w-full !py-4 !text-base"
            >
              Book an apartment
            </WhatsAppButton>
            <WhatsAppButton
              message={`Hi ${site.name}! I have a question about a long-stay booking.`}
              variant="outline"
              className="w-full !py-4"
            >
              Ask about a longer stay
            </WhatsAppButton>
          </div>
        </div>

        <div className="space-y-6">
          <InfoCard title="WhatsApp">
            <a
              href={`https://wa.me/${site.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="text-base font-bold hover:underline"
            >
              {site.whatsappDisplay}
            </a>
            <p className="mt-1 text-sm text-ink/60">Available 24/7 · replies in minutes</p>
          </InfoCard>

          <InfoCard title="Direct Call">
            <a
              href={`tel:${site.phone}`}
              className="text-base font-bold hover:underline"
            >
              {site.phoneDisplay}
            </a>
            <p className="mt-1 text-sm text-ink/60">Call us directly anytime for bookings and support</p>
          </InfoCard>

          {/* Not "Office": there is no walk-in desk, and the label promised one. */}
          <InfoCard title="Service area">
            <p className="text-sm leading-relaxed text-ink/70">{site.serviceArea}</p>
            <p className="mt-1 text-sm text-ink/60">No walk-in office. Bookings are by WhatsApp or phone.</p>
          </InfoCard>

          <InfoCard title="Email">
            <a href={`mailto:${site.email}`} className="text-sm hover:underline">
              {site.email}
            </a>
            <p className="mt-1 text-sm text-ink/60">
              For invoices and corporate bookings.
            </p>
          </InfoCard>

          <InfoCard title="Stayed with us?">
            <a
              href={site.google.review}
              target="_blank"
              rel="noopener noreferrer"
              className="text-base font-bold hover:underline"
            >
              Leave a review on Google
            </a>
            <p className="mt-1 text-sm text-ink/60">
              It takes a minute and helps the next guest decide.{" "}
              <a
                href={site.google.profile}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-ink"
              >
                Read our reviews
              </a>
            </p>
          </InfoCard>

          <div className="rounded-[28px] bg-cool p-6">
            <h3 className="font-semibold text-ink">
              Corporate stays
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink/70">
              Housing a team in Lahore? We do invoicing and
              multi-unit blocks across the buildings we have apartments in.
            </p>
            <WhatsAppButton
              message={`Hi ${site.name}! I'd like to discuss a corporate / long-stay booking in Lahore.`}
              className="mt-5"
            >
              Discuss a corporate rate
            </WhatsAppButton>
          </div>
        </div>
      </div>

      <section className="section pb-6 pt-4">
        <h2 className="mb-5 text-2xl font-semibold tracking-tight">Common questions</h2>
        <div className="max-w-3xl">
          <FaqList faqs={contactFaqs} />
        </div>
      </section>

      <StickyWhatsApp
        message={`Hi ${site.name}! I'd like to get in touch.`}
        cta="Message us"
      />
      <BreadcrumbJsonLd name="Contact" path="/contact" />
    </>
  );
}

function InfoCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-0.5 text-sm text-ink/55">{title}</h3>
      {children}
    </div>
  );
}
