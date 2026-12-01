import { jsonLd } from "@/lib/jsonLd";
import type { Faq } from "@/data/faqs";

/**
 * Renders one page's FAQ section, with its own FAQPage schema.
 *
 * Takes its questions as a prop rather than owning a single hardcoded list —
 * the homepage and /contact used to render the exact same seven questions
 * with identical schema, which is the duplicate-content pattern an SEO audit
 * flags. Each page now passes its own set from src/data/faqs.ts.
 */
function FaqItem({ faq, group }: { faq: Faq; group?: string }) {
  return (
    <details name={group} className="group py-1">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-2.5 text-left text-base font-semibold [&::-webkit-details-marker]:hidden">
        {faq.q}
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 transition group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <p className="pb-4 pr-8 text-[15px] leading-relaxed text-ink/65">{faq.a}</p>
    </details>
  );
}

export default function FaqList({
  faqs,
  schema = true,
  collapseAfter,
  group,
}: {
  faqs: Faq[];
  /** Off when a page shows several lists and emits one combined FAQPage itself. */
  schema?: boolean;
  /**
   * Shows this many questions and folds the rest behind a "Show more" row. They
   * stay in the HTML and the schema, so nothing is lost to a crawler.
   */
  collapseAfter?: number;
  /** Opening one question closes the others in the same group, keeping the list short. */
  group?: string;
}) {
  const first = collapseAfter ? faqs.slice(0, collapseAfter) : faqs;
  const rest = collapseAfter ? faqs.slice(collapseAfter) : [];

  return (
    <>
      <div className="divide-y divide-line/15 border-y border-line/15">
        {first.map((faq) => (
          <FaqItem key={faq.q} faq={faq} group={group} />
        ))}
        {rest.length > 0 && (
          <details className="group/more">
            <summary className="flex min-h-12 cursor-pointer list-none items-center py-3 text-sm font-semibold underline underline-offset-4 group-open/more:hidden [&::-webkit-details-marker]:hidden">
              Show {rest.length} more questions
            </summary>
            <div className="divide-y divide-line/15">
              {rest.map((faq) => (
                <FaqItem key={faq.q} faq={faq} group={group} />
              ))}
            </div>
          </details>
        )}
      </div>

      {schema && <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          }),
        }}
      />}
    </>
  );
}
