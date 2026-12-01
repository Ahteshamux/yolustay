import { jsonLd } from "@/lib/jsonLd";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/pageMetadata";
import FaqList from "@/components/FaqList";
import PageHeader from "@/components/PageHeader";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import WhatsAppButton from "@/components/WhatsAppButton";
import { faqPageGroups } from "@/data/faqs";
import { site } from "@/data/site";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata("/faq");
}

const slug = (title: string) => title.toLowerCase().replace(/[^a-z]+/g, "-");

export default function FaqPage() {
  return (
    <>
      <PageHeader
        title="Questions guests ask before booking"
        subtitle="Straight answers on payment, refunds, ID, privacy and getting to your apartment"
      />

      <div className="section max-w-3xl py-6 sm:py-10">
        <nav aria-label="Topics" className="flex flex-wrap gap-2">
          {faqPageGroups.map((group) => (
            <a
              key={group.title}
              href={`#${slug(group.title)}`}
              className="rounded-full border border-line/25 px-3.5 py-2 text-sm font-medium text-ink/70 transition hover:border-ink hover:text-ink"
            >
              {group.title}
            </a>
          ))}
        </nav>

        {faqPageGroups.map((group) => (
          <section key={group.title} id={slug(group.title)} className="mt-12 scroll-mt-24">
            <h2 className="mb-4 text-2xl font-semibold tracking-tight">{group.title}</h2>
            <FaqList faqs={group.faqs} schema={false} />
          </section>
        ))}

        <section className="mt-14 rounded-[28px] bg-cool p-7 text-center sm:p-8">
          <h2 className="text-xl font-semibold tracking-tight">Didn&rsquo;t find your question?</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink/70">
            Ask us on WhatsApp and we will answer in the same chat.
          </p>
          <WhatsAppButton
            message={`Hi ${site.name}! I have a question before booking an apartment: `}
            className="mt-5"
          >
            Ask on WhatsApp
          </WhatsAppButton>
        </section>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd([
            {
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: faqPageGroups
                .flatMap((group) => group.faqs)
                .map((faq) => ({
                  "@type": "Question",
                  name: faq.q,
                  acceptedAnswer: { "@type": "Answer", text: faq.a },
                })),
            },
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: site.url },
                { "@type": "ListItem", position: 2, name: "Questions and answers", item: `${site.url}/faq` },
              ],
            },
          ]),
        }}
      />

      <StickyWhatsApp
        message={`Hi ${site.name}! I have a question before booking an apartment.`}
        cta="Ask on WhatsApp"
      />
    </>
  );
}
