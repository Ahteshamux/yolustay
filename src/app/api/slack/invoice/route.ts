import { after, NextResponse } from "next/server";
import { getBuildings } from "@/db/queries";
import { buildInvoice, rs, validate, type InvoiceInput } from "@/lib/invoice/model";
import { renderInvoicePdf } from "@/lib/invoice/pdf";
import { messageUser, openView, sendFileToUser, verifySlackSignature } from "@/lib/slack";

/**
 * Slack → invoice PDF.
 *
 * Typing /invoice in Slack opens a form (guest, apartment, dates, rate,
 * amount received). On submit the PDF is drawn on the server and the bot
 * sends it to the person's DM. Nothing is saved: the PDF in Slack is the
 * record. Leaving both dates empty makes a refundable token receipt.
 *
 * This one URL is both the slash command's Request URL and the app's
 * Interactivity Request URL: Slack posts form fields for the command and a
 * `payload` field for the form submission. Setup is in README, "Invoices
 * from Slack".
 */

const CALLBACK = "yolu_invoice";
const UNIT_TYPES = ["Studio", "1 Bedroom", "2 Bedroom", "3 Bedroom", "4 Bedroom"];

const isAllowed = (userId: string) =>
  (process.env.SLACK_ALLOWED_USERS ?? "")
    .split(",")
    .map((s) => s.trim())
    .includes(userId);

export async function POST(request: Request) {
  const raw = await request.text();
  if (!verifySlackSignature(raw, request.headers)) {
    return NextResponse.json({ error: "Bad signature" }, { status: 401 });
  }
  const form = new URLSearchParams(raw);

  const payloadField = form.get("payload");
  if (payloadField) return handleInteraction(JSON.parse(payloadField));

  // The slash command.
  const userId = form.get("user_id") ?? "";
  if (!isAllowed(userId)) {
    return NextResponse.json({
      response_type: "ephemeral",
      text: `Sorry, you can't make invoices. Ask the owner to add your member ID \`${userId}\` to SLACK_ALLOWED_USERS.`,
    });
  }
  try {
    await openView(form.get("trigger_id") ?? "", await invoiceForm());
  } catch (error) {
    console.error("Invoice form failed to open", error);
    return NextResponse.json({
      response_type: "ephemeral",
      text: `The invoice form couldn't open: ${(error as Error).message}. Try /invoice again.`,
    });
  }
  return new NextResponse(null, { status: 200 });
}

/**
 * Building names from the database, so spellings match the website. The
 * modal has to open within three seconds, so a slow database falls back to
 * a typed field rather than making the command fail.
 */
async function buildingNames() {
  const slow = new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500));
  try {
    const rows = await Promise.race([getBuildings(), slow]);
    return rows?.map((b) => b.name).slice(0, 99) ?? [];
  } catch {
    return [];
  }
}

const text = (t: string) => ({ type: "plain_text" as const, text: t });
const option = (t: string) => ({ text: text(t), value: t });

function input(blockId: string, label: string, element: Record<string, unknown>, extra: Record<string, unknown> = {}) {
  return { type: "input", block_id: blockId, label: text(label), element: { action_id: "v", ...element }, ...extra };
}

async function invoiceForm() {
  const names = await buildingNames();
  return {
    type: "modal",
    callback_id: CALLBACK,
    title: text("New invoice"),
    submit: text("Make PDF"),
    close: text("Cancel"),
    blocks: [
      input("guest", "Guest name", { type: "plain_text_input", placeholder: text("Muhammad Ali Khan") }),
      input("cnic", "CNIC", { type: "plain_text_input", placeholder: text("35201-1234567-1") }, { optional: true }),
      names.length
        ? input("building", "Building", { type: "static_select", options: names.map(option) })
        : input("building", "Building", { type: "plain_text_input", placeholder: text("Gold Crest") }),
      input("unit", "Apartment", {
        type: "static_select",
        options: UNIT_TYPES.map(option),
        initial_option: option("1 Bedroom"),
      }),
      input("checkin", "Check-in date", { type: "datepicker" }, {
        optional: true,
        hint: text("Leave both dates empty for a refundable token receipt."),
      }),
      input("checkin_time", "Check-in time", { type: "timepicker" }, {
        optional: true,
        hint: text("Optional. Without a time the invoice shows the weekday."),
      }),
      input("checkout", "Check-out date", { type: "datepicker" }, { optional: true }),
      input("checkout_time", "Check-out time", { type: "timepicker" }, { optional: true }),
      input("rate", "Nightly rate (Rs)", { type: "number_input", is_decimal_allowed: false, min_value: "1" }),
      input("received", "Amount received (Rs)", { type: "number_input", is_decimal_allowed: false, min_value: "0" }, {
        optional: true,
        hint: text("Advance, token or full payment. Leave empty if nothing is paid yet."),
      }),
      input("terms", "Extras", {
        type: "checkboxes",
        options: [option("Payment terms and cancellation policy")],
        initial_options: [option("Payment terms and cancellation policy")],
      }, { optional: true }),
    ],
  };
}

type StateValue = {
  value?: string | null;
  selected_option?: { value: string } | null;
  selected_date?: string | null;
  selected_time?: string | null;
  selected_options?: { value: string }[];
};
type Submission = {
  type: string;
  user: { id: string };
  view: { callback_id: string; state: { values: Record<string, { v: StateValue }> } };
};

function readForm(values: Submission["view"]["state"]["values"]): InvoiceInput {
  const get = (id: string) => values[id]?.v ?? {};
  const str = (id: string) => get(id).value?.trim() || get(id).selected_option?.value || "";
  const num = (id: string) => (str(id) ? Number(str(id)) : 0);
  return {
    guestName: str("guest"),
    cnic: str("cnic") || undefined,
    building: str("building"),
    unitType: str("unit") || "1 Bedroom",
    checkInDate: get("checkin").selected_date ?? undefined,
    checkInTime: get("checkin_time").selected_time ?? undefined,
    checkOutDate: get("checkout").selected_date ?? undefined,
    checkOutTime: get("checkout_time").selected_time ?? undefined,
    nightlyRate: num("rate"),
    received: num("received"),
    includeTerms: Boolean(get("terms").selected_options?.length),
  };
}

async function handleInteraction(payload: Submission) {
  if (payload.type !== "view_submission" || payload.view?.callback_id !== CALLBACK) {
    return new NextResponse(null, { status: 200 });
  }
  const userId = payload.user.id;
  if (!isAllowed(userId)) {
    return NextResponse.json({ response_action: "errors", errors: { guest: "You're not allowed to make invoices." } });
  }

  const data = readForm(payload.view.state.values);
  const errors = validate(data);
  if (Object.keys(errors).length) {
    return NextResponse.json({ response_action: "errors", errors });
  }

  // Close the form now; drawing and uploading run after the reply, because
  // Slack gives up on a submission that takes more than three seconds.
  after(async () => {
    try {
      const invoice = buildInvoice(data);
      const pdf = await renderInvoicePdf(invoice);
      const balance = invoice.kind === "token" ? `token ${rs(data.received)} received` : `balance ${invoice.balance.value}`;
      await sendFileToUser(
        userId,
        invoice.fileName,
        pdf,
        `Invoice *${invoice.invoiceNo}* for ${invoice.guestName}: ${invoice.line.title}, ${balance}.`,
      );
    } catch (error) {
      console.error("Invoice failed", error);
      await messageUser(userId, `The invoice couldn't be made: ${(error as Error).message}`).catch((e) =>
        console.error("Invoice failed and could not say so", e),
      );
    }
  });
  return NextResponse.json({ response_action: "clear" });
}
