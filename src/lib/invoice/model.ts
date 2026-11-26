import { ADVANCE_PERCENT, cancellationTiers } from "@/data/policies";

/**
 * What an invoice says, worked out from what was typed in the Slack form.
 * Kept apart from the drawing so the numbers can be checked without a PDF.
 *
 * Two kinds, both on the same template:
 *  - a stay invoice, when both dates are known: nights x rate, what was
 *    received, and the balance;
 *  - a token receipt, when the dates are not fixed yet: the nightly rate and
 *    the refundable token, with everything else "to be confirmed".
 */

export type InvoiceInput = {
  guestName: string;
  cnic?: string;
  building: string;
  /** "1 Bedroom", "Studio"… "Apartment" is added when printed. */
  unitType: string;
  /** YYYY-MM-DD */
  checkInDate?: string;
  /** HH:mm, 24 hour */
  checkInTime?: string;
  checkOutDate?: string;
  checkOutTime?: string;
  nightlyRate: number;
  /** Advance, token or full payment already received. */
  received: number;
  /** Payment terms and cancellation policy box. Always shown on a token receipt. */
  includeTerms: boolean;
  /** YYYY-MM-DD; defaults to today in Lahore. */
  invoiceDate?: string;
  /**
   * Where to email the PDF. Optional: without it the invoice is still made
   * and still recorded, it just goes nowhere but Slack.
   */
  customerEmail?: string;
};

export type Tone = "good" | "bad" | "neutral";

export type Invoice = {
  kind: "stay" | "token";
  invoiceNo: string;
  invoiceDate: string;
  guestName: string;
  cnicLine: string | null;
  building: string;
  unitLabel: string;
  cards: { label: string; value: string; sub: string }[];
  line: { title: string; sub: string; column: string; amount: string };
  status: { label: string; tone: Tone; note: string };
  totals: { label: string; value: string; tone: Tone }[];
  balance: { value: string; tone: "red" | "dark" };
  terms: {
    left: { title: string; rows: { label: string; value: string }[] };
    right: { title: string; lines: string[] };
  } | null;
  thanks: { title: string; note: string };
  fileName: string;
  /**
   * The same figures as the formatted strings above, unformatted.
   *
   * The arithmetic lives here and nowhere else. Recording an invoice needs
   * numbers, and recomputing nights x rate at the call site is how a stored
   * total ends up disagreeing with the PDF the guest is holding.
   *
   * Null on a token receipt, where the dates are not fixed yet.
   */
  amounts: {
    nights: number | null;
    nightlyRate: number;
    total: number | null;
    received: number;
    balance: number | null;
  };
};

export const rs = (n: number) => `Rs ${Math.round(n).toLocaleString("en-US")}`;

/** Dates are calendar days, so they are read and printed in UTC to avoid shifting. */
const day = (iso: string) => new Date(`${iso}T00:00:00Z`);
const fmt = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...options }).format(day(iso));
export const longDate = (iso: string) => fmt(iso, { day: "2-digit", month: "short", year: "numeric" });
const shortDate = (iso: string) => fmt(iso, { day: "2-digit", month: "short" });
const weekday = (iso: string) => fmt(iso, { weekday: "long" });
const weekdayShort = (iso: string) => fmt(iso, { weekday: "short" });
const ddmm = (iso: string) => fmt(iso, { day: "2-digit" }) + fmt(iso, { month: "short" });

export function todayInLahore() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(new Date());
}

/** "19:00" → "7:00 PM" */
export function time12(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

export function nightsBetween(checkIn: string, checkOut: string) {
  return Math.round((day(checkOut).getTime() - day(checkIn).getTime()) / 86_400_000);
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** Problems to show on the form, keyed by field. Empty means it can be made. */
export function validate(input: InvoiceInput): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.guestName.trim()) errors.guest = "Add the guest's name.";
  if (!input.building.trim()) errors.building = "Add the building.";
  if (!(input.nightlyRate > 0)) errors.rate = "Add the nightly rate as a number, like 16000.";
  if (input.received < 0 || Number.isNaN(input.received)) errors.received = "Use a number, like 10000.";

  const hasIn = Boolean(input.checkInDate);
  const hasOut = Boolean(input.checkOutDate);
  if (hasIn !== hasOut) {
    errors[hasIn ? "checkout" : "checkin"] = "Add both dates, or leave both empty for a token receipt.";
  } else if (hasIn && hasOut && nightsBetween(input.checkInDate!, input.checkOutDate!) < 1) {
    errors.checkout = "Check-out must be after check-in.";
  } else if (!hasIn && !(input.received > 0)) {
    errors.received = "Without dates this is a token receipt, so add the token amount.";
  }

  // Deliberately loose. The point is to catch a typo like a missing @ or a
  // trailing comma before the mail server bounces it, not to adjudicate what
  // RFC 5322 permits — a real address that this rejected would be worse than
  // an unreal one it let through.
  const email = input.customerEmail?.trim();
  if (email && !/^[^\s@,;]+@[^\s@,;.]+\.[^\s@,;]{2,}$/.test(email)) {
    errors.email = "That email doesn't look right. Check it, or leave it empty.";
  }
  return errors;
}

/** "Muhammad Ali Khan" → "MAK" */
function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0]!.toUpperCase())
    .join("")
    .replace(/[^A-Z]/g, "")
    .slice(0, 3);
}

