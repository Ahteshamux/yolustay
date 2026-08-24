import Link from "next/link";
import { notFound } from "next/navigation";
import CarForm from "@/components/admin/CarForm";
import { getCarById } from "@/db/queries";

export const metadata = { title: "Edit car" };
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function EditCarPage({ params }: Props) {
  const { id } = await params;
  const car = await getCarById(id);
  if (!car) notFound();

  return (
    <>
      <nav className="mb-4 text-xs text-muted">
        <Link href="/admin/cars" className="hover:text-ink">
          ← Rent a car
        </Link>
      </nav>
      <h1 className="mb-6 text-2xl font-extrabold tracking-tight">{car.name}</h1>
      <CarForm car={car} />
    </>
  );
}
