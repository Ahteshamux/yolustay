import Link from "next/link";
import PostForm from "@/components/admin/PostForm";

export const metadata = { title: "New post" };

export default function NewPostPage() {
  return (
    <>
      <nav className="mb-4 text-xs text-muted">
        <Link href="/admin/blog" className="hover:text-ink">
          ← Blog
        </Link>
      </nav>
      <h1 className="mb-6 text-2xl font-extrabold tracking-tight">New post</h1>
      <PostForm />
    </>
  );
}
