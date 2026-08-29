import Link from "next/link";
import Notice from "@/components/admin/Notice";
import { sitePages } from "@/data/pages";
import { getPageSeo } from "@/db/queries";

export const metadata = { title: "Pages" };
export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ saved?: string }>;
};

/**
 * The fixed pages — the ones that are not rows someone created.
 *
 * They are listed from the registry in src/data/pages.ts rather than from the
 * database, because a page exists whether or not anyone has overridden it.
 * The row only says what has been changed.
 */
export default async function AdminPagesPage({ searchParams }: Props) {
  const { saved } = await searchParams;
  const overrides = await getPageSeo();

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight">Pages</h1>
        <p className="mt-1 text-sm text-ink/55">
          The fixed pages. Apartments, buildings and posts carry their own SEO on their own
          edit screens.
        </p>
      </div>

      {saved && <Notice>Page saved. The site has been updated.</Notice>}

      <ul className="grid gap-3">
        {sitePages.map((page) => {
          const row = overrides[page.path];
          const custom = Boolean(row?.seoTitle?.trim() || row?.seoDescription?.trim());

          return (
            <li key={page.key}>
              <Link
                href={`/admin/pages/${page.key}`}
                className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2 rounded-card border
                           border-line/15 bg-white p-4 transition hover:border-line/35"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold">{page.label}</span>
                    <code className="rounded-md bg-paper-2 px-1.5 py-0.5 text-xs text-ink/55">
                      {page.path}
                    </code>
                  </div>
                  <p className="mt-1 truncate text-sm text-ink/55">
                    {row?.seoTitle?.trim() || page.title}
                  </p>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${
                    custom ? "bg-brand text-ink" : "bg-paper-2 text-ink/50"
                  }`}
                >
                  {custom ? "Custom" : "Default"}
                </span>
                <span aria-hidden className="shrink-0 text-ink/30">
                  ›
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
