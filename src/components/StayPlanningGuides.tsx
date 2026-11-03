import Link from "next/link";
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
      <h2 className="text-xl font-extrabold tracking-tight">Before you book</h2>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/70">
        These guides explain the options and what to check before confirming your stay.
      </p>
      <ul className="mt-4 max-w-3xl space-y-3">
        {guides.map((post) => (
          <li key={post.slug}>
            <Link href={`/blog/${post.slug}`} className="text-sm font-semibold underline underline-offset-4 hover:text-brand">
              {post.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
