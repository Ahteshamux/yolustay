import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage, type RGB } from "pdf-lib";
import { site } from "@/data/site";
import type { Invoice, Tone } from "./model";

/**
 * Draws the Yolustay invoice: the template the earlier ReportLab invoices
 * were made with (dark header with the logo, three date cards, the line
 * item, totals with the balance box, terms, dark footer), on one A4 page.
 *
 * Measurements are in points from the top of the page, as read off the old
 * PDFs, so `top()` turns them into pdf-lib's bottom-up y.
 */

const W = 595.28;
const H = 841.89;
const L = 44; // left margin
const R = 551; // right edge of content
const top = (y: number) => H - y;

const hex = (h: string): RGB =>
  rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);

const C = {
  ink: hex("#141414"),
  red: hex("#DF0001"),
  white: hex("#FFFFFF"),
  text: hex("#1A1A1A"),
  muted: hex("#6B6B6B"),
  faint: hex("#A0A0A0"),
  panel: hex("#F4F4F4"),
  rule: hex("#D9D9D9"),
  green: hex("#1E8E3E"),
  greenBg: hex("#E6F4EA"),
  redBg: hex("#FDECEC"),
};

/** The app icon from public/Icon logo.svg (a 1080 box). */
const LOGO_PATHS = [
  "M538.529 283.224C544.361 282.634 557.28 283.316 563.213 284.047C614.292 290.335 661.186 314.108 693.468 354.183C643.465 315.156 584.273 311.853 533.658 352.245C422.245 441.156 375.06 598.855 354.074 734.127C351.415 755.266 349.378 776.478 347.967 797.741L236 798C242.122 632.934 340.368 295.372 538.529 283.224Z",
  "M604.308 452.269C637.186 449.625 685.397 460.782 712.955 478.812C707.67 478.576 700.705 478.102 695.537 478.457C590.508 485.685 533.974 628.601 515.755 714.32C512.815 728.177 510.444 742.158 508.648 756.212C507.832 762.489 506.392 794.464 503.483 797.722C466.596 798.042 429.707 798.084 392.82 797.856C397.585 703.544 425.296 594.299 486.533 520.111C517.515 482.58 554.914 456.603 604.308 452.269Z",
  "M682.338 598.879C715.533 596.344 745.558 606.558 773.27 624.163C765.271 624.815 757.05 625.456 749.477 628.168C685.698 650.988 662.238 738.244 660.829 797.277L639.965 797.753C610.432 798.353 579.401 797.649 549.64 797.825C555.122 714.264 582.704 608.339 682.338 598.879Z",
  "M766.774 638.397C834.631 638.283 843.787 749.579 843.792 797.835L809.559 798C809.732 744.737 802.711 680.695 766.774 638.397Z",
  "M703.676 489.928C778.877 497.061 807.251 588.346 820.595 650.459C804.586 635.855 803.695 632.759 782.571 624.68C775.769 604.939 771.324 585.602 762.224 566.244C753.256 547.166 743.142 529.548 729.138 513.545C721.484 504.799 710.975 498.28 703.676 489.928Z",
];

type Fonts = { regular: PDFFont; bold: PDFFont };

function painter(page: PDFPage, fonts: Fonts) {
  const rect = (x: number, y: number, w: number, h: number, color: RGB) =>
    page.drawRectangle({ x, y: top(y + h), width: w, height: h, color });

  const rrect = (x: number, y: number, w: number, h: number, r: number, color: RGB) =>
    page.drawSvgPath(
      `M ${r} 0 H ${w - r} Q ${w} 0 ${w} ${r} V ${h - r} Q ${w} ${h} ${w - r} ${h} H ${r} Q 0 ${h} 0 ${h - r} V ${r} Q 0 0 ${r} 0 Z`,
      { x, y: top(y), color },
    );

  type TextOpts = { size: number; bold?: boolean; color?: RGB; align?: "left" | "right" };
  const text = (s: string, x: number, baseline: number, o: TextOpts) => {
    const font = o.bold ? fonts.bold : fonts.regular;
    const width = font.widthOfTextAtSize(s, o.size);
    page.drawText(s, {
      x: o.align === "right" ? x - width : x,
      y: top(baseline),
      size: o.size,
      font,
      color: o.color ?? C.text,
    });
    return width;
  };

  /** Shrinks a line until it fits, so a long building or name never overruns. */
  const fit = (s: string, x: number, baseline: number, maxWidth: number, o: TextOpts) => {
    const font = o.bold ? fonts.bold : fonts.regular;
    let size = o.size;
    while (size > 6 && font.widthOfTextAtSize(s, size) > maxWidth) size -= 0.5;
    return text(s, x, baseline, { ...o, size });
  };

  return { rect, rrect, text, fit, circle: (x: number, y: number, r: number, color: RGB) => page.drawCircle({ x, y: top(y), size: r, color }) };
}

