export const faqs = [
  {
    q: "How do I book an apartment?",
    a: "Everything runs through WhatsApp. Tap any booking button, send us your dates and the apartment you like, and we'll confirm availability and the final rate in the same chat. No forms, no account, no booking fee.",
  },
  {
    q: "What's the minimum stay?",
    a: "One night. Rates drop for weekly stays and drop again for monthly stays — ask us for the long-stay rate when you message.",
  },
  {
    q: "Is the price per night or per person?",
    a: "Per night for the whole apartment, regardless of how many guests are staying, up to the listed guest limit. Taxes and housekeeping are already included.",
  },
  {
    q: "Do you take a security deposit?",
    a: "No deposit for standard bookings. For events or large groups we may ask for a refundable amount, and we'll tell you before you confirm.",
  },
  {
    q: "Can I get airport pickup?",
    a: "Yes. We run our own fleet, so we can have a car and driver waiting at Allama Iqbal International Airport. Mention your flight number when you book.",
  },
  {
    q: "Are the apartments family friendly?",
    a: "Yes — families are our main guests. Cots and high chairs are free on request, and all our buildings have 24/7 reception and security.",
  },
  {
    q: "What if I need to cancel?",
    a: "Free cancellation up to 48 hours before check-in on standard bookings. Message us as early as you can and we'll sort it out.",
  },
];

export default function FaqList() {
  return (
    <>
      <div className="divide-y divide-line/15 border-y border-line/15">
        {faqs.map((faq) => (
          <details key={faq.q} className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-base font-semibold [&::-webkit-details-marker]:hidden">
              {faq.q}
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line/25 transition group-open:rotate-45 group-open:border-ink group-open:bg-ink group-open:text-brand-on-dark">
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </span>
            </summary>
            <p className="mt-3 pr-10 text-sm leading-relaxed text-ink/65">{faq.a}</p>
          </details>
        ))}
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          }),
        }}
      />
    </>
  );
}
