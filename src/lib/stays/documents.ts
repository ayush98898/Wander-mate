/*
 * GST tax invoices, credit notes and commission invoices.
 *
 * Which documents a booking gets depends on the property's invoice_flow
 * (agreed per hotel with WanderMate's CA):
 *   wandermate : merchant model. WanderMate invoices the guest for rooms and experiences.
 *   eco_9_5    : commission model, WanderMate pays GST on the rooms as e-commerce operator
 *                under section 9(5). WanderMate invoices the guest for everything.
 *   hotel      : commission model, the hotel invoices the guest for the rooms itself.
 *                WanderMate invoices the guest for experiences only, and invoices the
 *                hotel for its commission.
 *
 * Numbers run per series and financial year without gaps (INV/26-27/00001),
 * within the 16-character GST limit.
 */

import { wandermateSupplier } from "./config";
import { type Tx, one, q } from "./db";
import { financialYear, type Paise, splitTax, taxOn } from "./money";

type ItemRow = {
  kind: "room" | "experience" | "component";
  description: string;
  hsn_sac: string;
  quantity: number;
  lines: { date: string; unit: number; taxable: number; gst_bps: number; tax: number }[];
};

type DocLine = {
  description: string;
  hsn_sac: string;
  quantity: number;
  taxable: Paise;
  gst_bps: number;
  cgst: Paise;
  sgst: Paise;
  igst: Paise;
};

const SERIES = { invoice: "INV", credit_note: "CN", commission_invoice: "CI" } as const;

async function nextNumber(t: Tx, kind: keyof typeof SERIES, now = new Date()) {
  const fy = financialYear(now);
  const row = await one<{ n: number }>(
    `INSERT INTO document_series (series, fy, next_number) VALUES ($1, $2, 2)
     ON CONFLICT (series, fy) DO UPDATE SET next_number = document_series.next_number + 1
     RETURNING next_number - 1 AS n`,
    [SERIES[kind], fy],
    t,
  );
  return `${SERIES[kind]}/${fy}/${String(row!.n).padStart(5, "0")}`;
}

/** Group an item's nights by GST rate: one invoice line per item per rate. */
function itemLines(item: ItemRow, intra: boolean): DocLine[] {
  const byRate = new Map<number, { taxable: number; tax: number; units: number }>();
  for (const l of item.lines) {
    const r = byRate.get(l.gst_bps) ?? { taxable: 0, tax: 0, units: 0 };
    r.taxable += l.taxable;
    r.tax += l.tax;
    r.units += 1;
    byRate.set(l.gst_bps, r);
  }
  return [...byRate.entries()].map(([bps, r]) => ({
    description: byRate.size > 1 ? `${item.description} (nights at ${bps / 100}% GST)` : item.description,
    hsn_sac: item.hsn_sac,
    quantity: item.kind === "room" ? r.units : item.quantity,
    taxable: r.taxable,
    gst_bps: bps,
    ...splitTax(r.tax, intra),
  }));
}

const sumDoc = (lines: DocLine[]) => {
  const taxable = lines.reduce((a, l) => a + l.taxable, 0);
  const cgst = lines.reduce((a, l) => a + l.cgst, 0);
  const sgst = lines.reduce((a, l) => a + l.sgst, 0);
  const igst = lines.reduce((a, l) => a + l.igst, 0);
  return { taxable, cgst, sgst, igst, total: taxable + cgst + sgst + igst };
};

async function insertDoc(
  t: Tx,
  kind: keyof typeof SERIES,
  bookingId: string,
  supplier: object,
  recipient: object,
  pos: string,
  lines: DocLine[],
  refersTo: string | null,
  reason: string | null,
  extraId: string | null = null,
) {
  const number = await nextNumber(t, kind);
  const s = sumDoc(lines);
  const row = await one<{ id: string }>(
    `INSERT INTO tax_documents (kind, number, booking_id, refers_to, supplier, recipient, place_of_supply, lines, taxable, cgst, sgst, igst, total, reason, extra_id)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING id`,
    [kind, number, bookingId, refersTo, JSON.stringify(supplier), JSON.stringify(recipient), pos, JSON.stringify(lines), s.taxable, s.cgst, s.sgst, s.igst, s.total, reason, extraId],
    t,
  );
  return { id: row!.id, number, ...s };
}

