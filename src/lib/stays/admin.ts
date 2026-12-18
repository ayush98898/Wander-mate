/*
 * Admin reads and writes. Every write records who did it in audit_log.
 * Page and action code lives in src/app/admin; this file holds the logic so
 * it can be tested without a browser.
 */

import { randomUUID } from "node:crypto";

import { type Actor, audit } from "./audit";
import { queueRefund } from "./booking";
import { one, pool, q, tx } from "./db";
import { issueCreditNote } from "./documents";
import { addDays, isYmd, nightsBetween, todayIST } from "./money";

export class AdminError extends Error {}

const ACTIVE = ["pending_payment", "on_request", "confirmed", "checked_in"];

// ---------------------------------------------------------------- dashboard

export async function dashboard(now = new Date()) {
  const today = todayIST(now);
  const monthStart = `${today.slice(0, 7)}-01`;
  const [arrivals, pending, month, balances, attention] = await Promise.all([
    q<{ id: string; code: string; guest: string; property: string; nights: number; status: string }>(
      `SELECT b.id, b.code, g.name guest, p.name property, (b.check_out - b.check_in) nights, b.status
         FROM bookings b JOIN guests g ON g.id = b.guest_id JOIN properties p ON p.id = b.property_id
        WHERE b.check_in = $1 AND b.status IN ('confirmed','checked_in') ORDER BY p.name`,
      [today],
    ),
    q<{ id: string; code: string; guest: string; property: string; respond_by: string; check_in: string; urgent: boolean }>(
      `SELECT b.id, b.code, g.name guest, p.name property, b.respond_by, b.check_in, b.respond_by < now() + interval '30 minutes' urgent
         FROM bookings b JOIN guests g ON g.id = b.guest_id JOIN properties p ON p.id = b.property_id
        WHERE b.status = 'on_request' ORDER BY b.respond_by`,
    ),
    one<{ bookings: number; value: number; collected: number; margin: number; cancellations: number }>(
      `WITH m AS (SELECT * FROM bookings WHERE (created_at AT TIME ZONE 'Asia/Kolkata')::date >= $1::date)
       SELECT
         count(*) FILTER (WHERE status IN ('confirmed','checked_in','completed'))::int bookings,
         coalesce(sum(grand_total) FILTER (WHERE status IN ('confirmed','checked_in','completed')), 0)::bigint value,
         coalesce(sum(amount_paid - amount_refunded), 0)::bigint collected,
         coalesce((SELECT sum(i.taxable - i.net_cost) FROM booking_items i JOIN m ON m.id = i.booking_id
                    WHERE m.status IN ('confirmed','checked_in','completed')), 0)::bigint margin,
         count(*) FILTER (WHERE status LIKE 'cancelled%' OR status = 'declined')::int cancellations
       FROM m`,
      [monthStart],
    ),
    q<{ id: string; code: string; guest: string; due: number; balance_due_date: string; payment_option: string }>(
      `SELECT b.id, b.code, g.name guest, (b.grand_total - b.amount_paid) due, b.balance_due_date, b.payment_option
         FROM bookings b JOIN guests g ON g.id = b.guest_id
        WHERE b.status IN ('confirmed','checked_in') AND b.amount_paid < b.grand_total AND b.balance_due_date <= $1::date + 14
        ORDER BY b.balance_due_date`,
      [today],
    ),
    one<{ failed_refunds: number; failed_messages: number; webhook_errors: number; open_grievances: number; overdue_grievances: number }>(
      `SELECT
         (SELECT count(*) FROM refunds WHERE status = 'failed')::int failed_refunds,
         (SELECT count(*) FROM notifications WHERE status = 'failed')::int failed_messages,
         (SELECT count(*) FROM webhook_events WHERE processed_at IS NULL AND (error IS NOT NULL OR NOT signature_valid) AND received_at > now() - interval '7 days')::int webhook_errors,
         (SELECT count(*) FROM grievances WHERE status IN ('received','acknowledged'))::int open_grievances,
         (SELECT count(*) FROM grievances WHERE (status = 'received' AND received_at < now() - interval '48 hours')
                                             OR (status = 'acknowledged' AND received_at < now() - interval '30 days'))::int overdue_grievances`,
    ),
  ]);
  return { today, arrivals, pending, month: month!, balances, attention: attention! };
}

// ---------------------------------------------------------------- bookings

export const BOOKING_STATUSES = [
  "pending_payment",
  "on_request",
  "confirmed",
  "checked_in",
  "completed",
  "declined",
  "expired",
  "cancelled_by_guest",
  "cancelled_by_wandermate",
  "cancelled_by_hotel",
  "no_show",
] as const;

