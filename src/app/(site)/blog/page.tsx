import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import WhatsAppButton from "@/components/WhatsAppButton";
import { getPublishedPosts } from "@/db/queries";
import { site } from "@/data/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Guides to staying in Lahore",
  description:
    "Practical guides to DHA Lahore from the people who manage the apartments — costs, neighbourhoods, arrivals, power, and the things nobody tells you.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  const publishedPosts = await getPublishedPosts();

  return (
    <>
      <PageHeader
        eyebrow="Blog"
        title="Guides to staying in Lahore"
        subtitle="Written by the people who actually run the buildings — what things cost, which phase to pick, and what to expect when you land."
      />

      <div className="section py-10">
        {publishedPosts.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {publishedPosts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group flex flex-col rounded-card border border-line/15 bg-white p-6 transition
                           hover:-translate-y-0.5 hover:border-line/30 hover:shadow-[0_12px_40px_-16px_rgba(0,0,0,0.18)]"
              >
                {post.publishedAt && (
                  <time
                    dateTime={new Date(post.publishedAt).toISOString()}
                    className="text-[11px] font-semibold uppercase tracking-widest text-muted"
                  >
                    {new Date(post.publishedAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </time>
                )}
                <h2 className="mt-2 text-lg font-bold leading-snug">{post.title}</h2>
                <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-ink/60">
                  {post.excerpt}
                </p>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold">
                  Read
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4 transition group-hover:translate-x-0.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M5 12h14m-6-6 6 6-6 6" />
                  </svg>
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-card border border-dashed border-line/30 px-6 py-16 text-center">
            <p className="text-lg font-bold">The first guides are being written</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink/60">
              We&rsquo;re putting together honest guides to staying in DHA — what
              things cost, which phase suits you, and what to expect when you
              land. In the meantime, just ask us directly.
            </p>
            <WhatsAppButton
              message={`Hi ${site.name}! I have a question about staying in Lahore.`}
              className="mt-7"
            >
              Ask us anything
            </WhatsAppButton>
          </div>
        )}
      </div>

      <StickyWhatsApp
        message={`Hi ${site.name}! I have a question about staying in Lahore.`}
        cta="Ask us on WhatsApp"
      />
    </>
  );
}