export function buildInvoice(input: InvoiceInput): Invoice {
  const invoiceDate = input.invoiceDate ?? todayInLahore();
  const guestName = input.guestName.trim().replace(/\s+/g, " ");
  const building = input.building.trim();
  const unitLabel = `${input.unitType} Apartment`;
  const rate = input.nightlyRate;
  const received = input.received;
  const tag = initials(guestName);
  const invoiceNo = `YS-${fmt(invoiceDate, { month: "2-digit" })}${fmt(invoiceDate, { day: "2-digit" })}${tag ? `-${tag}` : ""}`;
  const fileStem = `Yolustay_Invoice_${guestName.replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "")}`;

  const base = {
    invoiceNo,
    invoiceDate: longDate(invoiceDate),
    guestName,
    cnicLine: input.cnic?.trim() ? `CNIC: ${input.cnic.trim()}` : null,
    building,
    unitLabel,
  };

  if (!input.checkInDate || !input.checkOutDate) {
    return {
      ...base,
      kind: "token",
      cards: [
        { label: "CHECK-IN", value: "To be confirmed", sub: "Dates pending" },
        { label: "CHECK-OUT", value: "To be confirmed", sub: "Dates pending" },
        { label: "NIGHTS", value: "To be confirmed", sub: "Duration pending" },
      ],
      line: {
        title: `${building}, ${unitLabel}`,
        sub: "Stay dates and number of nights to be confirmed",
        column: "NIGHTLY RATE",
        amount: rs(rate),
      },
      status: { label: "Received", tone: "good", note: "Refundable token received." },
      totals: [
        { label: "Total stay amount", value: "To be confirmed", tone: "neutral" },
        { label: "Token received", value: rs(received), tone: "good" },
      ],
      balance: { value: "Pending dates", tone: "dark" },
      terms: {
        left: {
          title: "PAYMENT TERMS",
          rows: [
            { label: "Refundable token", value: `${rs(received)}  Paid` },
            { label: "Nightly rate", value: rs(rate) },
          ],
        },
        right: {
          title: "REFUND TERMS",
          lines: [`The ${rs(received)} token is refundable.`, "Stay dates are not yet confirmed."],
        },
      },
      thanks: { title: "Thank you for choosing Yolustay!", note: "We look forward to welcoming you." },
      fileName: `${fileStem}_Token_${ddmm(invoiceDate)}${fmt(invoiceDate, { year: "numeric" })}.pdf`,
      amounts: { nights: null, nightlyRate: rate, total: null, received, balance: null },
    };
  }

  const { checkInDate: inDate, checkOutDate: outDate } = input;
  const nights = nightsBetween(inDate, outDate);
  const total = nights * rate;
  const balance = Math.max(0, total - received);
  const paidInFull = received >= total;

  // The weekday names of each night, while there are few enough to read.
  const nightNames = Array.from({ length: nights }, (_, i) =>
    weekdayShort(new Date(day(inDate).getTime() + i * 86_400_000).toISOString().slice(0, 10)),
  );
  const nightsSub = nights <= 3 ? `${nightNames.join(" + ")} night${nights === 1 ? "" : "s"}` : `${rs(rate)} per night`;

  const when = (date: string, t?: string) => (t ? `${shortDate(date)} ${time12(t)}` : shortDate(date));

  const status = paidInFull
    ? { label: "Paid", tone: "good" as const, note: "Paid in full. Thank you!" }
    : received > 0
      ? { label: "Partially Paid", tone: "bad" as const, note: "Please clear the balance at check-in." }
      : { label: "Unpaid", tone: "bad" as const, note: `A ${ADVANCE_PERCENT}% advance confirms the booking.` };

  const advance = Math.round((total * ADVANCE_PERCENT) / 100);
  const rest = total - advance;

  return {
    ...base,
    kind: "stay",
    cards: [
      { label: "CHECK-IN", value: longDate(inDate), sub: input.checkInTime ? time12(input.checkInTime) : weekday(inDate) },
      { label: "CHECK-OUT", value: longDate(outDate), sub: input.checkOutTime ? time12(input.checkOutTime) : weekday(outDate) },
      { label: "NIGHTS", value: String(nights), sub: nightsSub },
    ],
    line: {
      title: `${building}, ${unitLabel}`,
      sub: `${plural(nights, "night")} x ${rs(rate)}  |  ${when(inDate, input.checkInTime)} to ${when(outDate, input.checkOutTime)}`,
      column: "AMOUNT",
      amount: rs(total),
    },
    status,
    totals: [
      { label: "Total amount", value: rs(total), tone: "neutral" },
      ...(received > 0
        ? [{ label: paidInFull ? "Amount paid" : "Advance received", value: rs(received), tone: "good" as const }]
        : []),
    ],
    balance: { value: rs(balance), tone: balance > 0 ? "red" : "dark" },
    terms: input.includeTerms
      ? {
          left: {
            title: "PAYMENT TERMS",
            rows: [
              { label: `Advance (${ADVANCE_PERCENT}%)`, value: `${rs(advance)}  ${received >= advance ? "Paid" : "Due"}` },
              { label: `At check-in (${100 - ADVANCE_PERCENT}%)`, value: `${rs(rest)}  ${paidInFull ? "Paid" : "Due"}` },
            ],
          },
          right: {
            title: "CANCELLATION POLICY",
            lines: cancellationTiers.map((t) => `${t.refund}: ${t.when.charAt(0).toLowerCase()}${t.when.slice(1)}.`),
          },
        }
      : null,
    thanks: { title: "Thank you for staying with us!", note: "We hope you have a comfortable stay at Yolustay." },
    fileName: `${fileStem}_${ddmm(inDate)}.pdf`,
    amounts: { nights, nightlyRate: rate, total, received, balance },
  };
}