export async function listBookings(f: { status?: string; q?: string; from?: string; to?: string }) {
  const where: string[] = [];
  const args: unknown[] = [];
  if (f.status && (BOOKING_STATUSES as readonly string[]).includes(f.status)) {
    args.push(f.status);
    where.push(`b.status = $${args.length}`);
  }
  if (f.q) {
    args.push(`%${f.q.trim().toLowerCase()}%`);
    where.push(`(lower(b.code) LIKE $${args.length} OR lower(g.name) LIKE $${args.length} OR lower(g.email) LIKE $${args.length})`);
  }
  if (isYmd(f.from)) {
    args.push(f.from);
    where.push(`b.check_in >= $${args.length}`);
  }
  if (isYmd(f.to)) {
    args.push(f.to);
    where.push(`b.check_in <= $${args.length}`);
  }
  return q<{
    id: string;
    code: string;
    status: string;
    mode: string;
    check_in: string;
    check_out: string;
    guest: string;
    property: string;
    grand_total: number;
    amount_paid: number;
    amount_refunded: number;
    created_at: string;
  }>(
    `SELECT b.id, b.code, b.status, b.mode, b.check_in, b.check_out, g.name guest, p.name property,
            b.grand_total, b.amount_paid, b.amount_refunded, b.created_at
       FROM bookings b JOIN guests g ON g.id = b.guest_id JOIN properties p ON p.id = b.property_id
      ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
      ORDER BY b.created_at DESC LIMIT 200`,
    args,
  );
}

export async function bookingAdmin(id: string) {
  const b = await one<Record<string, unknown> & { id: string; status: string; amount_paid: number; amount_refunded: number; grand_total: number; internal_notes: string | null }>(
    `SELECT b.*, g.name guest_name, g.email guest_email, g.mobile guest_mobile, g.nationality, g.erased_at,
            p.name property_name, p.contract_model, p.invoice_flow, p.hotel_email, c.name city_name, pk.name package_name
       FROM bookings b JOIN guests g ON g.id = b.guest_id JOIN properties p ON p.id = b.property_id
       JOIN cities c ON c.id = b.city_id LEFT JOIN packages pk ON pk.id = b.package_id
      WHERE b.id = $1`,
    [id],
  );
  if (!b) return null;
  const [items, payments, refunds, documents, notifications, history] = await Promise.all([
    q(`SELECT kind, description, start_date, end_date, quantity, mode, taxable, tax, total, net_cost FROM booking_items WHERE booking_id = $1 ORDER BY kind DESC, start_date`, [id]),
    q(`SELECT purpose, gateway, gateway_order_id, gateway_payment_id, amount, method, status, created_at, captured_at FROM payments WHERE booking_id = $1 ORDER BY created_at`, [id]),
    q(`SELECT id, amount, reason, status, error, gateway_refund_id, created_at, processed_at FROM refunds WHERE booking_id = $1 ORDER BY created_at`, [id]),
    q(`SELECT id, kind, number, total, issued_at FROM tax_documents WHERE booking_id = $1 ORDER BY issued_at`, [id]),
    q(`SELECT id, audience, channel, template, recipient, status, last_error, created_at, sent_at FROM notifications WHERE booking_id = $1 ORDER BY created_at DESC`, [id]),
    q<{ actor_type: string; actor_id: string | null; actor_name: string | null; action: string; after: unknown; created_at: string }>(
      `SELECT a.actor_type, a.actor_id, u.name actor_name, a.action, a.after, a.created_at
         FROM audit_log a LEFT JOIN admin_users u ON a.actor_type = 'admin' AND u.id::text = a.actor_id
        WHERE a.entity = 'booking' AND a.entity_id = $1 ORDER BY a.created_at DESC`,
      [id],
    ),
  ]);
  return { b, items, payments, refunds, documents, notifications, history };
}

export async function addNote(bookingId: string, note: string, who: string, actor: Actor) {
  const text = note.trim().slice(0, 2000);
  if (!text) throw new AdminError("Write a note first.");
  const stamp = new Date().toISOString().slice(0, 16).replace("T", " ");
  await tx(async (t) => {
    const r = await one(
      `UPDATE bookings SET internal_notes = concat_ws(E'\n', internal_notes, $2::text), updated_at = now() WHERE id = $1 RETURNING id`,
      [bookingId, `[${stamp} UTC, ${who}] ${text}`],
      t,
    );
    if (!r) throw new AdminError("Booking not found.");
    await audit(t, actor, "note_added", "booking", bookingId, undefined, { note: text });
  });
}