/** Who invoices whom for a booking: supplier, recipient and place of supply. */
async function parties(t: Tx, bookingId: string) {
  const b = await one<{
    guest_name: string;
    guest_email: string;
    customer_gstin: string | null;
    customer_business: string | null;
    city_state_code: string;
    p_state_code: string;
    invoice_flow: "wandermate" | "hotel" | "eco_9_5";
    commission_bps: number | null;
    p_legal_name: string | null;
    p_name: string;
    p_gstin: string | null;
    p_address: string;
  }>(
    `SELECT g.name guest_name, g.email guest_email, b.customer_gstin, b.customer_business, c.state_code city_state_code,
            p.state_code p_state_code, p.invoice_flow, p.commission_bps, p.legal_name p_legal_name, p.name p_name, p.gstin p_gstin, p.address p_address
       FROM bookings b JOIN guests g ON g.id = b.guest_id JOIN properties p ON p.id = b.property_id JOIN cities c ON c.id = b.city_id
      WHERE b.id = $1`,
    [bookingId],
    t,
  );
  if (!b) throw new Error("booking not found");
  const wm = wandermateSupplier();
  const guest = b.customer_gstin
    ? { name: b.customer_business ?? b.guest_name, gstin: b.customer_gstin, email: b.guest_email }
    : { name: b.guest_name, email: b.guest_email };
  // Place of supply for accommodation and for services at the destination: where the property is.
  const pos = b.p_state_code;
  return { b, wm, guest, pos, intra: wm.state_code === pos };
}

/** Issue the booking's tax invoice(s) once. Safe to call again: existing documents are kept. */
export async function issueInvoices(t: Tx, bookingId: string) {
  const existing = await one(`SELECT id FROM tax_documents WHERE booking_id = $1 AND kind IN ('invoice','commission_invoice') AND extra_id IS NULL`, [bookingId], t);
  if (existing) return;
  const { b, wm, guest, pos, intra } = await parties(t, bookingId);
  const items = await q<ItemRow>(
    `SELECT kind, description, hsn_sac, quantity, lines FROM booking_items WHERE booking_id = $1 AND extra_id IS NULL ORDER BY kind DESC, start_date`,
    [bookingId],
    t,
  );

  const rooms = items.filter((i) => i.kind === "room");
  // Experiences and tier components are WanderMate's own services, invoiced by WanderMate whatever the room flow.
  const services = items.filter((i) => i.kind !== "room");
  const wmItems = b.invoice_flow === "hotel" ? services : items;

  if (wmItems.length) {
    const supplier = b.invoice_flow === "eco_9_5" ? { ...wm, note: "Tax on accommodation paid by the electronic commerce operator under section 9(5) of the CGST Act" } : wm;
    await insertDoc(t, "invoice", bookingId, supplier, guest, pos, wmItems.flatMap((i) => itemLines(i, intra)), null, null);
  }

  if (b.invoice_flow === "hotel" && rooms.length) {
    // Commission to WanderMate on the room value, billed to the hotel. GST rate and SAC to be confirmed by the CA.
    const roomValue = rooms.flatMap((i) => i.lines).reduce((a, l) => a + l.taxable, 0);
    const commission = Math.round((roomValue * (b.commission_bps ?? 0)) / 10_000);
    const hotelIntra = wm.state_code === b.p_state_code;
    const bps = Number(process.env.STAYS_COMMISSION_GST_BPS ?? 1800);
    await insertDoc(
      t,
      "commission_invoice",
      bookingId,
      wm,
      { name: b.p_legal_name ?? b.p_name, gstin: b.p_gstin, address: b.p_address },
      b.p_state_code,
      [
        {
          description: `Commission on booking (${(b.commission_bps ?? 0) / 100}% of room value)`,
          hsn_sac: process.env.STAYS_COMMISSION_SAC ?? "998552",
          quantity: 1,
          taxable: commission,
          gst_bps: bps,
          ...splitTax(taxOn(commission, bps), hotelIntra),
        },
      ],
      null,
      null,
    );
  }
}

