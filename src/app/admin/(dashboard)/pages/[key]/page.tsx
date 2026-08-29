import Link from "next/link";
import { notFound } from "next/navigation";
import PageSeoForm from "@/components/admin/PageSeoForm";
import { getSitePage } from "@/data/pages";
import { getPageSeo } from "@/db/queries";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ key: string }> };

export async function generateMetadata({ params }: Props) {
  const { key } = await params;
  return { title: getSitePage(key)?.label ?? "Page" };
}

export default async function EditPageSeo({ params }: Props) {
  const { key } = await params;
  const page = getSitePage(key);
  if (!page) notFound();

  const overrides = await getPageSeo();

  return (
    <>
      <div className="mb-6">
        <Link href="/admin/pages" className="text-sm text-ink/55 hover:text-ink">
          ← Pages
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight">{page.label}</h1>
      </div>

      <PageSeoForm page={page} row={overrides[page.path]} />
    </>
  );
}
