/**
 * Renders the invoice emails to HTML files so the template can be read
 * before a guest reads it: npm run email:preview [outDir].
 *
 * Nothing is sent and no mailbox password is needed. The subject and the
 * plain text version are printed, because a mail client that refuses HTML
 * shows the text and that copy deserves checking too.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { renderInvoiceEmail } from "../src/lib/invoice/emailContent";
import { buildInvoice, type InvoiceInput } from "../src/lib/invoice/model";

const out = process.argv[2] ?? join(tmpdir(), "yolu-email-preview");
mkdirSync(out, { recursive: true });

const samples: { label: string; input: InvoiceInput }[] = [
  {
    label: "stay-partially-paid",
    input: {
      guestName: "Muneeb Shoaib",
      building: "Zameen Aurum",
      unitType: "2 Bedroom",
      checkInDate: "2026-12-10",
      checkOutDate: "2026-12-13",
      nightlyRate: 21000,
      received: 31500,
      includeTerms: true,
      invoiceDate: "2026-11-27",
    },
  },
  {
    label: "stay-paid-in-full",
    input: {
      guestName: "Sarah Mahmood",
      building: "Gold Crest",
      unitType: "Studio",
      checkInDate: "2026-12-01",
      checkInTime: "19:00",
      checkOutDate: "2026-12-04",
      checkOutTime: "12:00",
      nightlyRate: 15000,
      received: 45000,
      includeTerms: true,
      invoiceDate: "2026-11-27",
    },
  },
  {
    label: "token-receipt",
    input: {
      guestName: "Muhammad Ali Khan",
      building: "Gold Crest",
      unitType: "1 Bedroom",
      nightlyRate: 16000,
      received: 10000,
      includeTerms: true,
      invoiceDate: "2026-11-27",
    },
  },
];

for (const { label, input } of samples) {
  const email = renderInvoiceEmail(buildInvoice(input));
  const file = join(out, `${label}.html`);
  writeFileSync(file, email.html);

  console.log(`\n${"=".repeat(68)}\n${label}\n${"=".repeat(68)}`);
  console.log(`Subject: ${email.subject}\n`);
  console.log(email.text);
  console.log(`\nHTML: ${file}`);
}