/**
 * A separate invoice for something added after booking (add-ons or a tier
 * upgrade). Only WanderMate's own services: rooms are never added this way.
 * Safe to call again.
 */
export async function issueExtraInvoice(t: Tx, bookingId: string, extraId: string) {
  if (await one(`SELECT 1 FROM tax_documents WHERE extra_id = $1 AND kind = 'invoice'`, [extraId], t)) return;
  const { wm, guest, pos, intra } = await parties(t, bookingId);
  const items = await q<ItemRow>(
    `SELECT kind, description, hsn_sac, quantity, lines FROM booking_items WHERE booking_id = $1 AND extra_id = $2 ORDER BY start_date`,
    [bookingId, extraId],
    t,
  );
  if (!items.length) return;
  return insertDoc(t, "invoice", bookingId, wm, guest, pos, items.flatMap((i) => itemLines(i, intra)), null, null, extraId);
}

/**
 * Credit `creditValue` (tax-inclusive) against the booking's guest invoices:
 * each invoice carries its share of the booking, spread over its lines in
 * proportion, with any rounding on the last line.
 */
export async function issueCreditNote(t: Tx, bookingId: string, creditValue: Paise, reason: string) {
  if (creditValue <= 0) return null;
  const invoices = await q<{ id: string; lines: DocLine[]; total: number; supplier: object; recipient: object; place_of_supply: string }>(
    `SELECT id, lines, total, supplier, recipient, place_of_supply FROM tax_documents WHERE booking_id = $1 AND kind = 'invoice' ORDER BY issued_at, number`,
    [bookingId],
    t,
  );
  const booking = await one<{ grand_total: number }>(`SELECT grand_total FROM bookings WHERE id = $1`, [bookingId], t);
  let first = null;
  for (const inv of invoices) {
    const doc = await creditInvoice(t, bookingId, inv, booking?.grand_total ?? inv.total, creditValue, reason);
    first ??= doc;
  }
  return first;
}

async function creditInvoice(
  t: Tx,
  bookingId: string,
  inv: { id: string; lines: DocLine[]; total: number; supplier: object; recipient: object; place_of_supply: string },
  grandTotal: number,
  creditValue: Paise,
  reason: string,
) {
  const already = await one<{ credited: number }>(
    `SELECT coalesce(sum(total), 0)::bigint credited FROM tax_documents WHERE refers_to = $1 AND kind = 'credit_note'`,
    [inv.id],
    t,
  );
  // Each invoice carries its share of the credit. In the "hotel" flow the guest
  // invoices cover services only; the hotel credits the rooms on its own invoice.
  const share = inv.total < grandTotal ? Math.round((creditValue * inv.total) / grandTotal) : creditValue;
  const value = Math.min(share, inv.total - (already?.credited ?? 0));
  if (value <= 0) return null;
  const f = value / inv.total;
  const lines: DocLine[] = inv.lines.map((l) => ({
    ...l,
    taxable: Math.round(l.taxable * f),
    cgst: Math.round(l.cgst * f),
    sgst: Math.round(l.sgst * f),
    igst: Math.round(l.igst * f),
  }));
  // Fix rounding so the credit note totals exactly `value`.
  const diff = value - sumDoc(lines).total;
  if (lines.length) lines[lines.length - 1].taxable += diff;
  return insertDoc(t, "credit_note", bookingId, inv.supplier, inv.recipient, inv.place_of_supply, lines, inv.id, reason);
}
