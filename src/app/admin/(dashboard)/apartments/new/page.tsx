import Link from "next/link";
import ApartmentForm from "@/components/admin/ApartmentForm";
import { getCachedBuildings } from "@/db/cached";


export const metadata = { title: "Add apartment" };

export default async function NewApartmentPage() {
  const buildings = await getCachedBuildings();

  return (
    <>
      <nav className="mb-4 text-xs text-muted">
        <Link href="/admin/apartments" className="hover:text-ink">
          ← Apartments
        </Link>
      </nav>
      <h1 className="mb-6 text-2xl font-extrabold tracking-tight">Add apartment</h1>
      <ApartmentForm buildings={buildings} />
    </>
  );
}
