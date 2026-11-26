import Link from "next/link";
import Notice from "@/components/admin/Notice";
import { getCustomersWithTotals, getRecentInvoices } from "@/db/queries";
import { rs } from "@/lib/invoice/model";

export const metadata = { title: "Customers" };
export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ saved?: string; deleted?: string }>;
};

const dateOnly = (value: Date | string | null) =>
  value
    ? new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Karachi",
      }).format(new Date(value))
    : "";

export default async function AdminCustomersPage({ searchParams }: Props) {
  const { saved, deleted } = await searchParams;
  const [rows, invoices] = await Promise.all([getCustomersWithTotals(), getRecentInvoices()]);

  /*
   * An invoice made without an email address belongs to no customer, so it
   * would vanish from this screen entirely if the page only listed
   * customers. They are shown separately instead, because "I invoiced
   * someone and now cannot find it" is the failure worth designing against.
   */
  const unlinked = invoices.filter((i) => !i.customerId);
  const failed = invoices.filter((i) => i.emailStatus === "failed");
  const consented = rows.filter((r) => r.marketingConsent).length;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Customers</h1>
          <p className="mt-1 text-sm text-ink/55">
            {rows.length} {rows.length === 1 ? "guest" : "guests"} invoiced by email ·{" "}
            {invoices.length} {invoices.length === 1 ? "invoice" : "invoices"} recorded ·{" "}
            {consented} agreed to marketing
          </p>
        </div>
        {consented > 0 && (
          <a href="/admin/customers/export" className="btn-brand ml-auto" download>
            Download marketing list
          </a>
        )}
      </div>

      {saved && <Notice>Customer saved.</Notice>}
      {deleted && <Notice>Customer deleted. Their invoices were kept.</Notice>}

      {failed.length > 0 && (
        <div className="mb-6 rounded-card border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
          <p className="font-semibold">
            {failed.length} {failed.length === 1 ? "invoice" : "invoices"} could not be emailed
          </p>
          <ul className="mt-1 space-y-0.5 text-red-800">
            {failed.slice(0, 5).map((i) => (
              <li key={i.id}>
                {i.invoiceNo} to {i.email}: {i.emailError ?? "no reason recorded"}
              </li>
            ))}
          </ul>
        </div>
      )}

      {rows.length === 0 ? (
        <div className="rounded-card border border-dashed border-line/30 bg-white py-16 text-center">
          <p className="font-semibold">No customers yet</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink/55">
            Run <code className="rounded bg-paper-2 px-1.5 py-0.5">/invoice</code> in Slack and fill
            in the guest email. Everyone you email an invoice to is listed here.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-card border border-line/15 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-line/15 bg-paper-2">
                <tr>
                  <Th>Guest</Th>
                  <Th>Email</Th>
                  <Th>Marketing</Th>
                  <Th align="right">Invoices</Th>
                  <Th align="right">Received</Th>
                  <Th align="right">Last invoice</Th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-b border-line/10 last:border-0">
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/customers/${row.id}`}
                        className="font-semibold hover:underline"
                      >
                        {row.name}
                      </Link>

                    </td>
                    <td className="px-4 py-3 text-ink/70">
                      <a href={`mailto:${row.email}`} className="hover:underline">
                        {row.email}
                      </a>
                    </td>
                    <td className="px-4 py-3">
                      {row.marketingConsent ? (
                        <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-bold uppercase text-green-900">
                          Agreed
                        </span>
                      ) : (
                        <span className="rounded-full bg-paper-2 px-2 py-0.5 text-[10px] font-bold uppercase text-ink/50">
                          Not asked
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-ink/70">
                      {row.invoiceCount}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-ink/70">
                      {rs(row.totalReceived)}
                    </td>
                    <td className="px-4 py-3 text-right text-ink/55">
                      {dateOnly(row.lastInvoiceAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {unlinked.length > 0 && (
        <>
          <h2 className="mt-10 text-lg font-extrabold tracking-tight">Invoices with no email</h2>
          <p className="mt-1 text-sm text-ink/55">
            Made without a guest email, so there is nobody to list them under.
          </p>
          <div className="mt-4 overflow-hidden rounded-card border border-line/15 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-line/15 bg-paper-2">
                  <tr>
                    <Th>Invoice</Th>
                    <Th>Guest</Th>
                    <Th>Apartment</Th>
                    <Th align="right">Received</Th>
                    <Th align="right">Made</Th>
                  </tr>
                </thead>
                <tbody>
                  {unlinked.map((i) => (
                    <tr key={i.id} className="border-b border-line/10 last:border-0">
                      <td className="px-4 py-3 font-semibold">{i.invoiceNo}</td>
                      <td className="px-4 py-3 text-ink/70">{i.guestName}</td>
                      <td className="px-4 py-3 text-ink/70">
                        {i.building}, {i.unitType}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-ink/70">
                        {rs(i.received)}
                      </td>
                      <td className="px-4 py-3 text-right text-ink/55">{dateOnly(i.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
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
