import { jsonLd } from "@/lib/jsonLd";
import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/pageMetadata";
import PageHeader from "@/components/PageHeader";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import WhatsAppButton from "@/components/WhatsAppButton";
import RefundCards from "@/components/RefundCards";
import { ADVANCE_PERCENT, CHECK_IN_TIME, CHECK_OUT_TIME, HOUSE_RULES, ID_SUMMARY } from "@/data/policies";
import { site } from "@/data/site";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata("/how-booking-works");
}

const steps = [
  {
    title: "Send us your dates",
    body: "Message us on WhatsApp or call with your dates, guest count and the apartment or area you want. There is no form, no account and no booking fee.",
  },
  {
    title: "Get photos and the final price",
    body: "We confirm which apartment is free, send photos and give you the final price in the same chat.",
  },
  {
    title: `Pay a ${ADVANCE_PERCENT}% advance`,
    body: `A ${ADVANCE_PERCENT}% advance confirms the booking. It is part of your stay price, not an extra charge. You pay the remaining ${ADVANCE_PERCENT}% at check-in.`,
  },
  {
    title: "Check in and pay the rest",
    body: `Pay the remaining balance and show a CNIC or passport once at reception. ${ID_SUMMARY} Your details are registered through Hotel Eye, as Punjab law requires, and the apartment is then yours privately.`,
  },
];

const included = [
  { term: "Check-in", value: `${CHECK_IN_TIME[0].toUpperCase()}${CHECK_IN_TIME.slice(1)}` },
  { term: "Check-out", value: `${CHECK_OUT_TIME[0].toUpperCase()}${CHECK_OUT_TIME.slice(1)}` },
  { term: "Minimum stay", value: "One night, or a few hours on request" },
  { term: "Payment", value: `${ADVANCE_PERCENT}% advance to confirm, and the remaining ${ADVANCE_PERCENT}% at check-in` },
  { term: "Booking fee", value: "None" },
  { term: "Deposit", value: "None on standard stays. For events or larger groups we may ask for a refundable amount, and we tell you before you confirm." },
  { term: "ID at check-in", value: "CNIC or passport only. Never a nikah nama." },
  { term: "Longer stays", value: "Stay as long as the apartment is free, at the same nightly rate" },
  { term: "Cameras", value: "None inside any apartment" },
  { term: "Visitors", value: HOUSE_RULES.visitors },
  { term: "Parties", value: HOUSE_RULES.parties },
  { term: "Smoking", value: HOUSE_RULES.smoking },
  { term: "Airport pickup", value: "Not offered. You arrange your own ride to the building." },
];

export default function HowBookingWorksPage() {
  return (
    <>
      <PageHeader
        title="How booking works"
        subtitle="What you pay, what you get back if your plans change, and what happens when you arrive"
      />

      <div className="section max-w-4xl space-y-12 py-8 sm:py-12">
        <section>
          <h2 className="text-2xl font-semibold tracking-tight">Four steps from message to keys</h2>
          <ol className="mt-5 space-y-6">
            {steps.map((step, index) => (
              <li key={step.title} className="flex gap-5">
                <span className="w-5 shrink-0 text-lg font-semibold text-ink">
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-lg font-semibold leading-snug text-ink">{step.title}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-ink/65">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className="text-2xl font-semibold tracking-tight">Cancellation and refunds</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink/70 sm:text-base">
            Tell us in the same WhatsApp chat you booked in. Your refund depends on when you let us know.
          </p>
          <div className="mt-6">
            <RefundCards />
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-semibold tracking-tight">The terms at a glance</h2>
          <dl className="mt-3 divide-y divide-line/15">
            {included.map((item) => (
              <div key={item.term} className="grid gap-1 py-3.5 text-sm sm:grid-cols-[180px_1fr] sm:gap-4">
                <dt className="font-semibold text-ink">{item.term}</dt>
                <dd className="leading-relaxed text-ink/70">{item.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="rounded-[28px] bg-cool p-7 sm:p-8">
          <h2 className="text-xl font-semibold tracking-tight">Who you are booking with</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink/70 sm:text-base">
            {site.name} manages its own private apartments inside residential towers in Lahore. We
            are independent and are not affiliated with any building&rsquo;s developer.{" "}
            <Link href="/about" className="font-semibold underline">More about us</Link> or{" "}
            <Link href="/faq" className="font-semibold underline">read every guest question</Link>.
          </p>
          <WhatsAppButton
            message={`Hi ${site.name}! I'd like to book an apartment. My dates are: `}
            className="mt-6"
          >
            Check dates on WhatsApp
          </WhatsAppButton>
        </section>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: site.url },
              {
                "@type": "ListItem",
                position: 2,
                name: "How booking works",
                item: `${site.url}/how-booking-works`,
              },
            ],
          }),
        }}
      />

      <StickyWhatsApp
        message={`Hi ${site.name}! I have a question about booking an apartment.`}
        cta="Ask on WhatsApp"
      />
    </>
  );
}
