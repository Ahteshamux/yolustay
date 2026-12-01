import { jsonLd } from "@/lib/jsonLd";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getCachedApartments,
  getCachedBuildingsWithInventory,
  getCachedPostBySlug,
  getCachedPosts,
} from "@/db/cached";
import SmartImage from "@/components/SmartImage";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import WhatsAppButton from "@/components/WhatsAppButton";
import { DEFAULT_OG_IMAGES, ogBase } from "@/lib/pageMetadata";
import { countWord } from "@/lib/format";
import { fillPostFigures } from "@/lib/postFigures";
import { sanitizePostHtml } from "@/lib/sanitizeHtml";
import { selectRelatedGuides } from "@/lib/internalLinking";
import { slugsForPrerender } from "@/lib/prerender";
import {
  postDefaults,
  resolveH1,
  resolveImageAlt,
  resolveSeoDescription,
  resolveTitleMetadata,
} from "@/lib/seo";
import { BUSINESS_ID, site } from "@/data/site";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 60;

export async function generateStaticParams() {
  const rows = await slugsForPrerender("blog posts", getCachedPosts);
  return rows.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getCachedPostBySlug(slug);
  if (!post) return {};

  const defaults = postDefaults(post);
  const description = resolveSeoDescription(post, defaults.description);

  return {
    title: resolveTitleMetadata(post, defaults.title),
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      ...ogBase(`/blog/${post.slug}`),
      type: "article",
      title: resolveTitleMetadata(post, defaults.title),
      description,
      publishedTime: post.publishedAt
        ? new Date(post.publishedAt).toISOString()
        : undefined,
      // Without this a shared link is a wall of text. WhatsApp is where these
      // get passed around, so the cover earns its keep here more than anywhere.
      // A post without a cover falls back to the site card: returning an
      // openGraph object here replaces the layout's, image included.
      images: post.coverImage ? [{ url: post.coverImage, alt: post.imageAlts?.[0] || post.title }] : DEFAULT_OG_IMAGES,
    },
    twitter: {
      card: "summary_large_image",
      images: post.coverImage ? [post.coverImage] : DEFAULT_OG_IMAGES,
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getCachedPostBySlug(slug);
  if (!post) notFound();

  const [all, apartments, buildings] = await Promise.all([
    getCachedPosts(),
    getCachedApartments(),
    getCachedBuildingsWithInventory(),
  ]);
  const more = selectRelatedGuides(post.slug, all);
  // {price:slug} and friends become the unit's current rate; see postFigures.
  // Sanitised last: the admin writes HTML, so the stored markup is reduced to
  // the formatting tags the template styles before it is rendered raw below.
  const body = sanitizePostHtml(
    fillPostFigures(post.body ?? "", apartments, buildings.length),
  );

  return (
    <>
      <article className="section max-w-3xl py-12">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-xs text-muted">
          <Link href="/" className="hover:text-ink">Home</Link>
          <span aria-hidden>/</span>
          <Link href="/blog" className="hover:text-ink">Blog</Link>
        </nav>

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

        <h1 className="mt-2 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
          {resolveH1(post, post.title)}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-ink/60 sm:text-lg">{post.excerpt}</p>

        {post.coverImage && (
          <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-card bg-ink-2">
            <SmartImage
              src={post.coverImage}
              alt={resolveImageAlt(post, 0, post.title)}
              sizes="(max-width: 768px) 100vw, 768px"
              priority
            />
          </div>
        )}

        {/*
          Post bodies are HTML, written in the admin. Keep the markup simple —
          h2, h3, p, ul, ol, blockquote, a, figure/img — and the styles below
          handle the rest.
        */}
        <div
          className="mt-10 leading-relaxed text-ink/80
                     [&_a]:font-semibold [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-2
                     [&_blockquote]:my-6 [&_blockquote]:border-l-4 [&_blockquote]:border-brand [&_blockquote]:pl-4 [&_blockquote]:text-ink/70
                     [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-ink
                     [&_h3]:mt-8 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-ink
                     [&_li]:mb-1.5 [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:pl-5
                     [&_p]:mt-4 [&_ul]:my-4 [&_ul]:list-disc [&_ul]:pl-5
                     [&_figure]:my-8 [&_figcaption]:mt-2 [&_figcaption]:text-sm [&_figcaption]:text-ink/50
                     [&_img]:w-full [&_img]:rounded-card [&_img]:bg-paper-2"
          dangerouslySetInnerHTML={{ __html: body }}
        />

        <aside className="mt-12 rounded-card bg-brand p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-white">Staying in Lahore?</h2>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-white/80">
            {/* The count is live: this once said "five DHA towers" when there were two. */}
            We rent out our own private apartments in {countWord(buildings.length).toLowerCase()}{" "}
            buildings across Lahore. Send us your dates and we&rsquo;ll come back with
            what&rsquo;s free and what it costs.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <WhatsAppButton
              message={`Hi ${site.name}! I read your guide "${post.title}" and I'd like to ask about an apartment.`}
              variant="ink"
            >
              Check availability
            </WhatsAppButton>
            <Link
              href="/apartments"
              className="rounded-full border border-ink/25 px-5 py-3 text-center text-sm font-semibold text-ink transition hover:bg-ink hover:text-white"
            >
              Browse apartments
            </Link>
          </div>
        </aside>
      </article>

      {more.length > 0 && (
        <section className="section max-w-3xl pb-12">
          <h2 className="mb-5 text-xl font-semibold tracking-tight">More guides</h2>
          <ul className="divide-y divide-line/15 border-y border-line/15">
            {more.map((p) => (
              <li key={p.slug}>
                <Link href={`/blog/${p.slug}`} className="group flex items-center gap-4 py-4">
                  <span className="font-semibold group-hover:text-ink/70">{p.title}</span>
                  <svg
                    viewBox="0 0 24 24"
                    className="ml-auto h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-0.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M5 12h14m-6-6 6 6-6 6" />
                  </svg>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <StickyWhatsApp
        message={`Hi ${site.name}! I have a question about staying in Lahore.`}
        cta="Ask us on WhatsApp"
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            description: post.excerpt,
            // Absolute, as Google requires; a post with no cover uses the
            // same site card its link preview shows.
            image: post.coverImage
              ? [new URL(post.coverImage, site.url).toString()]
              : DEFAULT_OG_IMAGES.map((img) => new URL(img.url, site.url).toString()),
            datePublished: post.publishedAt
              ? new Date(post.publishedAt).toISOString()
              : undefined,
            dateModified: new Date(post.updatedAt).toISOString(),
            author: {
              "@type": "Organization",
              "@id": BUSINESS_ID,
              name: site.name,
              url: `${site.url}/about`,
            },
            publisher: {
              "@type": "Organization",
              "@id": BUSINESS_ID,
              name: site.name,
              url: site.url,
              logo: { "@type": "ImageObject", url: `${site.url}/apple-icon.png` },
            },
            mainEntityOfPage: `${site.url}/blog/${post.slug}`,
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: site.url,
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "Blog",
                item: `${site.url}/blog`,
              },
              {
                "@type": "ListItem",
                position: 3,
                name: post.title,
              },
            ],
          }),
        }}
      />
    </>
  );
}
