import Link from "next/link";
import BuildingForm from "@/components/admin/BuildingForm";

export const metadata = { title: "Add building" };

export default function NewBuildingPage() {
  return (
    <>
      <nav className="mb-4 text-xs text-muted">
        <Link href="/admin/buildings" className="hover:text-ink">
          ← Buildings
        </Link>
      </nav>
      <h1 className="mb-6 text-2xl font-extrabold tracking-tight">Add building</h1>
      <BuildingForm />
    </>
  );
}
