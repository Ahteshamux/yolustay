import type { Faq } from "@/data/faqs";

/**
 * Renders one page's FAQ section, with its own FAQPage schema.
 *
 * Takes its questions as a prop rather than owning a single hardcoded list —
 * the homepage and /contact used to render the exact same seven questions
 * with identical schema, which is the duplicate-content pattern an SEO audit
 * flags. Each page now passes its own set from src/data/faqs.ts.
 */
export default function FaqList({ faqs }: { faqs: Faq[] }) {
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
