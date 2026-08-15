import Link from "next/link";
import { notFound } from "next/navigation";
import PostForm from "@/components/admin/PostForm";
import { getPostById } from "@/db/queries";

export const metadata = { title: "Edit post" };
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function EditPostPage({ params }: Props) {
  const { id } = await params;
  const post = await getPostById(id);
  if (!post) notFound();

  return (
    <>
      <nav className="mb-4 text-xs text-muted">
        <Link href="/admin/blog" className="hover:text-ink">
          ← Blog
        </Link>
      </nav>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight">{post.title}</h1>
        {post.status === "published" ? (
          <Link
            href={`/blog/${post.slug}`}
            target="_blank"
            className="rounded-full border border-line/25 px-3 py-1.5 text-xs font-semibold hover:border-ink"
          >
            View on site ↗
          </Link>
        ) : (
          <span className="rounded-full bg-paper-2 px-3 py-1.5 text-xs font-semibold text-ink/50">
            Not published
          </span>
        )}
      </div>

      <PostForm post={post} />
    </>
  );
}