const TRANSITIONS: Record<string, { from: string[]; when: "on_or_after_check_in" | "any" }> = {
  checked_in: { from: ["confirmed"], when: "on_or_after_check_in" },
  no_show: { from: ["confirmed"], when: "on_or_after_check_in" },
  completed: { from: ["checked_in"], when: "any" },
};

/** Front-desk status changes. No money moves: a no-show keeps what the policy keeps. */
export async function setStayStatus(bookingId: string, status: keyof typeof TRANSITIONS, actor: Actor, now = new Date()) {
  const rule = TRANSITIONS[status];
  if (!rule) throw new AdminError("Unknown status.");
  await tx(async (t) => {
    const b = await one<{ status: string; check_in: string }>(`SELECT status, check_in FROM bookings WHERE id = $1 FOR UPDATE`, [bookingId], t);
    if (!b) throw new AdminError("Booking not found.");
    if (!rule.from.includes(b.status)) throw new AdminError(`A ${b.status.replace(/_/g, " ")} booking can't be marked ${status.replace(/_/g, " ")}.`);
    if (rule.when === "on_or_after_check_in" && todayIST(now) < b.check_in) throw new AdminError("That can only be set on or after the check-in date.");
    await q(`UPDATE bookings SET status = $2, updated_at = now() WHERE id = $1`, [bookingId, status], t);
    await audit(t, actor, `status_${status}`, "booking", bookingId, { status: b.status }, { status });
  });
}

/** Queue the guest's latest message of a kind again (e.g. a lost confirmation email). */
export async function resendGuestMessage(bookingId: string, template: string, actor: Actor) {
  const rows = await q(
    `INSERT INTO notifications (booking_id, audience, channel, template, recipient, data)
     SELECT DISTINCT ON (channel) booking_id, audience, channel, template, recipient, data
       FROM notifications WHERE booking_id = $1 AND audience = 'guest' AND template = $2
      ORDER BY channel, created_at DESC
     RETURNING id`,
    [bookingId, template],
  );
  if (!rows.length) throw new AdminError("No earlier message of that kind to resend.");
  await audit(pool(), actor, "message_resent", "booking", bookingId, undefined, { template, count: rows.length });
  return rows.length;
}

/** Put failed refunds back in the queue for the next refund run. */
export async function retryRefunds(bookingId: string, actor: Actor) {
  const rows = await q(`UPDATE refunds SET status = 'pending', error = NULL WHERE booking_id = $1 AND status = 'failed' AND gateway_refund_id IS NULL RETURNING id`, [bookingId]);
  if (rows.length) await audit(pool(), actor, "refund_retried", "booking", bookingId, undefined, { count: rows.length });
  return rows.length;
}

/**
 * A goodwill or adjustment refund by Finance, on top of anything the policy gave.
 * Issues a credit note against the invoice when one exists.
 */
export async function manualRefund(bookingId: string, amount: number, reason: string, actor: Actor) {
  if (!Number.isInteger(amount) || amount <= 0) throw new AdminError("Enter an amount above zero.");
  if (reason.trim().length < 5) throw new AdminError("Give a reason the guest and auditor will understand.");
  await tx(async (t) => {
    const b = await one<{ amount_paid: number; amount_refunded: number; status: string }>(`SELECT amount_paid, amount_refunded, status FROM bookings WHERE id = $1 FOR UPDATE`, [bookingId], t);
    if (!b) throw new AdminError("Booking not found.");
    const left = b.amount_paid - b.amount_refunded;
    if (amount > left) throw new AdminError("That is more than the guest has paid and not yet had back.");
    await queueRefund(t, bookingId, amount, reason.trim(), `manual:${bookingId}:${randomUUID()}`);
    const invoiced = await one(`SELECT 1 FROM tax_documents WHERE booking_id = $1 AND kind = 'invoice'`, [bookingId], t);
    if (invoiced) await issueCreditNote(t, bookingId, amount, `Refund: ${reason.trim()}`);
    await audit(t, actor, "manual_refund", "booking", bookingId, { refundable: left }, { amount, reason: reason.trim() });
  });
}

// ---------------------------------------------------------------- inventory and rates

export async function roomTypesForAdmin() {
  return q<{ id: string; name: string; property: string; property_id: string; sample: boolean }>(
    `SELECT r.id, r.name, p.name property, p.id property_id, p.sample_data sample
       FROM room_types r JOIN properties p ON p.id = r.property_id WHERE r.active ORDER BY p.name, r.sort, r.name`,
  );
}

