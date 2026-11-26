import type { Metadata } from "next";
import { pageMetadata } from "@/lib/pageMetadata";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import SmartImage from "@/components/SmartImage";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import WhatsAppButton from "@/components/WhatsAppButton";
import { site } from "@/data/site";
import { getCachedPosts } from "@/db/cached";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";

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
      {/*
        The subtitle used to read "the people who actually run the buildings".
        We are an independent operator and run none of them, and that is the
        exact implied-affiliation claim the Ads account was suspended over.
      */}
      <PageHeader
        title="Guides to staying in Lahore"
        subtitle="Written by the people who let the apartments: what things cost, which phase to pick, and what to expect when you land"
      />

      <div className="section py-8 sm:py-12">
        {publishedPosts.length > 0 ? (
          <div className="grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {publishedPosts.map((post, i) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group flex flex-col"
              >
                {post.coverImage && (
                  <div className="relative mb-3.5 aspect-[16/9] overflow-hidden rounded-2xl bg-paper-2">
                    {/*
                      The first row is above the fold on every screen size, so
                      it holds the LCP element. Lazily loading it meant the top
                      cards rendered as empty grey boxes and filled in late,
                      which reads as broken images rather than as slow ones.
                      Three is the widest the grid ever gets.
                    */}
                    <SmartImage
                      src={post.coverImage}
                      alt={post.imageAlts?.[0] ?? ""}
                      sizes="(max-width: 640px) 90vw, (max-width: 1024px) 50vw, 33vw"
                      priority={i < 3}
                      className="transition duration-500 group-hover:scale-105"
                    />
                  </div>
                )}

                <div className="flex flex-1 flex-col">
                {post.publishedAt && (
                  <time
                    dateTime={new Date(post.publishedAt).toISOString()}
                    className="text-sm text-ink/55"
                  >
                    {new Date(post.publishedAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </time>
                )}
                <h2 className="mt-1 text-lg font-semibold leading-snug text-ink group-hover:underline group-hover:underline-offset-4">{post.title}</h2>
                <p className="mt-1.5 line-clamp-2 text-[15px] leading-relaxed text-ink/60">
                  {post.excerpt}
                </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-card border border-dashed border-line/30 px-6 py-16 text-center">
            <p className="text-lg font-bold">The first guides are being written</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink/60">
              We&rsquo;re putting together honest guides to staying in DHA: what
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
      <BreadcrumbJsonLd name="Blog" path="/blog" />
    </>
  );
}
