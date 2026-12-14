import type { Faq } from "@/data/faqs";
import Icon from "./Icon";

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
    <details name={group} className="group rounded-[20px] bg-white px-5 transition-colors sm:px-6">
      <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-[15px] font-bold text-ink sm:text-base [&::-webkit-details-marker]:hidden">
        {faq.q}
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper-2 transition duration-300 group-open:rotate-45 group-open:bg-ink group-open:text-white">
          <Icon name="plus" className="h-[18px] w-[18px]" />
        </span>
      </summary>
      <p className="-mt-1 pb-5 pr-10 text-[15px] leading-relaxed text-muted">{faq.a}</p>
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
      <div className="flex flex-col gap-2.5">
        {first.map((faq) => (
          <FaqItem key={faq.q} faq={faq} group={group} />
        ))}
        {rest.length > 0 && (
          <details className="group/more">
            <summary className="pill-link cursor-pointer list-none group-open/more:hidden [&::-webkit-details-marker]:hidden">
              Show {rest.length} more questions
            </summary>
            <div className="flex flex-col gap-2.5">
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
      />}
    </>
  );
}
