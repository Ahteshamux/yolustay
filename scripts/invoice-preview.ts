/**
 * Renders sample invoices to a folder so the template can be checked
 * without Slack: npm run invoice:preview [outDir]. Defaults to a temp folder,
 * since generated files stay out of the repo.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildInvoice, type InvoiceInput } from "../src/lib/invoice/model";
import { renderInvoicePdf } from "../src/lib/invoice/pdf";

const out = process.argv[2] ?? join(tmpdir(), "yolu-invoice-preview");
mkdirSync(out, { recursive: true });

const samples: InvoiceInput[] = [
  { guestName: "Muneeb Shoaib", cnic: "41303-3890920-3", building: "Zameen Aurum", unitType: "2 Bedroom",
    checkInDate: "2026-10-28", checkOutDate: "2026-10-30", nightlyRate: 21000, received: 42000, includeTerms: true, invoiceDate: "2026-10-27" },
  { guestName: "Faheem Javed", cnic: "35202-7820978-3", building: "Gold Crest", unitType: "3 Bedroom",
    checkInDate: "2026-10-17", checkInTime: "19:00", checkOutDate: "2026-10-18", checkOutTime: "12:00", nightlyRate: 34000, received: 10000, includeTerms: false, invoiceDate: "2026-10-16" },
  { guestName: "Muhammad Ali Khan", cnic: "35201-9550845-5", building: "Gold Crest", unitType: "1 Bedroom",
    nightlyRate: 16000, received: 10000, includeTerms: true, invoiceDate: "2026-11-03" },
];

async function main() {
  for (const input of samples) {
    const invoice = buildInvoice(input);
    writeFileSync(join(out, invoice.fileName), await renderInvoicePdf(invoice));
    console.log(join(out, invoice.fileName));
  }
}

main();
