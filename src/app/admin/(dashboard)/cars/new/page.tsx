import Link from "next/link";
import CarForm from "@/components/admin/CarForm";

export const metadata = { title: "Add car" };

export default function NewCarPage() {
  return (
    <>
      <nav className="mb-4 text-xs text-muted">
        <Link href="/admin/cars" className="hover:text-ink">
          ← Rent a car
        </Link>
      </nav>
      <h1 className="mb-6 text-2xl font-extrabold tracking-tight">Add car</h1>
      <CarForm />
    </>
  );
}
