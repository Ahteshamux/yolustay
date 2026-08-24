import Link from "next/link";
import { notFound } from "next/navigation";
import ApartmentForm from "@/components/admin/ApartmentForm";
import { getApartmentById} from "@/db/queries";
import { getCachedBuildings } from "@/db/cached";

export const metadata = { title: "Edit apartment" };
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function EditApartmentPage({ params }: Props) {
  const { id } = await params;
  const [apartment, buildings] = await Promise.all([getApartmentById(id), getCachedBuildings()]);
  if (!apartment) notFound();

  return (
    <>
      <nav className="mb-4 text-xs text-muted">
        <Link href="/admin/apartments" className="hover:text-ink">
          ← Apartments
        </Link>
      </nav>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight">{apartment.name}</h1>
        <Link
          href={`/apartments/${apartment.slug}`}
          target="_blank"
          className="rounded-full border border-line/25 px-3 py-1.5 text-xs font-semibold hover:border-ink"
        >
          View on site ↗
        </Link>
      </div>

      <ApartmentForm apartment={apartment} buildings={buildings} />
    </>
  );
}
