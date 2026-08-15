import Link from "next/link";
import { getAllPosts } from "@/db/queries";
import { deletePostAction } from "@/app/admin/actions";
import DeleteButton from "@/components/admin/DeleteButton";
import Notice from "@/components/admin/Notice";

export const metadata = { title: "Blog" };
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ saved?: string; deleted?: string }> };

export default async function AdminBlogPage({ searchParams }: Props) {
  const { saved, deleted } = await searchParams;
  const rows = await getAllPosts();

  const live = rows.filter((r) => r.status === "published");
  const planned = rows.filter((r) => r.status === "planned");

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Blog</h1>
          <p className="mt-1 text-sm text-ink/55">
            {live.length} published · {planned.length} still to write
          </p>
        </div>
        <Link href="/admin/blog/new" className="btn-brand ml-auto">
          New post
        </Link>
      </div>

      {saved && <Notice>Post saved.</Notice>}
      {deleted && <Notice>Post deleted.</Notice>}

      {rows.length === 0 ? (
        <div className="rounded-card border border-dashed border-line/30 bg-white py-16 text-center">
          <p className="font-semibold">No posts yet</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-ink/55">
            Run <code className="text-xs">npm run db:seed</code> to load the twenty
            planned posts with their briefs, or write one from scratch.
          </p>
          <Link href="/admin/blog/new" className="btn-brand mt-6">
            New post
          </Link>
        </div>
      ) : (
        <div className="grid gap-6">
          {live.length > 0 && <PostGroup title="Published" rows={live} />}
          {planned.length > 0 && (
            <PostGroup
              title="Planned"
              description="Briefs waiting to be written. Nobody can see these."
              rows={planned}
            />
          )}
        </div>
      )}
    </>
  );
}

function PostGroup({
  title,
  description,
  rows,
}: {
  title: string;
  description?: string;
  rows: Awaited<ReturnType<typeof getAllPosts>>;
}) {
  return (
    <section>
      <h2 className="text-sm font-bold uppercase tracking-wider text-muted">{title}</h2>
      {description && <p className="mt-1 text-sm text-ink/50">{description}</p>}

      <ul className="mt-3 divide-y divide-line/10 overflow-hidden rounded-card border border-line/15 bg-white">
        {rows.map((row) => (
          <li key={row.id} className="flex flex-wrap items-center gap-3 p-4">
            <div className="min-w-0 flex-1">
              <Link href={`/admin/blog/${row.id}`} className="font-semibold hover:underline">
                {row.title}
              </Link>
              <p className="mt-0.5 truncate text-xs text-ink/45">
                /{row.slug}
                {row.headKeyword && ` · ${row.headKeyword}`}
              </p>
            </div>

            {row.status === "published" && row.publishedAt && (
              <time
                dateTime={new Date(row.publishedAt).toISOString()}
                className="hidden text-xs text-ink/50 sm:block"
              >
                {new Date(row.publishedAt).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </time>
            )}

            <div className="flex items-center gap-2">
              {row.status === "published" && (
                <Link
                  href={`/blog/${row.slug}`}
                  target="_blank"
                  className="rounded-lg border border-line/25 px-2.5 py-1.5 text-xs font-semibold hover:border-ink"
                >
                  View
                </Link>
              )}
              <Link
                href={`/admin/blog/${row.id}`}
                className="rounded-lg border border-line/25 px-2.5 py-1.5 text-xs font-semibold hover:border-ink"
              >
                {row.body ? "Edit" : "Write"}
              </Link>
              <form action={deletePostAction}>
                <input type="hidden" name="id" value={row.id} />
                <input type="hidden" name="slug" value={row.slug} />
                <DeleteButton name={row.title} />
              </form>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
