import type { Metadata } from "next";
import { pageMetadata } from "@/lib/pageMetadata";
import PageHeader from "@/components/PageHeader";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import WhatsAppButton from "@/components/WhatsAppButton";
import FaqList from "@/components/FaqList";
import { contactFaqs } from "@/data/faqs";
import { site } from "@/data/site";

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
        subtitle="We run everything on WhatsApp — availability, photos, prices and confirmation, all in one chat. Usually answered within minutes"
      />

      <div className="section grid gap-6 py-12 lg:grid-cols-[1.2fr_minmax(280px,1fr)] lg:items-start">
        <div className="rounded-card border border-line/20 bg-white p-6 shadow-[0_8px_40px_-24px_rgba(0,0,0,0.3)] sm:p-8">
          <h2 className="text-xl font-extrabold">What are you looking for?</h2>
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
              message={`Hi ${site.name}! I'd like to rent a car with a driver in Lahore.\nDates: \nCar: `}
              variant="outline"
              className="w-full !py-4"
            >
              Rent a car with driver
            </WhatsAppButton>
            <WhatsAppButton
              message={`Hi ${site.name}! I'd like a quote for security services in Lahore.`}
              variant="outline"
              className="w-full !py-4"
            >
              Hire security
            </WhatsAppButton>
            <WhatsAppButton
              message={`Hi ${site.name}! I have a question about a long-stay booking.`}
              variant="outline"
              className="w-full !py-4"
            >
              Ask about monthly rates
            </WhatsAppButton>
          </div>
        </div>

        <div className="space-y-4">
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
            <p className="mt-1 text-sm text-ink/60">No walk-in office — bookings are by WhatsApp or phone.</p>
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

          <div className="rounded-card bg-ink p-6 text-white">
            <h3 className="text-sm font-bold uppercase tracking-wider text-brand-on-dark">
              Corporate &amp; long stays
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-white/65">
              Housing a team in Lahore? We do monthly rates, invoicing and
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

      <section className="section pb-8">
        <h2 className="mb-6 text-2xl font-extrabold tracking-tight">Common questions</h2>
        <div className="max-w-3xl">
          <FaqList faqs={contactFaqs} />
        </div>
      </section>

      <StickyWhatsApp
        message={`Hi ${site.name}! I'd like to get in touch.`}
        cta="Message us"
      />
    </>
  );
}

function InfoCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-card border border-line/15 bg-paper-2 p-6">
      <h3 className="mb-2 text-sm font-bold uppercase tracking-wider text-muted">{title}</h3>
      {children}
    </div>
  );
}