export async function inventoryGrid(roomTypeId: string, from: string, days: number) {
  const to = addDays(from, days);
  const [inv, plans, rates, holds] = await Promise.all([
    q<{ stay_date: string; allotment: number; sold: number; stop_sell: boolean; mode: string; min_stay: number; closed_to_arrival: boolean; closed_to_departure: boolean }>(
      `SELECT stay_date, allotment, sold, stop_sell, mode, min_stay, closed_to_arrival, closed_to_departure
         FROM daily_inventory WHERE room_type_id = $1 AND stay_date >= $2 AND stay_date < $3 ORDER BY stay_date`,
      [roomTypeId, from, to],
    ),
    q<{ id: string; name: string; markup_type: string; markup_value: number }>(`SELECT id, name, markup_type, markup_value FROM rate_plans WHERE room_type_id = $1 AND active ORDER BY sort, name`, [roomTypeId]),
    q<{ rate_plan_id: string; stay_date: string; selling_price: number; net_rate: number; manual: boolean }>(
      `SELECT d.rate_plan_id, d.stay_date, d.selling_price, d.net_rate, d.manual FROM daily_rates d JOIN rate_plans rp ON rp.id = d.rate_plan_id
        WHERE rp.room_type_id = $1 AND d.stay_date >= $2 AND d.stay_date < $3`,
      [roomTypeId, from, to],
    ),
    q<{ stay_date: string; held: number }>(
      `SELECT stay_date, sum(quantity)::int held FROM inventory_holds WHERE room_type_id = $1 AND status = 'active' AND expires_at > now()
          AND stay_date >= $2 AND stay_date < $3 GROUP BY stay_date`,
      [roomTypeId, from, to],
    ),
  ]);
  const dates = Array.from({ length: days }, (_, i) => addDays(from, i));
  const byDate = new Map(inv.map((r) => [r.stay_date, r]));
  const heldBy = new Map(holds.map((h) => [h.stay_date, h.held]));
  const rateBy = new Map(rates.map((r) => [`${r.rate_plan_id}|${r.stay_date}`, r]));
  return {
    plans,
    rows: dates.map((d) => ({
      date: d,
      inv: byDate.get(d) ?? null,
      held: heldBy.get(d) ?? 0,
      rates: plans.map((p) => rateBy.get(`${p.id}|${d}`) ?? null),
    })),
  };
}

export type DateFilter = { from: string; to: string; weekdays: number[] };

/** Dates from `from` to `to` (both included) on the chosen weekdays (0 = Sunday). */
export function datesIn(f: DateFilter) {
  if (!isYmd(f.from) || !isYmd(f.to)) throw new AdminError("Choose a start and end date.");
  const n = nightsBetween(f.from, f.to);
  if (n < 0) throw new AdminError("The end date is before the start date.");
  if (n > 400) throw new AdminError("Edit at most 400 days at a time.");
  const days = new Set(f.weekdays.length ? f.weekdays : [0, 1, 2, 3, 4, 5, 6]);
  const out: string[] = [];
  for (let i = 0; i <= n; i++) {
    const d = addDays(f.from, i);
    if (days.has(new Date(`${d}T00:00:00Z`).getUTCDay())) out.push(d);
  }
  if (!out.length) throw new AdminError("No dates match those weekdays.");
  return out;
}

export type InventoryChange = {
  allotment?: number;
  stopSell?: boolean;
  mode?: "auto" | "on_request" | "closed";
  minStay?: number;
  closedToArrival?: boolean;
  closedToDeparture?: boolean;
};

/**
 * Set allotment and restrictions over a date range. Allotment never drops below
 * rooms already sold; those dates are reported back instead of oversold.
 */
export async function bulkInventory(roomTypeId: string, f: DateFilter, c: InventoryChange, actor: Actor) {
  const dates = datesIn(f);
  if (c.allotment !== undefined && (!Number.isInteger(c.allotment) || c.allotment < 0 || c.allotment > 500)) throw new AdminError("Allotment must be 0 to 500.");
  if (c.minStay !== undefined && (!Number.isInteger(c.minStay) || c.minStay < 1 || c.minStay > 30)) throw new AdminError("Minimum stay must be 1 to 30 nights.");
  if (Object.values(c).every((v) => v === undefined)) throw new AdminError("Nothing to change.");
  return tx(async (t) => {
    const rt = await one(`SELECT id FROM room_types WHERE id = $1`, [roomTypeId], t);
    if (!rt) throw new AdminError("Room type not found.");
    const r = await q<{ stay_date: string; clamped: boolean }>(
      `INSERT INTO daily_inventory AS d (room_type_id, stay_date, allotment, stop_sell, mode, min_stay, closed_to_arrival, closed_to_departure)
       SELECT $1, x, coalesce($3, 0), coalesce($4, false), coalesce($5, 'auto'), coalesce($6, 1), coalesce($7, false), coalesce($8, false)
         FROM unnest($2::date[]) x
       ON CONFLICT (room_type_id, stay_date) DO UPDATE SET
         allotment = CASE WHEN $3::int IS NULL THEN d.allotment ELSE greatest($3::int, d.sold) END,
         stop_sell = coalesce($4, d.stop_sell),
         mode = coalesce($5, d.mode),
         min_stay = coalesce($6, d.min_stay),
         closed_to_arrival = coalesce($7, d.closed_to_arrival),
         closed_to_departure = coalesce($8, d.closed_to_departure),
         updated_at = now()
       RETURNING stay_date, ($3::int IS NOT NULL AND allotment > $3::int) clamped`,
      [roomTypeId, dates, c.allotment ?? null, c.stopSell ?? null, c.mode ?? null, c.minStay ?? null, c.closedToArrival ?? null, c.closedToDeparture ?? null],
      t,
    );
    const clamped = r.filter((x) => x.clamped).map((x) => x.stay_date);
    await audit(t, actor, "inventory_bulk_update", "room_type", roomTypeId, undefined, { ...f, dates: dates.length, change: c, clamped });
    return { updated: r.length, clamped };
  });
}

