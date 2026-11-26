import { NextResponse } from "next/server";
import { getConsentedCustomers } from "@/db/queries";
import { isAuthenticated } from "@/lib/auth";

/**
 * Downloads the marketing list as a CSV, for uploading to Google Customer
 * Match or a Meta Custom Audience.
 *
 * Only guests whose `marketingConsent` is true are included. Everyone else
 * is simply absent from the file, so there is no way to upload a list that
 * nobody agreed to by clicking the wrong thing.
 *
 * The file deliberately carries no CNIC, no notes and no invoice figures.
 * An ad platform needs an email address to match on, and sending it a
 * national ID number or what somebody paid would be handing over data the
 * upload has no use for.
 *
 * Checked for a session here rather than relying on the middleware, which
 * the middleware's own comment says is a convenience layer and not the
 * security boundary. A route handler renders no layout, so nothing else
 * would check.
 */

export const dynamic = "force-dynamic";

/** RFC 4180: wrap in quotes when the value holds a comma, quote or newline. */
function cell(value: string | null) {
  const text = value ?? "";
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export async function GET() {
  if (!(await isAuthenticated())) {
    return new NextResponse("Not authorised", { status: 401 });
  }

  const rows = await getConsentedCustomers();
  const header = "email,name,phone,consent_recorded";
  const body = rows.map((r) =>
    [
      cell(r.email),
      cell(r.name),
      cell(r.phone),
      cell(r.consentAt ? r.consentAt.toISOString().slice(0, 10) : ""),
    ].join(","),
  );

  // A BOM so Excel opens non-ASCII names correctly rather than as mojibake.
  const csv = "﻿" + [header, ...body].join("\r\n") + "\r\n";
  const stamp = new Date().toISOString().slice(0, 10);

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="yolu-marketing-list-${stamp}.csv"`,
      // A list of people's contact details should not sit in any cache.
      "Cache-Control": "no-store, private",
    },
  });
}
