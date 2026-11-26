import Link from "next/link";
import { notFound } from "next/navigation";
import {
  deleteCustomerAction,
  saveCustomerNotesAction,
  setMarketingConsentAction,
} from "@/app/admin/actions";
import DeleteButton from "@/components/admin/DeleteButton";
import Notice from "@/components/admin/Notice";
import { getCustomerById, getInvoicesForCustomer } from "@/db/queries";
import { longDate, rs } from "@/lib/invoice/model";

export const metadata = { title: "Customer" };
export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; consent?: string }>;
};

const stamp = (value: Date | string | null) =>
  value
    ? new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Karachi",
      }).format(new Date(value))
    : "";

export default async function AdminCustomerPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { saved, consent } = await searchParams;

  const customer = await getCustomerById(id);
  if (!customer) notFound();

  const invoices = await getInvoicesForCustomer(id);
  const received = invoices.reduce((sum, i) => sum + i.received, 0);
  const owed = invoices.reduce((sum, i) => sum + (i.balance ?? 0), 0);

  return (
    <>
      <div className="mb-6 text-sm text-ink/55">
        <Link href="/admin/customers" className="hover:text-ink">
          Customers
        </Link>{" "}
        / {customer.name}
      </div>

      {saved && <Notice>Notes saved.</Notice>}
      {consent === "on" && <Notice>Marketing consent recorded.</Notice>}
      {consent === "off" && <Notice>Marketing consent withdrawn. They are off the export.</Notice>}

      <div className="mb-6 flex flex-wrap items-start gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">{customer.name}</h1>
          <p className="mt-1 text-sm text-ink/55">
            <a href={`mailto:${customer.email}`} className="hover:text-ink hover:underline">
              {customer.email}
            </a>
            {customer.phone && <> · {customer.phone}</>}
          </p>
          <p className="mt-1 text-xs text-ink/45">First invoiced {stamp(customer.createdAt)}</p>
        </div>
        <form action={deleteCustomerAction} className="ml-auto">
          <input type="hidden" name="id" value={customer.id} />
          <DeleteButton
            name={customer.name}
            warning="The contact is removed. Their invoices are kept, but will no longer be listed under anyone."
          />
        </form>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <Stat label="Invoices" value={String(invoices.length)} />
        <Stat label="Received" value={rs(received)} />
        <Stat label="Outstanding" value={rs(owed)} />
      </div>

      <h2 className="text-lg font-extrabold tracking-tight">Invoices</h2>
      {invoices.length === 0 ? (
        <p className="mt-2 text-sm text-ink/55">Nothing recorded for this guest yet.</p>
      ) : (
        <div className="mt-4 overflow-hidden rounded-card border border-line/15 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-line/15 bg-paper-2">
                <tr>
                  <Th>Invoice</Th>
                  <Th>Apartment</Th>
                  <Th>Stay</Th>
                  <Th align="right">Total</Th>
                  <Th align="right">Received</Th>
                  <Th align="right">Balance</Th>
                  <Th>Email</Th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((i) => (
                  <tr key={i.id} className="border-b border-line/10 last:border-0">
                    <td className="px-4 py-3">
                      <span className="font-semibold">{i.invoiceNo}</span>
                      <span className="mt-0.5 block text-xs text-ink/45">
                        {i.kind === "token" ? "Token receipt" : "Stay"} · {stamp(i.createdAt)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-ink/70">
                      {i.building}, {i.unitType}
                    </td>
                    <td className="px-4 py-3 text-ink/70">
                      {i.checkInDate && i.checkOutDate ? (
                        <>
                          {longDate(i.checkInDate)} to {longDate(i.checkOutDate)}
                          <span className="mt-0.5 block text-xs text-ink/45">
                            {i.nights} {i.nights === 1 ? "night" : "nights"} at {rs(i.nightlyRate)}
                          </span>
                        </>
                      ) : (
                        <span className="text-ink/45">Dates not fixed</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-ink/70">
                      {i.totalAmount === null ? "·" : rs(i.totalAmount)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-ink/70">
                      {rs(i.received)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums font-semibold">
                      {i.balance === null ? "·" : rs(i.balance)}
                    </td>
                    <td className="px-4 py-3">
                      <EmailStatus
                        status={i.emailStatus}
                        error={i.emailError}
                        at={i.emailedAt}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <h2 className="mt-10 text-lg font-extrabold tracking-tight">Marketing consent</h2>
      <p className="mt-1 max-w-2xl text-sm text-ink/55">
        Only guests who have agreed appear in the CSV export. Booking with us is not consent on
        its own: they gave this address to receive an invoice.
      </p>
      <div className="mt-4 max-w-2xl rounded-card border border-line/15 bg-white px-4 py-4">
        {customer.marketingConsent ? (
          <>
            <p className="text-sm font-semibold text-green-900">
              Agreed{customer.consentAt ? ` on ${stamp(customer.consentAt)}` : ""}
            </p>
            {customer.consentSource && (
              <p className="mt-0.5 text-xs text-ink/55">How: {customer.consentSource}</p>
            )}
            <form action={setMarketingConsentAction} className="mt-3">
              <input type="hidden" name="id" value={customer.id} />
              <input type="hidden" name="consent" value="no" />
              <button
                type="submit"
                className="rounded-lg border border-line/25 px-3 py-1.5 text-xs font-semibold hover:border-ink"
              >
                Withdraw consent
              </button>
            </form>
          </>
        ) : (
          <form action={setMarketingConsentAction}>
            <input type="hidden" name="id" value={customer.id} />
            <input type="hidden" name="consent" value="yes" />
            <p className="text-sm font-semibold">Not agreed</p>
            <label className="mt-3 block text-xs font-semibold text-ink/70">
              How did they agree?
              <input
                name="source"
                placeholder="Said yes on WhatsApp, 2 Dec"
                className="mt-1 w-full rounded-lg border border-line/25 px-3 py-2 text-sm font-normal outline-none focus:border-ink"
              />
            </label>
            <button type="submit" className="btn-brand mt-3">
              Record consent
            </button>
          </form>
        )}
      </div>

      <h2 className="mt-10 text-lg font-extrabold tracking-tight">Notes</h2>
      <p className="mt-1 text-sm text-ink/55">
        For your own reference. Never shown on the website or in an email.
      </p>
      <form action={saveCustomerNotesAction} className="mt-4 max-w-2xl">
        <input type="hidden" name="id" value={customer.id} />
        <textarea
          name="notes"
          rows={5}
          defaultValue={customer.notes}
          placeholder="Repeat guest, prefers a high floor, pays by bank transfer."
          className="w-full rounded-card border border-line/25 bg-white px-4 py-3 text-sm outline-none focus:border-ink"
        />
        <button type="submit" className="btn-brand mt-3">
          Save notes
        </button>
      </form>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-card border border-line/15 bg-white px-4 py-3">
      <p className="text-xs font-bold uppercase tracking-wider text-muted">{label}</p>
      <p className="mt-1 text-xl font-extrabold tabular-nums">{value}</p>
    </div>
  );
}

function EmailStatus({
  status,
  error,
  at,
}: {
  status: string;
  error: string | null;
  at: Date | null;
}) {
  if (status === "sent") {
    return (
      <span
        title={at ? `Sent ${stamp(at)}` : undefined}
        className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-bold uppercase text-green-900"
      >
        Sent
      </span>
    );
  }
  if (status === "failed") {
    return (
      <span
        title={error ?? undefined}
        className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold uppercase text-red-900"
      >
        Failed
      </span>
    );
  }
  return (
    <span className="rounded-full bg-paper-2 px-2 py-0.5 text-[10px] font-bold uppercase text-ink/50">
      Not sent
    </span>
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