export type RateChange = { sellingPrice?: number; netRate?: number; extraAdult?: number; extraChild?: number };

/**
 * Set rates over a date range (paise). A selling price typed in is kept as a
 * manual price; a net rate alone recomputes the selling price from the plan's
 * markup. Every price change lands in price_history for the honest "was" price.
 */
export async function bulkRates(ratePlanId: string, f: DateFilter, c: RateChange, actor: Actor) {
  const dates = datesIn(f);
  for (const [k, v] of Object.entries(c)) {
    if (v !== undefined && (!Number.isInteger(v) || v < 0 || v > 100_000_00 * 10)) throw new AdminError(`Check the ${k.replace(/([A-Z])/g, " $1").toLowerCase()}.`);
  }
  if (c.sellingPrice === 0) throw new AdminError("A selling price must be above zero.");
  if (Object.values(c).every((v) => v === undefined)) throw new AdminError("Nothing to change.");
  return tx(async (t) => {
    const plan = await one<{ markup_type: string; markup_value: number }>(`SELECT markup_type, markup_value FROM rate_plans WHERE id = $1`, [ratePlanId], t);
    if (!plan) throw new AdminError("Rate plan not found.");
    const fromNet = (net: number) => (plan.markup_type === "percent" ? Math.round(net * (1 + plan.markup_value / 10_000)) : net + plan.markup_value);
    const existing = await q<{ stay_date: string; net_rate: number; selling_price: number; manual: boolean; extra_adult: number; extra_child: number }>(
      `SELECT stay_date, net_rate, selling_price, manual, extra_adult, extra_child FROM daily_rates WHERE rate_plan_id = $1 AND stay_date = ANY($2::date[]) FOR UPDATE`,
      [ratePlanId, dates],
      t,
    );
    const have = new Map(existing.map((e) => [e.stay_date, e]));
    let written = 0;
    const missing: string[] = [];
    for (const d of dates) {
      const e = have.get(d);
      const net = c.netRate ?? e?.net_rate;
      if (net === undefined) {
        missing.push(d);
        continue;
      }
      const manual = c.sellingPrice !== undefined ? true : c.netRate !== undefined ? false : (e?.manual ?? false);
      const selling = c.sellingPrice ?? (manual && e ? e.selling_price : fromNet(net));
      if (selling <= 0) throw new AdminError("A selling price must be above zero.");
      await q(
        `INSERT INTO daily_rates (rate_plan_id, stay_date, net_rate, selling_price, manual, extra_adult, extra_child)
         VALUES ($1,$2,$3,$4,$5,$6,$7)
         ON CONFLICT (rate_plan_id, stay_date) DO UPDATE SET net_rate = $3, selling_price = $4, manual = $5, extra_adult = $6, extra_child = $7, updated_at = now()`,
        [ratePlanId, d, net, selling, manual, c.extraAdult ?? e?.extra_adult ?? 0, c.extraChild ?? e?.extra_child ?? 0],
        t,
      );
      written++;
    }
    await audit(t, actor, "rates_bulk_update", "rate_plan", ratePlanId, undefined, { ...f, dates: written, change: c, missing: missing.length });
    return { updated: written, missing };
  });
}

// ---------------------------------------------------------------- guests (DPDP)

export async function findGuests(term: string) {
  const t = `%${term.trim().toLowerCase()}%`;
  return q<{ id: string; name: string; email: string; mobile: string; bookings: number; erased_at: string | null; marketing_opt_in: boolean }>(
    `SELECT g.id, g.name, g.email, g.mobile, g.erased_at, g.marketing_opt_in, (SELECT count(*) FROM bookings b WHERE b.guest_id = g.id)::int bookings
       FROM guests g WHERE lower(g.email) LIKE $1 OR lower(g.name) LIKE $1 OR g.mobile LIKE $1
      ORDER BY g.created_at DESC LIMIT 50`,
    [t],
  );
}

