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

      <div className="section grid gap-8 pb-16 pt-6 sm:pb-24 sm:pt-10 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-16">
        <div>
        <nav aria-label="Topics" className="flex flex-wrap gap-2 lg:sticky lg:top-24 lg:flex-col lg:items-start">
          {faqPageGroups.map((group) => (
            <a
              key={group.title}
              href={`#${slug(group.title)}`}
              className="inline-flex min-h-11 items-center rounded-full bg-white px-[18px] text-sm font-semibold text-ink transition hover:bg-subtle"
            >
              {group.title}
            </a>
          ))}
        </nav>
        </div>

        <div className="min-w-0">
        {faqPageGroups.map((group) => (
          <section key={group.title} id={slug(group.title)} className="mb-12 scroll-mt-24 sm:mb-16">
            <h2 className="title-md mb-5">{group.title}</h2>
            <FaqList faqs={group.faqs} schema={false} />
          </section>
        ))}

        <section className="rounded-3xl bg-ink p-7 text-center text-white sm:p-10">
          <h2 className="title-md !text-white">Didn&rsquo;t find your question?</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-white/65">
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
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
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
