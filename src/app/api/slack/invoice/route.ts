import { after, NextResponse } from "next/server";
import {
  getBuildings,
  recordInvoice,
  setInvoiceEmailResult,
  upsertCustomer,
} from "@/db/queries";
import { isEmailConfigured, sendInvoiceEmail } from "@/lib/invoice/email";
import { buildInvoice, rs, validate, type InvoiceInput } from "@/lib/invoice/model";
import { renderInvoicePdf } from "@/lib/invoice/pdf";
import {
  messageUser,
  openView,
  respondLater,
  sendFileToUser,
  updateView,
  verifySlackSignature,
} from "@/lib/slack";

/**
 * Slack → invoice PDF.
 *
 * Typing /invoice in Slack opens a form (guest, apartment, dates, rate,
 * amount received, and optionally the guest's email). On submit the PDF is
 * drawn on the server and the bot sends it to the person's DM. Leaving both
 * dates empty makes a refundable token receipt.
 *
 * Every invoice is recorded in the `invoices` table, and an invoice with an
 * email is also emailed to the guest and files the guest in `customers`.
 * The Slack DM is still sent either way: it is the copy the sender keeps,
 * and it is what reports a failed email.
 *
 * This one URL is both the slash command's Request URL and the app's
 * Interactivity Request URL: Slack posts form fields for the command and a
 * `payload` field for the form submission. Setup is in README, "Invoices
 * from Slack".
 */

const CALLBACK = "yolu_invoice";
const OPEN_BUTTON = "yolu_invoice_open";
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
  await openInvoiceForm(form.get("trigger_id") ?? "", userId, form.get("response_url"));
  return new NextResponse(null, { status: 200 });
}

/**
 * Opens the form in two steps: an empty "Loading" modal at once, then the
 * real form once the building names are in.
 *
 * Slack's trigger dies three seconds after /invoice is typed, and Hostinger
 * stops the app after five quiet minutes, so the first command after a lull
 * also pays for the app starting. Waiting for the database on top of that
 * lost the race (expired_trigger_id, 24 Dec 2026).
 *
 * If it is lost anyway, the person gets a button. Pressing it carries a fresh
 * trigger to an app that is awake by then.
 */
async function openInvoiceForm(triggerId: string, userId: string, responseUrl: string | null | undefined) {
  let viewId: string;
  try {
    viewId = await openView(triggerId, loadingView());
  } catch (error) {
    console.error("Invoice form failed to open", error);
    if (responseUrl) {
      after(() =>
        respondLater(responseUrl, openAgainMessage()).catch((e) => console.error("Could not offer the button", e)),
      );
    }
    return;
  }

  after(async () => {
    try {
      await updateView(viewId, await invoiceForm());
    } catch (error) {
      console.error("Invoice form failed to load", error);
      await messageUser(
        userId,
        `The invoice form couldn't load: ${(error as Error).message}. Close it and try /invoice again.`,
      ).catch((e) => console.error("Form failed and could not say so", e));
    }
  });
}

const loadingView = () => ({
  type: "modal",
  callback_id: `${CALLBACK}_loading`,
  title: text("New invoice"),
  close: text("Cancel"),
  blocks: [{ type: "section", text: text("Loading the form…") }],
});

const openAgainMessage = () => ({
  response_type: "ephemeral",
  text: "The invoice form is ready now. Press the button to open it.",
  blocks: [
    { type: "section", text: text("The invoice form is ready now. Press the button to open it.") },
    {
      type: "actions",
      elements: [{ type: "button", action_id: OPEN_BUTTON, style: "primary", text: text("Open invoice form") }],
    },
  ],
});

/**
 * Building names from the database, so spellings match the website. A slow
 * database falls back to a typed field rather than leaving the form loading.
 */