/** Everything held about a guest, for an access request. Internal costs are left out. */
export async function exportGuest(guestId: string, actor: Actor) {
  const guest = await one(`SELECT id, name, email, mobile, nationality, marketing_opt_in, created_at, erased_at FROM guests WHERE id = $1`, [guestId]);
  if (!guest) throw new AdminError("Guest not found.");
  const [bookings, consents, messages, grievances] = await Promise.all([
    q(
      `SELECT b.code, b.status, b.check_in, b.check_out, b.adults, b.children, b.arrival_time, b.special_requests, b.customer_gstin, b.customer_business,
              b.grand_total, b.amount_paid, b.amount_refunded, b.created_at, p.name property
         FROM bookings b JOIN properties p ON p.id = b.property_id WHERE b.guest_id = $1 ORDER BY b.created_at`,
      [guestId],
    ),
    q(`SELECT purpose, granted, text_version, method, created_at FROM consent_records WHERE guest_id = $1 ORDER BY created_at`, [guestId]),
    q(
      `SELECT n.channel, n.template, n.status, n.created_at FROM notifications n JOIN bookings b ON b.id = n.booking_id
        WHERE b.guest_id = $1 AND n.audience = 'guest' ORDER BY n.created_at`,
      [guestId],
    ),
    q(`SELECT ticket, description, status, received_at, outcome FROM grievances WHERE lower(email) = lower($1)`, [(guest as { email: string }).email]),
  ]);
  await audit(pool(), actor, "guest_exported", "guest", guestId);
  return { exported_at: new Date().toISOString(), guest, bookings, consents, messages, grievances };
}

/**
 * Erase a guest's personal data on request. Refused while a stay is still
 * open. Tax invoices keep the name on them: GST law requires them to be kept.
 */
export async function eraseGuest(guestId: string, actor: Actor) {
  await tx(async (t) => {
    const g = await one<{ erased_at: string | null; email: string }>(`SELECT erased_at, email FROM guests WHERE id = $1 FOR UPDATE`, [guestId], t);
    if (!g) throw new AdminError("Guest not found.");
    if (g.erased_at) throw new AdminError("Already erased.");
    const open = await one(`SELECT 1 FROM bookings WHERE guest_id = $1 AND status = ANY($2::text[])`, [guestId, ACTIVE], t);
    if (open) throw new AdminError("This guest has an open booking. Erase after the stay ends or is cancelled.");
    await q(
      `UPDATE guests SET name = 'Erased guest', email = concat('erased-', id, '@invalid'), mobile = '', nationality = '', marketing_opt_in = false, erased_at = now() WHERE id = $1`,
      [guestId],
      t,
    );
    await q(`UPDATE bookings SET special_requests = NULL, arrival_time = NULL, customer_business = NULL, source = '{}' WHERE guest_id = $1`, [guestId], t);
    await q(
      `UPDATE notifications SET recipient = 'erased', data = '{}' WHERE audience = 'guest' AND booking_id IN (SELECT id FROM bookings WHERE guest_id = $1)`,
      [guestId],
      t,
    );
    await q(`UPDATE consent_records SET ip = NULL, user_agent = NULL WHERE guest_id = $1`, [guestId], t);
    await audit(t, actor, "guest_erased", "guest", guestId);
  });
}

// ---------------------------------------------------------------- grievances

export async function listGrievances(status?: string) {
  return q<{ id: string; ticket: string; name: string; email: string; mobile: string | null; description: string; status: string; received_at: string; acknowledged_at: string | null; resolved_at: string | null; outcome: string | null; booking_code: string | null; booking_id: string | null; ack_overdue: boolean; resolve_overdue: boolean }>(
    `SELECT gr.*, b.code booking_code,
            (gr.status = 'received' AND gr.received_at < now() - interval '48 hours') ack_overdue,
            (gr.status IN ('received','acknowledged') AND gr.received_at < now() - interval '30 days') resolve_overdue
       FROM grievances gr LEFT JOIN bookings b ON b.id = gr.booking_id
      ${status ? "WHERE gr.status = $1" : "WHERE gr.status IN ('received','acknowledged') OR gr.received_at > now() - interval '90 days'"}
      ORDER BY gr.received_at DESC LIMIT 200`,
    status ? [status] : [],
  );
}

