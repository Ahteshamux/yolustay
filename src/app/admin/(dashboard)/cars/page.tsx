import Link from "next/link";
import { deleteCarAction } from "@/app/admin/actions";
import DeleteButton from "@/components/admin/DeleteButton";
import Notice from "@/components/admin/Notice";
import { getAllCars } from "@/db/queries";

export const metadata = { title: "Rent a car" };
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ saved?: string; deleted?: string }> };

export default async function AdminCarsPage({ searchParams }: Props) {
  const { saved, deleted } = await searchParams;
  const rows = await getAllCars();

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Rent a car</h1>
          <p className="mt-1 text-sm text-ink/55">
            {rows.length} total · {rows.filter((r) => r.published).length} live on the site
          </p>
        </div>
        <Link href="/admin/cars/new" className="btn-brand ml-auto">
          Add car
        </Link>
      </div>

      {saved && <Notice>Car saved. The site has been updated.</Notice>}
      {deleted && <Notice>Car deleted.</Notice>}

      {rows.length === 0 ? (
        <div className="rounded-card border border-dashed border-line/30 bg-white py-16 text-center">
          <p className="font-semibold">No cars yet</p>
          <Link href="/admin/cars/new" className="btn-brand mt-6">
            Add car
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-card border border-line/15 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-line/15 bg-paper-2">
                <tr>
                  <Th>Car</Th>
                  <Th>Category</Th>
                  <Th>Photo</Th>
                  <Th align="right">PKR / day</Th>
                  <Th>Status</Th>
                  <Th align="right">Actions</Th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-b border-line/10 last:border-0">
                    <td className="px-4 py-3">
                      <Link href={`/admin/cars/${row.id}`} className="font-semibold hover:underline">
                        {row.name}
                      </Link>
                      <span className="mt-0.5 block text-xs text-ink/45">
                        {row.seats} seats{row.withDriver ? " · with driver" : ""}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-ink/70">{row.category}</td>
                    <td className="px-4 py-3">
                      {row.image ? (
                        <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-bold uppercase text-green-900">
                          Added
                        </span>
                      ) : (
                        <span className="rounded-full bg-paper-2 px-2 py-0.5 text-[10px] font-bold uppercase text-ink/50">
                          Missing
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-ink/70">
                      {row.pricePkr.toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      {row.published ? (
                        <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-bold uppercase text-green-900">
                          Live
                        </span>
                      ) : (
                        <span className="rounded-full bg-paper-2 px-2 py-0.5 text-[10px] font-bold uppercase text-ink/50">
                          Hidden
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/cars/${row.id}`}
                          className="rounded-lg border border-line/25 px-2.5 py-1.5 text-xs font-semibold hover:border-ink"
                        >
                          Edit
                        </Link>
                        <form action={deleteCarAction}>
                          <input type="hidden" name="id" value={row.id} />
                          <DeleteButton name={row.name} />
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}

function Th({ children, align }: { children: React.ReactNode; align?: "right" }) {
  return (
    <th
      className={`px-4 py-3 text-xs font-bold uppercase tracking-wider text-muted ${
        align === "right" ? "text-right" : "text-left"
      }`}
    >
      {children}
    </th>
  );
}
