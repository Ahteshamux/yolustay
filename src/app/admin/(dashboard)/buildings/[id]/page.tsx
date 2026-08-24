import Link from "next/link";
import { notFound } from "next/navigation";
import BuildingForm from "@/components/admin/BuildingForm";
import { getBuildingById } from "@/db/queries";

export const metadata = { title: "Edit building" };
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function EditBuildingPage({ params }: Props) {
  const { id } = await params;
  const building = await getBuildingById(id);
  if (!building) notFound();

  return (
    <>
      <nav className="mb-4 text-xs text-muted">
        <Link href="/admin/buildings" className="hover:text-ink">
          ← Buildings
        </Link>
      </nav>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight">{building.name}</h1>
        <Link
          href={`/buildings/${building.slug}`}
          target="_blank"
          className="rounded-full border border-line/25 px-3 py-1.5 text-xs font-semibold hover:border-ink"
        >
          View on site ↗
        </Link>
      </div>

      <BuildingForm building={building} />
    </>
  );
}