export async function updateGrievance(id: string, action: "acknowledge" | "resolve" | "close", outcome: string, actor: Actor) {
  await tx(async (t) => {
    const g = await one<{ status: string }>(`SELECT status FROM grievances WHERE id = $1 FOR UPDATE`, [id], t);
    if (!g) throw new AdminError("Complaint not found.");
    if (action === "acknowledge") {
      if (g.status !== "received") throw new AdminError("Already acknowledged.");
      await q(`UPDATE grievances SET status = 'acknowledged', acknowledged_at = now() WHERE id = $1`, [id], t);
    } else {
      if (!outcome.trim()) throw new AdminError("Write the outcome you told the guest.");
      if (!["received", "acknowledged", ...(action === "close" ? ["resolved"] : [])].includes(g.status)) throw new AdminError("Already closed.");
      await q(
        `UPDATE grievances SET status = $2, outcome = $3, acknowledged_at = coalesce(acknowledged_at, now()), resolved_at = coalesce(resolved_at, now()) WHERE id = $1`,
        [id, action === "resolve" ? "resolved" : "closed", outcome.trim().slice(0, 4000)],
        t,
      );
    }
    await audit(t, actor, `grievance_${action}`, "grievance", id, { status: g.status }, { outcome: outcome.trim() || undefined });
  });
}

// ---------------------------------------------------------------- catalogue status

export async function propertiesForAdmin() {
  return q<{ id: string; name: string; city: string; status: string; sample_data: boolean; sponsored: boolean; contract_model: string; commission_bps: number | null; invoice_flow: string; hotel_email: string | null; hotel_whatsapp: string | null; gstin: string | null }>(
    `SELECT p.id, p.name, c.name city, p.status, p.sample_data, p.sponsored, p.contract_model, p.commission_bps, p.invoice_flow, p.hotel_email, p.hotel_whatsapp, p.gstin
       FROM properties p JOIN cities c ON c.id = p.city_id ORDER BY c.name, p.sort, p.name`,
  );
}

export async function packagesForAdmin() {
  return q<{ id: string; name: string; city: string; status: string }>(`SELECT k.id, k.name, c.name city, k.status FROM packages k JOIN cities c ON c.id = k.city_id ORDER BY c.name, k.name`);
}

export async function setListingStatus(kind: "property" | "package", id: string, status: string, actor: Actor) {
  if (!["draft", "active", "paused"].includes(status)) throw new AdminError("Unknown status.");
  const table = kind === "property" ? "properties" : "packages";
  await tx(async (t) => {
    const before = await one<{ status: string }>(`SELECT status FROM ${table} WHERE id = $1 FOR UPDATE`, [id], t);
    if (!before) throw new AdminError("Not found.");
    await q(`UPDATE ${table} SET status = $2, updated_at = now() WHERE id = $1`, [id, status], t);
    await audit(t, actor, `${kind}_status`, kind, id, before, { status });
  });
}

export async function updatePropertyContacts(id: string, c: { hotelEmail: string; hotelWhatsapp: string; sponsored: boolean }, actor: Actor) {
  if (c.hotelEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.hotelEmail)) throw new AdminError("Check the hotel email.");
  await tx(async (t) => {
    const before = await one(`SELECT hotel_email, hotel_whatsapp, sponsored FROM properties WHERE id = $1 FOR UPDATE`, [id], t);
    if (!before) throw new AdminError("Not found.");
    await q(`UPDATE properties SET hotel_email = nullif($2,''), hotel_whatsapp = nullif($3,''), sponsored = $4, updated_at = now() WHERE id = $1`, [id, c.hotelEmail, c.hotelWhatsapp, c.sponsored], t);
    await audit(t, actor, "property_contacts", "property", id, before, c);
  });
}

// ---------------------------------------------------------------- finance exports

const csvCell = (v: unknown) => {
  if (v === null || v === undefined) return "";
  let s = typeof v === "object" ? JSON.stringify(v) : String(v);
  // Keep spreadsheets from running a cell as a formula.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function toCsv(rows: Record<string, unknown>[], columns: string[]) {
  return [columns.join(","), ...rows.map((r) => columns.map((c) => csvCell(r[c])).join(","))].join("\r\n") + "\r\n";
}

const rupees = (col: string) => `round(${col} / 100.0, 2) ${col.split(".").pop()}`;

