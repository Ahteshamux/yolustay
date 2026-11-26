import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { site } from "@/data/site";
import { renderInvoiceEmail } from "./emailContent";
import type { Invoice } from "./model";

/**
 * Emails an invoice PDF to the guest.
 *
 * Sent over the Hostinger mailbox the business already owns rather than
 * through a sending service, because the domain's SPF and DKIM records
 * already authorise Hostinger: an invoice from info@yolustay.com passes
 * both checks today, with nothing new to verify. A third-party sender
 * would need its own domain verification before anything it sent would
 * reach a Gmail inbox reliably, and an invoice in a spam folder reads to
 * the guest as an invoice nobody sent.
 *
 * SMTP_PASSWORD is the mailbox password, set in the host's environment. It
 * is never read at build time, so a missing value disables sending rather
 * than breaking the build.
 */

/**
 * Read on every call, never captured at module load.
 *
 * This file is imported by a route, and a host that supplies environment
 * variables late would otherwise bake in whatever was set at import time.
 * That exact mistake is already recorded in next.config.ts, where reading
 * SUPABASE_URL too early built an empty allow-list and broke every uploaded
 * photo with nothing in the logs. One env read per invoice costs nothing.
 *
 * 465 is implicit TLS, which Hostinger supports and needs no STARTTLS upgrade.
 */
const config = () => ({
  host: process.env.SMTP_HOST ?? "smtp.hostinger.com",
  port: Number(process.env.SMTP_PORT ?? 465),
  user: process.env.SMTP_USER ?? site.email,
  password: process.env.SMTP_PASSWORD,
});

/** Whether an invoice can be emailed at all. False locally, where no password is set. */
export function isEmailConfigured() {
  return Boolean(config().password);
}

let cached: {
  host: string;
  port: number;
  user: string;
  password: string;
  transporter: Transporter;
} | null = null;

function transport() {
  const { host, port, user, password } = config();
  if (!password) {
    throw new Error(
      "SMTP_PASSWORD is not set, so invoices can't be emailed. Add the info@yolustay.com mailbox password to the environment.",
    );
  }

  // One pooled transport per server instance: building a fresh one per
  // invoice means a fresh TLS handshake and login for a one-line send.
  //
  // The password is part of what identifies the pool, not just the host and
  // user. Leave it out and a corrected password keeps failing, because the
  // pool goes on presenting the credentials it was built with: the fix looks
  // like it did not work, and the obvious next move is to change a password
  // that was already right.
  if (
    cached &&
    cached.host === host &&
    cached.port === port &&
    cached.user === user &&
    cached.password === password
  ) {
    return cached.transporter;
  }

  cached?.transporter.close();
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass: password },
    pool: true,
    maxConnections: 2,
  });
  cached = { host, port, user, password, transporter };
  return transporter;
}

/**
 * Sends the invoice. Throws on failure, with the transport's own message, so
 * the caller can record why and tell the person in Slack.
 */
export async function sendInvoiceEmail(to: string, invoice: Invoice, pdf: Uint8Array) {
  let info;
  try {
    info = await sendOnce(to, invoice, pdf);
  } catch (error) {
    throw new Error(explain(error as Error));
  }

  // A 250 from the server with the address in `rejected` is still a failure.
  if (info.rejected?.length) {
    throw new Error(`The mail server refused ${info.rejected.join(", ")}`);
  }
  return { messageId: info.messageId };
}

/**
 * Turns a bare SMTP complaint into one that names the likely cause.
 *
 * A 535 after a password that demonstrably works in webmail is nearly always
 * the `$` rule: Next expands `$NAME` inside a .env file, so a password
 * containing a dollar sign arrives at the mail server truncated. Nobody
 * guesses that from "Authentication failed", and the natural response is to
 * change a password that was never wrong.
 */
function explain(error: Error) {
  const message = error.message;
  if (!/\b535\b|Invalid login/i.test(message)) return message;

  /*
   * The hint is unconditional on purpose. It cannot be narrowed by checking
   * whether the password holds a "$", because by the time this code reads
   * process.env the expansion has already happened and the dollar sign is
   * gone: the check would fire on the fixed case and stay silent on the
   * broken one, which is worse than no check.
   */
  return (
    `${message} If the password works in webmail, the likely cause is a "$" in it: ` +
    `Next expands $NAME inside a .env file, so the mail server receives a truncated ` +
    `password. Escape it as \\$, or use a password with no dollar sign. Otherwise check ` +
    `SMTP_PASSWORD is the mailbox password for SMTP_USER, with no stray spaces.`
  );
}

async function sendOnce(to: string, invoice: Invoice, pdf: Uint8Array) {
  return transport().sendMail({
    from: { name: site.name, address: config().user },
    to,
    // A guest who hits reply should reach the inbox, not a no-reply void.
    replyTo: site.email,
    ...renderInvoiceEmail(invoice),
    attachments: [
      { filename: invoice.fileName, content: Buffer.from(pdf), contentType: "application/pdf" },
    ],
  });
}
