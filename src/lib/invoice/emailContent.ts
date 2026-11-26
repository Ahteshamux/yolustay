import { site } from "@/data/site";
import type { Invoice } from "./model";

/**
 * The email a guest receives with their invoice: subject, plain text and
 * HTML. Composition only.
 *
 * Deliberately free of the transport, the mailbox password and nodemailer,
 * which all live in ./email.ts behind a server-only guard. Keeping the words
 * apart from the sending is what lets `npm run email:preview` render exactly
 * what the guest will see, without a mail server and without being able to
 * touch a credential.
 */

/** HTML-escapes a value that came from the Slack form. */
const esc = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** The guest's first name, for a greeting that is not "Dear Sir or Madam". */
const firstName = (full: string) => full.trim().split(/\s+/)[0] ?? "there";

/**
 * The rows the guest most wants to see without opening the PDF: where, when
 * and what is left to pay. Taken from the built invoice rather than
 * recalculated, so the email and the attachment always say the same thing.
 */
function summaryRows(invoice: Invoice) {
  const rows: { label: string; value: string }[] = [
    { label: "Invoice", value: invoice.invoiceNo },
    { label: "Apartment", value: `${invoice.building}, ${invoice.unitLabel}` },
  ];
  if (invoice.kind === "stay") {
    const [checkIn, checkOut, nights] = invoice.cards;
    rows.push(
      { label: "Check in", value: `${checkIn.value}, ${checkIn.sub}` },
      { label: "Check out", value: `${checkOut.value}, ${checkOut.sub}` },
      { label: "Nights", value: nights.value },
    );
  }
  for (const total of invoice.totals) rows.push({ label: total.label, value: total.value });

  /*
   * The closing row is the one the guest is looking for, so it says the
   * thing rather than printing a figure they have to interpret:
   *  - a token receipt has no balance to show, and the "to be confirmed"
   *    total above has already said the dates are not set, so repeating
   *    "Stay dates: Pending dates" adds a line and no information;
   *  - a settled invoice says so, because "Balance: Rs 0" makes a guest who
   *    has paid in full stop and check whether they still owe something.
   */
  if (invoice.kind === "stay") {
    rows.push(
      invoice.amounts.balance === 0
        ? { label: "Status", value: "Paid in full" }
        : { label: "Balance", value: invoice.balance.value },
    );
  }
  return rows;
}

/**
 * What the guest receives, composed and nothing more. Kept separate from the
 * sending so `npm run email:preview` can render the real thing to a file: an
 * email template that can only be seen by emailing somebody is a template
 * that gets checked in production.
 */
export function renderInvoiceEmail(invoice: Invoice) {
  return {
    subject: subjectFor(invoice),
    text: textBody(invoice),
    html: htmlBody(invoice),
  };
}

function subjectFor(invoice: Invoice) {
  return invoice.kind === "token"
    ? `Your Yolu Stay booking receipt ${invoice.invoiceNo}`
    : `Your Yolu Stay invoice ${invoice.invoiceNo}`;
}

function textBody(invoice: Invoice) {
  const lines = summaryRows(invoice).map((r) => `${r.label}: ${r.value}`);
  const opening =
    invoice.kind === "token"
      ? "Thank you for your booking. Your receipt for the refundable token is attached as a PDF."
      : "Thank you for booking with Yolu Stay. Your invoice is attached as a PDF.";
  return [
    `Hi ${firstName(invoice.guestName)},`,
    "",
    opening,
    "",
    ...lines,
    "",
    "If anything on it looks wrong, reply to this email or message us on WhatsApp and we will put it right.",
    "",
    // One line when the WhatsApp and call numbers are the same, which today
    // they are. Listing an identical number twice looks like a mistake.
    site.phoneDisplay === site.whatsappDisplay
      ? `WhatsApp or call: ${site.whatsappDisplay}`
      : `WhatsApp: ${site.whatsappDisplay}`,
    ...(site.phoneDisplay === site.whatsappDisplay ? [] : [`Phone: ${site.phoneDisplay}`]),
    `Email: ${site.email}`,
    site.url.replace(/^https?:\/\//, ""),
    "",
    "Yolu Stay",
  ].join("\n");
}

function htmlBody(invoice: Invoice) {
  const opening =
    invoice.kind === "token"
      ? "Thank you for your booking. Your receipt for the refundable token is attached as a PDF."
      : "Thank you for booking with Yolu Stay. Your invoice is attached as a PDF.";

  const rows = summaryRows(invoice)
    .map(
      (r, i) => `
        <tr>
          <td style="padding:10px 0;${i ? "border-top:1px solid #ececec;" : ""}color:#6b6b6b;font-size:14px;">${esc(r.label)}</td>
          <td style="padding:10px 0;${i ? "border-top:1px solid #ececec;" : ""}color:#171717;font-size:14px;font-weight:600;text-align:right;">${esc(r.value)}</td>
        </tr>`,
    )
    .join("");

  // Inline styles and a table for the figures: Gmail strips <style> blocks,
  // and Outlook still lays out tables more predictably than flexbox.
  return `<!doctype html>
<html lang="en">
<body style="margin:0;padding:0;background:#f6f6f4;">
  <div style="max-width:560px;margin:0 auto;padding:32px 20px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#171717;">
    <p style="margin:0 0 20px;font-size:18px;font-weight:700;">Yolu Stay</p>
    <p style="margin:0 0 6px;font-size:15px;">Hi ${esc(firstName(invoice.guestName))},</p>
    <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#3f3f3f;">${esc(opening)}</p>
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;background:#ffffff;border-radius:12px;padding:18px 20px;">
      ${rows}
    </table>
    <p style="margin:24px 0 0;font-size:14px;line-height:1.6;color:#3f3f3f;">
      If anything on it looks wrong, reply to this email or message us on
      <a href="https://wa.me/${site.whatsapp}" style="color:#171717;font-weight:600;">WhatsApp</a>
      and we will put it right.
    </p>
    <p style="margin:24px 0 0;padding-top:18px;border-top:1px solid #e4e4e0;font-size:13px;line-height:1.7;color:#6b6b6b;">
      ${esc(site.phoneDisplay === site.whatsappDisplay ? `WhatsApp or call: ${site.whatsappDisplay}` : site.whatsappDisplay)}<br>
      <a href="mailto:${site.email}" style="color:#6b6b6b;">${site.email}</a><br>
      <a href="${site.url}" style="color:#6b6b6b;">${site.url.replace(/^https?:\/\//, "")}</a>
    </p>
  </div>
</body>
</html>`;
}