async function buildingNames() {
  const slow = new Promise<null>((resolve) => setTimeout(() => resolve(null), 5000));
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
      input(
        "email",
        "Guest email",
        { type: "email_text_input", placeholder: text("guest@example.com") },
        {
          optional: true,
          hint: text(
            isEmailConfigured()
              ? "The invoice is emailed to the guest and they are added to the customer list. Leave empty to only get the PDF here."
              : "Email sending is not set up yet, so this is saved but nothing is sent.",
          ),
        },
      ),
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
type ButtonPress = {
  type: "block_actions";
  user: { id: string };
  trigger_id: string;
  response_url?: string;
  actions?: { action_id: string }[];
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
    customerEmail: str("email") || undefined,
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

async function handleInteraction(payload: Submission | ButtonPress) {
  if ("actions" in payload) {
    if (payload.actions?.some((a) => a.action_id === OPEN_BUTTON) && isAllowed(payload.user.id)) {
      await openInvoiceForm(payload.trigger_id, payload.user.id, payload.response_url);
    }
    return new NextResponse(null, { status: 200 });
  }
  if (!("view" in payload) || payload.type !== "view_submission" || payload.view?.callback_id !== CALLBACK) {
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

  // Close the form now; drawing, emailing and saving run after the reply,
  // because Slack gives up on a submission that takes more than three seconds.
  after(() => deliver(userId, data));
  return NextResponse.json({ response_action: "clear" });
}

/**
 * Draws the invoice, emails it if there is an address, records it, and
 * reports back in Slack.
 *
 * The order is deliberate. The PDF in the sender's DM is the thing that must
 * survive, because it is what gets forwarded by hand when anything else here
 * breaks. So the database and the mail server are each allowed to fail
 * without taking the Slack upload down with them, and each failure is named
 * in the DM rather than only in a server log nobody reads.
 */
/**
 * Lowercases the first letter only, so a sentence of its own reads correctly
 * when it is spliced mid sentence. "Emailed to x" stays "emailed to x", while
 * "Could NOT be emailed" keeps its shouting.
 */
const lower = (sentence: string) => sentence.charAt(0).toLowerCase() + sentence.slice(1);

async function deliver(userId: string, data: InvoiceInput) {
  let invoice;
  let pdf;
  try {
    invoice = buildInvoice(data);
    pdf = await renderInvoicePdf(invoice);
  } catch (error) {
    console.error("Invoice failed to render", error);
    await messageUser(userId, `The invoice couldn't be made: ${(error as Error).message}`).catch((e) =>
      console.error("Invoice failed and could not say so", e),
    );
    return;
  }

  const email = data.customerEmail?.trim();
  const { amounts } = invoice;

  // Saved before the email is attempted, so a send that fails still leaves a
  // row to explain why, and the guest is on the customer list either way.
  let invoiceId: string | undefined;
  let saveError: string | undefined;
  try {
    const customer = email
      ? await upsertCustomer({ email, name: invoice.guestName })
      : undefined;
    const row = await recordInvoice({
      invoiceNo: invoice.invoiceNo,
      kind: invoice.kind,
      customerId: customer?.id ?? null,
      guestName: invoice.guestName,
      email: email ?? null,
      cnic: data.cnic ?? null,
      building: invoice.building,
      unitType: data.unitType,
      checkInDate: data.checkInDate ?? null,
      checkOutDate: data.checkOutDate ?? null,
      nights: amounts.nights,
      nightlyRate: amounts.nightlyRate,
      totalAmount: amounts.total,
      received: amounts.received,
      balance: amounts.balance,
      createdBySlackUser: userId,
    });
    invoiceId = row?.id;
  } catch (error) {
    saveError = (error as Error).message;
    console.error("Invoice could not be recorded", error);
  }

  // Emailing the guest.
  let emailLine: string;
  if (!email) {
    emailLine = "Not emailed: no address was given.";
  } else if (!isEmailConfigured()) {
    emailLine = `Not emailed: SMTP_PASSWORD isn't set on the server. ${email} is saved.`;
  } else {
    try {
      await sendInvoiceEmail(email, invoice, pdf);
      emailLine = `Emailed to ${email}.`;
      if (invoiceId) {
        await setInvoiceEmailResult(invoiceId, { status: "sent" }).catch((e) =>
          console.error("Email sent but not recorded as sent", e),
        );
      }
    } catch (error) {
      const message = (error as Error).message;
      console.error("Invoice email failed", error);
      emailLine = `Could NOT be emailed to ${email}: ${message}. The PDF above is fine, so you can send it by hand.`;
      if (invoiceId) {
        await setInvoiceEmailResult(invoiceId, { status: "failed", error: message }).catch((e) =>
          console.error("Email failed and could not be recorded as failed", e),
        );
      }
    }
  }

  const balance =
    invoice.kind === "token" ? `token ${rs(amounts.received)} received` : `balance ${invoice.balance.value}`;
  const lines = [
    `Invoice *${invoice.invoiceNo}* for ${invoice.guestName}: ${invoice.line.title}, ${balance}.`,
    emailLine,
  ];
  if (saveError) lines.push(`Not saved to the customer list: ${saveError}`);

  try {
    await sendFileToUser(userId, invoice.fileName, pdf, lines.join("\n"));
  } catch (error) {
    console.error("Invoice PDF could not be sent to Slack", error);
    const sent = email ? ` and ${lower(emailLine.replace(/\.$/, ""))}` : "";
    await messageUser(
      userId,
      `The invoice was made${sent}, but the PDF couldn't be uploaded here: ${(error as Error).message}`,
    ).catch((e) => console.error("Upload failed and could not say so", e));
  }
}