const toneColor = (tone: Tone) => (tone === "good" ? C.green : tone === "bad" ? C.red : C.text);

export async function renderInvoicePdf(inv: Invoice): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(`Yolustay invoice ${inv.invoiceNo}, ${inv.guestName}`);
  doc.setAuthor("Yolustay");
  doc.setSubject(`${inv.line.title}; ${inv.kind === "token" ? "refundable token receipt" : "stay invoice"}`);
  doc.setProducer("Yolustay invoices");
  doc.setCreator("Yolustay");

  const page = doc.addPage([W, H]);
  const fonts = { regular: await doc.embedFont(StandardFonts.Helvetica), bold: await doc.embedFont(StandardFonts.HelveticaBold) };
  const p = painter(page, fonts);

  // Header
  p.rect(0, 0, W, 150, C.ink);
  p.rect(0, 150, W, 5, C.red);
  p.rrect(L, 44, 60, 60, 11, C.red);
  for (const d of LOGO_PATHS) page.drawSvgPath(d, { x: L, y: top(44), scale: 60 / 1080, color: C.white });
  p.text("YOLUSTAY", 118, 71, { size: 22, bold: true, color: C.white });
  p.text("Serviced Apartments  |  Lahore", 118, 86, { size: 9.5, color: C.faint });
  p.text("INVOICE", R, 73, { size: 31, bold: true, color: C.white, align: "right" });
  p.rect(R - 40, 81, 40, 3.5, C.red);
  const meta = (label: string, value: string, baseline: number) => {
    const w = p.text(value, R, baseline, { size: 9.5, color: C.faint, align: "right" });
    p.text(label, R - w - 4, baseline, { size: 9.5, color: C.faint, align: "right" });
  };
  meta("Invoice No.", inv.invoiceNo, 102);
  meta("Date", inv.invoiceDate, 116);

  // Billed to / property
  const COL2 = 308;
  p.text("BILLED TO", L, 200, { size: 8.5, bold: true, color: C.red });
  p.fit(inv.guestName, L, 222, COL2 - L - 12, { size: 15, bold: true });
  if (inv.cnicLine) p.text(inv.cnicLine, L, 238, { size: 9.5, color: C.muted });
  p.text("PROPERTY", COL2, 200, { size: 8.5, bold: true, color: C.red });
  p.fit(inv.building, COL2, 222, R - COL2, { size: 15, bold: true });
  p.text(inv.unitLabel, COL2, 238, { size: 9.5, color: C.muted });

  // Date cards
  const cardW = 161.6;
  inv.cards.forEach((card, i) => {
    const x = L + i * (cardW + 11.1);
    p.rrect(x, 264, cardW, 66, 6, C.panel);
    p.rect(x, 274, 3, 46, C.red);
    p.text(card.label, x + 14, 281, { size: 7.5, bold: true, color: C.muted });
    p.fit(card.value, x + 14, 301, cardW - 22, { size: 13, bold: true });
    p.fit(card.sub, x + 14, 317, cardW - 22, { size: 9.5, color: C.muted });
  });

  // Line item
  p.rect(L, 352, R - L, 28, C.ink);
  p.text("DESCRIPTION", L + 12, 370, { size: 9.5, bold: true, color: C.white });
  p.text(inv.line.column, R - 12, 370, { size: 9.5, bold: true, color: C.white, align: "right" });
  p.rect(L, 380, R - L, 40, C.panel);
  const amountW = p.text(inv.line.amount, R - 12, 404, { size: 11, bold: true, align: "right" });
  const descMax = R - L - 24 - amountW - 16;
  p.fit(inv.line.title, L + 12, 397, descMax, { size: 10.5, bold: true });
  p.fit(inv.line.sub, L + 12, 411, descMax, { size: 8.5, color: C.muted });

  // Payment status
  p.text("PAYMENT STATUS", L, 453, { size: 9, bold: true });
  const good = inv.status.tone === "good";
  const labelW = fonts.bold.widthOfTextAtSize(inv.status.label, 9.5);
  p.rrect(L, 462, labelW + 38, 22, 11, good ? C.greenBg : C.redBg);
  p.circle(L + 14, 473, 3.3, good ? C.green : C.red);
  p.text(inv.status.label, L + 24, 476.5, { size: 9.5, bold: true, color: good ? C.green : C.red });
  p.text(inv.status.note, L, 502, { size: 9, color: C.muted });

  // Totals and balance
  const TX = 308;
  const RX = R - 12;
  inv.totals.forEach((row, i) => {
    const y = 453 + i * 22.5;
    p.text(row.label, TX, y, { size: 10.5, color: C.muted });
    p.text(row.value, RX, y, { size: 10.5, bold: true, color: toneColor(row.tone), align: "right" });
  });
  page.drawLine({ start: { x: TX, y: top(488) }, end: { x: R, y: top(488) }, thickness: 0.6, color: C.rule });
  p.rrect(301, 492, R - 301, 38, 4, inv.balance.tone === "red" ? C.red : C.ink);
  p.text("BALANCE DUE", 314, 517, { size: 13.5, bold: true, color: C.white });
  p.text(inv.balance.value, RX, 516.5, { size: 12, bold: true, color: C.white, align: "right" });

  // Terms
  let y = 542;
  if (inv.terms) {
    const rows = Math.max(inv.terms.left.rows.length, inv.terms.right.lines.length);
    const h = 36 + rows * 17;
    p.rrect(L, y, R - L, h, 6, C.panel);
    p.rect(L, y + 10, 3, h - 20, C.red);
    page.drawLine({ start: { x: 294, y: top(y + 13) }, end: { x: 294, y: top(y + h - 13) }, thickness: 0.6, color: C.rule });
    p.text(inv.terms.left.title, 60, y + 20, { size: 9, bold: true, color: C.red });
    inv.terms.left.rows.forEach((row, i) => {
      p.text(row.label, 60, y + 39 + i * 17, { size: 9.5, color: C.muted });
      p.text(row.value, 279, y + 39 + i * 17, { size: 9.5, bold: true, align: "right" });
    });
    p.text(inv.terms.right.title, 305, y + 20, { size: 9, bold: true, color: C.red });
    inv.terms.right.lines.forEach((line, i) => {
      p.fit(line, 305, y + 39 + i * 17, R - 305 - 14, { size: 9, color: C.muted });
    });
    y += h + 36;
  } else {
    y += 40;
  }

  // Thanks
  p.text(inv.thanks.title, L, y, { size: 13, bold: true });
  p.text(inv.thanks.note, R, y, { size: 9, color: C.muted, align: "right" });

  // Footer
  p.rect(0, 760, W, 4.5, C.red);
  p.rect(0, 764.5, W, H - 764.5, C.ink);
  const contacts = [
    ["PHONE", site.phoneDisplay],
    ["EMAIL", site.email],
    ["WEBSITE", site.url.replace(/^https?:\/\//, "")],
  ];
  contacts.forEach(([label, value], i) => {
    const x = L + i * 170;
    p.circle(x + 4.5, 797, 3.3, C.red);
    p.text(label, x + 15, 800, { size: 7.5, bold: true, color: C.muted });
    p.text(value, x + 15, 817, { size: 11, bold: true, color: C.white });
  });

  return doc.save();
}