export const EXPORTS = {
  bookings: {
    title: "Bookings",
    sql: `SELECT b.code, b.status, b.mode, c.name city, p.name property, p.contract_model, b.check_in, b.check_out, b.adults, b.children,
                 ${rupees("b.taxable_total")}, ${rupees("b.tax_total")}, ${rupees("b.grand_total")}, ${rupees("b.amount_paid")}, ${rupees("b.amount_refunded")},
                 round((SELECT sum(i.net_cost) FROM booking_items i WHERE i.booking_id = b.id) / 100.0, 2) net_cost,
                 b.created_at, b.confirmed_at, b.cancelled_at, b.cancel_reason, b.source->>'utm_source' utm_source, b.source->>'utm_campaign' utm_campaign
            FROM bookings b JOIN properties p ON p.id = b.property_id JOIN cities c ON c.id = b.city_id
           WHERE b.created_at >= $1::date AND b.created_at < $2::date + 1 AND b.status <> 'pending_payment' ORDER BY b.created_at`,
  },
  documents: {
    title: "GST documents",
    sql: `SELECT d.number, d.kind, d.issued_at, b.code booking, d.place_of_supply, d.recipient->>'name' recipient, d.recipient->>'gstin' recipient_gstin,
                 ${rupees("d.taxable")}, ${rupees("d.cgst")}, ${rupees("d.sgst")}, ${rupees("d.igst")}, ${rupees("d.total")}, r.number refers_to, d.reason
            FROM tax_documents d JOIN bookings b ON b.id = d.booking_id LEFT JOIN tax_documents r ON r.id = d.refers_to
           WHERE d.issued_at >= $1::date AND d.issued_at < $2::date + 1 ORDER BY d.issued_at, d.number`,
  },
  payments: {
    title: "Payments and refunds",
    sql: `SELECT 'payment' kind, b.code booking, p.purpose detail, p.gateway, p.gateway_order_id ref, p.gateway_payment_id gateway_id, p.method,
                 ${rupees("p.amount")}, p.status, coalesce(p.captured_at, p.created_at) at
            FROM payments p JOIN bookings b ON b.id = p.booking_id
           WHERE p.created_at >= $1::date AND p.created_at < $2::date + 1 AND p.status <> 'created'
          UNION ALL
          SELECT 'refund', b.code, r.reason, pay.gateway, r.idempotency_key, r.gateway_refund_id, NULL, round(r.amount / 100.0, 2), r.status, coalesce(r.processed_at, r.created_at)
            FROM refunds r JOIN bookings b ON b.id = r.booking_id JOIN payments pay ON pay.id = r.payment_id
           WHERE r.created_at >= $1::date AND r.created_at < $2::date + 1
          ORDER BY at`,
  },
} as const;

export type ExportKind = keyof typeof EXPORTS;

export async function exportCsv(kind: ExportKind, from: string, to: string, actor: Actor) {
  if (!isYmd(from) || !isYmd(to)) throw new AdminError("Choose dates.");
  const rows = await q(EXPORTS[kind].sql, [from, to]);
  const columns = rows.length ? Object.keys(rows[0]) : [];
  await audit(pool(), actor, "finance_export", "export", kind, undefined, { from, to, rows: rows.length });
  return toCsv(rows, columns);
}

// ---------------------------------------------------------------- audit log

export async function auditEntries(f: { entity?: string; entityId?: string; action?: string }) {
  const where: string[] = [];
  const args: unknown[] = [];
  for (const [col, v] of [["a.entity", f.entity], ["a.entity_id", f.entityId], ["a.action", f.action]] as const) {
    if (v) {
      args.push(v);
      where.push(`${col} = $${args.length}`);
    }
  }
  return q<{ id: number; actor_type: string; actor_id: string | null; actor_name: string | null; action: string; entity: string; entity_id: string | null; before: unknown; after: unknown; ip: string | null; created_at: string }>(
    `SELECT a.*, u.name actor_name FROM audit_log a LEFT JOIN admin_users u ON a.actor_type = 'admin' AND u.id::text = a.actor_id
      ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY a.id DESC LIMIT 300`,
    args,
  );
}

/** Record a festival booking's free date change, once the stay has been moved to dates the hotel confirmed. */
export async function recordFreeDateChange(bookingId: string, actor: Actor) {
  await tx(async (t) => {
    const b = await one<{ festival: boolean; free_date_changes: number; date_changes_used: number; status: string }>(
      `SELECT festival, free_date_changes, date_changes_used, status FROM bookings WHERE id = $1 FOR UPDATE`,
      [bookingId],
      t,
    );
    if (!b) throw new AdminError("Booking not found.");
    if (!b.festival || b.date_changes_used >= b.free_date_changes) throw new AdminError("No free date change is left on this booking.");
    await q(`UPDATE bookings SET date_changes_used = date_changes_used + 1, updated_at = now() WHERE id = $1`, [bookingId], t);
    await audit(t, actor, "free_date_change_used", "booking", bookingId, { used: b.date_changes_used }, { used: b.date_changes_used + 1 });
  });
}
