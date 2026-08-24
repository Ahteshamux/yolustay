import Link from "next/link";
import { deleteBuildingAction } from "@/app/admin/actions";
import DeleteButton from "@/components/admin/DeleteButton";
import Notice from "@/components/admin/Notice";
import { getAllApartments} from "@/db/queries";
import { getCachedBuildings } from "@/db/cached";

export const metadata = { title: "Buildings" };
export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ saved?: string; deleted?: string; inuse?: string }>;
};

export default async function AdminBuildingsPage({ searchParams }: Props) {
  const { saved, deleted, inuse } = await searchParams;
  const [rows, apartments] = await Promise.all([getCachedBuildings(), getAllApartments()]);

  const unitCount = (slug: string) =>
    apartments.filter((a) => a.buildingSlug === slug).length;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Buildings</h1>
          <p className="mt-1 text-sm text-ink/55">
            {rows.length} total · every apartment belongs to one
          </p>
        </div>
        <Link href="/admin/buildings/new" className="btn-brand ml-auto">
          Add building
        </Link>
      </div>

      {saved && <Notice>Building saved. The site has been updated.</Notice>}
      {deleted && <Notice>Building deleted.</Notice>}
      {inuse && (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          That building still has apartments in it. Move or delete those first, so no
          listing is left without a building.
        </p>
      )}

      {rows.length === 0 ? (
        <div className="rounded-card border border-dashed border-line/30 bg-white py-16 text-center">
          <p className="font-semibold">No buildings yet</p>
          <Link href="/admin/buildings/new" className="btn-brand mt-6">
            Add building
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-card border border-line/15 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-line/15 bg-paper-2">
                <tr>
                  <Th>Building</Th>
                  <Th>Area</Th>
                  <Th>Photo</Th>
                  <Th align="right">Apartments</Th>
                  <Th align="right">Actions</Th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const units = unitCount(row.slug);
                  return (
                    <tr key={row.id} className="border-b border-line/10 last:border-0">
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/buildings/${row.id}`}
                          className="font-semibold hover:underline"
                        >
                          {row.name}
                        </Link>
                        <span className="mt-0.5 block text-xs text-ink/45">/{row.slug}</span>
                      </td>
                      <td className="px-4 py-3 text-ink/70">{row.area}</td>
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
                      <td className="px-4 py-3 text-right tabular-nums text-ink/70">{units}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/buildings/${row.slug}`}
                            target="_blank"
                            className="rounded-lg border border-line/25 px-2.5 py-1.5 text-xs font-semibold hover:border-ink"
                          >
                            View
                          </Link>
                          <Link
                            href={`/admin/buildings/${row.id}`}
                            className="rounded-lg border border-line/25 px-2.5 py-1.5 text-xs font-semibold hover:border-ink"
                          >
                            Edit
                          </Link>
                          <form action={deleteBuildingAction}>
                            <input type="hidden" name="id" value={row.id} />
                            <input type="hidden" name="slug" value={row.slug} />
                            <DeleteButton
                              name={row.name}
                              blockedReason={
                                units
                                  ? `Move or delete its ${units} apartment${units === 1 ? "" : "s"} first — they would be left without a building.`
                                  : undefined
                              }
                            />
                          </form>
                        </div>
                      </td>
                    </tr>
                  );
                })}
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
