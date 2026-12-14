import Link from "next/link";
import Icon from "./Icon";
import { getCachedPosts } from "@/db/cached";

export default async function StayPlanningGuides({ slugs }: { slugs: readonly string[] }) {
  const posts = await getCachedPosts();
  const guides = slugs.flatMap((slug) => {
    const post = posts.find((candidate) => candidate.slug === slug);
    return post ? [post] : [];
  });
  if (!guides.length) return null;

  return (
    <section className="section pb-12">
      <h2 className="title-md">Before you book</h2>
      <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-muted">
        These guides explain the options and what to check before confirming your stay.
      </p>
      <ul className="mt-6 grid max-w-4xl gap-2 sm:grid-cols-2">
        {guides.map((post) => (
          <li key={post.slug}>
            <Link
              href={`/blog/${post.slug}`}
              className="group flex h-full items-center justify-between gap-4 rounded-[20px] bg-white px-5 py-4 text-[15px] font-semibold leading-snug text-ink transition hover:bg-white/70"
            >
              {post.title}
              <Icon name="arrow" direction="upRight" className="h-4 w-4 shrink-0 transition group-hover:translate-x-0.5" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
