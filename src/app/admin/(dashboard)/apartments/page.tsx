import Link from "next/link";
import { getAllApartments} from "@/db/queries";
import { deleteApartmentAction } from "@/app/admin/actions";
import DeleteButton from "@/components/admin/DeleteButton";
import Notice from "@/components/admin/Notice";
import { getCachedBuildings } from "@/db/cached";

export const metadata = { title: "Apartments" };
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ saved?: string; deleted?: string; draft?: string }> };

export default async function AdminApartmentsPage({ searchParams }: Props) {
  const { saved, deleted, draft } = await searchParams;
  const [rows, buildings] = await Promise.all([getAllApartments(), getCachedBuildings()]);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Apartments</h1>
          <p className="mt-1 text-sm text-ink/55">
            {rows.length} total · {rows.filter((r) => r.published).length} live on the site
          </p>
        </div>
        <Link href="/admin/apartments/new" className="btn-brand ml-auto">
          Add apartment
        </Link>
      </div>

      {saved && <Notice>Apartment saved. The site has been updated.</Notice>}
      {draft && (
        <Notice>
          Saved as a draft. It is not on the site — publish it when the copy is written.
        </Notice>
      )}
      {deleted && <Notice>Apartment deleted.</Notice>}

      {rows.length === 0 ? (
        <div className="rounded-card border border-dashed border-line/30 bg-white py-16 text-center">
          <p className="font-semibold">No apartments yet</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-ink/55">
            Add your first one, or run <code className="text-xs">npm run db:seed</code> to
            load the seventeen starter listings.
          </p>
          <Link href="/admin/apartments/new" className="btn-brand mt-6">
            Add apartment
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-card border border-line/15 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-line/15 bg-paper-2">
                <tr>
                  <Th>Apartment</Th>
                  <Th>Building</Th>
                  <Th align="right">Price</Th>
                  <Th>Status</Th>
                  <Th align="right">Actions</Th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-b border-line/10 last:border-0">
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/apartments/${row.id}`}
                        className="font-semibold hover:underline"
                      >
                        {row.name}
                      </Link>
                      <span className="mt-0.5 block text-xs text-ink/45">/{row.slug}</span>
                    </td>
                    <td className="px-4 py-3 text-ink/70">
                      {buildings.find((b) => b.slug === row.buildingSlug)?.name ?? row.buildingSlug}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-ink/70">
                      {row.pricePkr.toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {row.published ? (
                          <Pill tone="live">Live</Pill>
                        ) : (
                          <Pill tone="off">Hidden</Pill>
                        )}
                        {row.featured && <Pill tone="brand">Home</Pill>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/apartments/${row.slug}`}
                          target="_blank"
                          className="rounded-lg border border-line/25 px-2.5 py-1.5 text-xs font-semibold hover:border-ink"
                        >
                          View
                        </Link>
                        <Link
                          href={`/admin/apartments/${row.id}`}
                          className="rounded-lg border border-line/25 px-2.5 py-1.5 text-xs font-semibold hover:border-ink"
                        >
                          Edit
                        </Link>
                        <form action={deleteApartmentAction}>
                          <input type="hidden" name="id" value={row.id} />
                          <input type="hidden" name="slug" value={row.slug} />
                          <input type="hidden" name="buildingSlug" value={row.buildingSlug} />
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

function Pill({ children, tone }: { children: React.ReactNode; tone: "live" | "off" | "brand" }) {
  const styles = {
    live: "bg-green-100 text-green-900",
    off: "bg-paper-2 text-ink/50",
    brand: "bg-brand text-white",
  }[tone];
  return (
    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${styles}`}>
      {children}
    </span>
  );
}
