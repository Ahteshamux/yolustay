import type { Metadata } from "next";
import { pageMetadata } from "@/lib/pageMetadata";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import SmartImage from "@/components/SmartImage";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import WhatsAppButton from "@/components/WhatsAppButton";
import { site } from "@/data/site";
import { getCachedPosts } from "@/db/cached";

export const revalidate = 60;

/**
 * The words live in src/data/pages.ts and can be overridden per page from
 * /admin/pages, so the title and description are editable without a deploy.
 */
export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata("/blog");
}

export default async function BlogPage() {
  const publishedPosts = await getCachedPosts();

  return (
    <>
      <PageHeader
        title="Guides to staying in Lahore"
        subtitle="Written by the people who actually run the buildings — what things cost, which phase to pick, and what to expect when you land"
      />

      <div className="section py-10">
        {publishedPosts.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {publishedPosts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group flex flex-col overflow-hidden rounded-card border border-line/15 bg-white transition
                           hover:-translate-y-0.5 hover:border-line/30 hover:shadow-[0_12px_40px_-16px_rgba(0,0,0,0.18)]"
              >
                {post.coverImage && (
                  <div className="relative aspect-[16/9] overflow-hidden bg-ink-2">
                    <SmartImage
                      src={post.coverImage}
                      alt=""
                      sizes="(max-width: 640px) 90vw, 33vw"
                      className="transition duration-500 group-hover:scale-105"
                    />
                  </div>
                )}

                <div className="flex flex-1 flex-col p-6">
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
                </div>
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
