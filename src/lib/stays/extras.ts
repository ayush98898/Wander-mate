/*
 * After booking: add-ons and tier upgrades from Manage booking (and the
 * confirmation page), until each one's cut-off.
 *
 *  - An upgrade charges the difference: the parts the new tier adds over the
 *    booked one, at today's prices.
 *  - If the booking still has a balance (only the advance was paid), what is
 *    added goes on the balance at once. Otherwise it is paid separately.
 *  - Either way it gets its own GST invoice, the voucher and booking page
 *    show it, the guest and hotel are told, and suppliers get job sheets.
 *  - Places are held for the payment like at checkout. If the hold lapses and
 *    the last place goes meanwhile, the payment is refunded in full.
 */

import { type AddOnOffer, addOnOffers, loadSlots, priceAddOn } from "./addons";
import { type Actor, audit } from "./audit";
import { type BookingRow, context, lockBooking, notifyHotel, notifySuppliers, queueRefund } from "./booking";
import { type Db, one, pool, q, type Tx, tx } from "./db";
import { issueExtraInvoice } from "./documents";
import { managePath } from "./http";
import { addDays, todayIST } from "./money";
import { enqueueGuest } from "./notify";
import { placesOf, priceComponent, QuoteError, type QuoteItem, sum } from "./quote";
import { getSettings } from "./settings";
import { checkComponentCapacity, componentInfo, planComponents, propertyTiers, serviceDate, TIER_LEVELS, type TierLevel } from "./tiers";

export type ExtrasRequest = { addons?: { slotId: string; quantity: number }[]; tierId?: string | null };

export type ExtrasQuote = {
  items: QuoteItem[];
  taxable: number;
  tax: number;
  total: number;
  /** pay_now: a separate payment. balance: added to what is still due. */
  settlement: "pay_now" | "balance";
  upgrade: { fromTierId: string | null; toTierId: string; level: TierLevel; name: string } | null;
};

export type UpgradeOffer = { tierId: string; level: TierLevel; name: string; tagline: string; adds: string[]; total: number };

const rank = (l: TierLevel | null) => (l ? TIER_LEVELS.indexOf(l) : -1);
const OPEN = ["confirmed", "checked_in"];

/** The balance still due: what's left after what was paid, less refunds. */
const outstanding = (b: BookingRow) => b.grand_total - (b.amount_paid - b.amount_refunded);

function saleContext(b: BookingRow, now: Date) {
  return {
    checkIn: b.check_in,
    checkOut: b.check_out,
    guests: b.adults + b.children,
    now,
    stayStarted: b.status === "checked_in" || todayIST(now) >= b.check_in,
  };
}

/** Upgrades are sold until the day before arrival; a tier's parts need that much notice. */
const canUpgrade = (b: BookingRow, now: Date) => b.status === "confirmed" && todayIST(now) < b.check_in;

async function tierComponentsOf(db: Db, b: BookingRow) {
  const { tiers } = await propertyTiers(db, b.property_id);
  return { tiers, current: tiers.find((t) => t.id === b.tier_id) ?? null };
}

/** Price the parts `target` adds over the booked tier, for this party and these dates. */
async function priceUpgrade(db: Db, b: BookingRow, targetId: string, lock: boolean) {
  const settings = await getSettings(db);
  const { tiers, current } = await tierComponentsOf(db, b);
  const target = tiers.find((t) => t.id === targetId);
  if (!target || rank(target.level) <= rank(b.tier_level)) throw new QuoteError("unavailable", "That upgrade is not available for this booking.");
  const have = new Set((current?.components ?? []).map((c) => c.component_id));
  const guests = b.adults + b.children;
  const parts = target.components.filter((c) => !have.has(c.component_id));
  const wants = parts.map((c) => {
    if (!c.active) throw new QuoteError("unavailable", `${target.name} is not available right now: ${c.name} is paused.`);
    return { c, date: serviceDate(b.check_in, b.check_out, c.day_offset) };
  });
  const rooms = (await one<{ n: number }>(`SELECT coalesce(sum(quantity),0)::int n FROM booking_items WHERE booking_id = $1 AND kind = 'room'`, [b.id], db))?.n ?? 1;
  // The booking's own parts still take their boats and cars, so nothing is excluded.
  const planned = await planComponents(db, wants, { guests, rooms }, { lock });
  const policy = await roomPolicy(db, b.id);
  const items = planned.map((w) => priceComponent(componentInfo(w.c, settings), w.units, w.date, target.name, policy, w.fleet));
  return { target, current, items };
}

/** Tier parts follow the room's cancellation terms, as at checkout. */
async function roomPolicy(db: Db, bookingId: string) {
  const r = await one<{ p: QuoteItem["policy"] }>(`SELECT cancellation_policy p FROM booking_items WHERE booking_id = $1 AND kind = 'room' LIMIT 1`, [bookingId], db);
  return r!.p;
}

/** What this booking can add right now: tier upgrades and add-ons, each priced for the party. */
export async function extrasOffer(bookingId: string, now = new Date(), db: Db = pool()) {
  const b = await one<BookingRow>(`SELECT * FROM bookings WHERE id = $1`, [bookingId], db);
  if (!b || !OPEN.includes(b.status) || todayIST(now) > b.check_out) {
    return { open: false as const, upgrades: [] as UpgradeOffer[], addons: [] as AddOnOffer[], settlement: "pay_now" as const, optedOut: b?.addon_tips_opt_out ?? false };
  }
  const { tiers, current } = await tierComponentsOf(db, b);
  const upgrades: UpgradeOffer[] = [];
  if (canUpgrade(b, now)) {
    for (const t of tiers.filter((x) => rank(x.level) > rank(b.tier_level))) {
      try {
        const { items } = await priceUpgrade(db, b, t.id, false);
        if (items.length) upgrades.push({ tierId: t.id, level: t.level, name: t.name, tagline: t.tagline, adds: items.map((i) => i.description.replace(/^[^:]+: /, "")), total: sum(items.map((i) => i.total)) });
      } catch (e) {
        if (!(e instanceof QuoteError)) throw e;
      }
    }
  }
  const addons = await addOnOffers(db, b.city_id, {
    ...saleContext(b, now),
    includedComponentIds: (current?.components ?? []).map((c) => c.component_id),
    excludeBookingId: b.id,
  });
  return { open: true as const, upgrades, addons, settlement: outstanding(b) > 0 ? ("balance" as const) : ("pay_now" as const), optedOut: b.addon_tips_opt_out };
}

/** Price a request to add to a booking. With `lock`, slot and component rows are locked (checkout). */
export async function quoteExtras(db: Db, b: BookingRow, req: ExtrasRequest, now: Date, lock = false): Promise<ExtrasQuote> {
  if (!OPEN.includes(b.status) || todayIST(now) > b.check_out) throw new QuoteError("unavailable", "Nothing can be added to this booking now.");
  const items: QuoteItem[] = [];
  let upgrade: ExtrasQuote["upgrade"] = null;

  if (req.tierId) {
    if (!canUpgrade(b, now)) throw new QuoteError("unavailable", "Upgrades close the day before arrival. Message our concierge and we'll try.");
    const u = await priceUpgrade(db, b, req.tierId, lock);
    upgrade = { fromTierId: b.tier_id, toTierId: u.target.id, level: u.target.level, name: u.target.name };
    items.push(...u.items);
  }

  const wanted = (req.addons ?? []).filter((a) => a.quantity > 0);
  if (wanted.length > 12) throw new QuoteError("bad_request", "Add up to 12 at a time.");
  if (wanted.length) {
    const { current } = await tierComponentsOf(db, b);
    const included = new Set((current?.components ?? []).map((c) => c.component_id));
    // Lock in id order, like checkout, so two buyers of the last place queue up.
    const ids = [...new Set(wanted.map((a) => a.slotId))].sort();
    const slots = await loadSlots(db, ids, { lock, excludeBookingId: b.id });
    const taken = new Map<string, number>();
    const ctx = saleContext(b, now);
    for (const a of wanted) {
      const s = slots.get(a.slotId);
      if (!s || s.city_id !== b.city_id) throw new QuoteError("bad_request", "That add-on is not available here.");
      if (s.same_as_component_id && included.has(s.same_as_component_id)) throw new QuoteError("bad_request", `${s.name} is already part of your stay.`);
      const item = priceAddOn(s, a.quantity, ctx, taken.get(a.slotId) ?? 0);
      taken.set(a.slotId, (taken.get(a.slotId) ?? 0) + placesOf(item));
      items.push(item);
    }
  }

  if (!items.length) throw new QuoteError("bad_request", "Choose something to add.");
  const taxable = sum(items.map((i) => i.taxable));
  const tax = sum(items.map((i) => i.tax));
  return { items, taxable, tax, total: taxable + tax, settlement: outstanding(b) > 0 ? "balance" : "pay_now", upgrade };
}

export async function previewExtras(bookingId: string, req: ExtrasRequest, now = new Date()) {
  const b = await one<BookingRow>(`SELECT * FROM bookings WHERE id = $1`, [bookingId]);
  if (!b) throw new QuoteError("not_found", "Booking not found.");
  return quoteExtras(pool(), b, req, now);
}

export class ExtrasChanged extends Error {
  constructor(public quote: ExtrasQuote) {
    super("The price changed. Check the new total.");
  }
}

/**
 * Start adding to a booking. On a balance, it is applied at once; otherwise
 * places are held and the caller opens a payment for `amount`.
 */
export async function startExtras(bookingId: string, req: ExtrasRequest, expectedTotal: number, actor: Actor, now = new Date()) {
  return tx(async (t) => {
    const b = await lockBooking(t, bookingId);
    if (!b) throw new QuoteError("not_found", "Booking not found.");
    const quote = await quoteExtras(t, b, req, now, true);
    if (quote.total !== expectedTotal) throw new ExtrasChanged(quote);
    const holdMinutes = (await getSettings(t)).booking.holdMinutes;
    const holdUntil = new Date(now.getTime() + holdMinutes * 60_000);
    const row = await one<{ id: string }>(
      `INSERT INTO booking_extras (booking_id, kind, settlement, from_tier_id, to_tier_id, items, taxable, tax, total, hold_expires_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id`,
      [
        b.id,
        quote.upgrade ? "upgrade" : "addon",
        quote.settlement,
        quote.upgrade?.fromTierId ?? null,
        quote.upgrade?.toTierId ?? null,
        JSON.stringify(quote.items),
        quote.taxable,
        quote.tax,
        quote.total,
        quote.settlement === "pay_now" ? holdUntil.toISOString() : null,
      ],
      t,
    );
    const extraId = row!.id;
    await audit(t, actor, "extras_started", "booking", b.id, undefined, { extraId, total: quote.total, settlement: quote.settlement, upgrade: quote.upgrade?.level ?? null });
    if (quote.settlement === "balance") {
      await applyExtra(t, b, extraId, actor);
      return { extraId, settlement: "balance" as const, amount: quote.total, quote };
    }
    for (const i of quote.items.filter((x) => x.kind === "experience")) {
      await q(`INSERT INTO inventory_holds (booking_id, slot_id, quantity, expires_at, extra_id) VALUES ($1,$2,$3,$4,$5)`, [b.id, i.ref.slotId, placesOf(i), holdUntil.toISOString(), extraId], t);
    }
    return { extraId, settlement: "pay_now" as const, amount: quote.total, quote };
  });
}

/**
 * Make the extra part of the booking: its items, sold places, totals, tier,
 * invoice, messages and job sheets. Returns false (changing nothing) if a
 * place it needs has gone, which can happen only when a payment's hold lapsed.
 */
export async function applyExtra(t: Tx, b: BookingRow, extraId: string, actor: Actor): Promise<boolean> {
  const x = await one<{ id: string; status: string; settlement: "pay_now" | "balance"; items: QuoteItem[]; taxable: number; tax: number; total: number; to_tier_id: string | null }>(
    `SELECT id, status, settlement, items, taxable, tax, total, to_tier_id FROM booking_extras WHERE id = $1 AND booking_id = $2 FOR UPDATE`,
    [extraId, b.id],
    t,
  );
  if (!x || x.status === "paid" || x.status === "added_to_balance") return true;

  // Re-check places: the slots (locked, in id order), then the tier parts.
  const exps = x.items.filter((i) => i.kind === "experience");
  const slots = await loadSlots(t, [...new Set(exps.map((i) => i.ref.slotId!))].sort(), { lock: true, excludeBookingId: b.id });
  const taken = new Map<string, number>();
  for (const i of exps) {
    const s = slots.get(i.ref.slotId!)!;
    const want = (taken.get(s.slot_id) ?? 0) + placesOf(i);
    taken.set(s.slot_id, want);
    if (s.stop_sell || s.capacity - s.sold - s.held < want) return false;
  }
  const parts = x.items.filter((i) => i.kind === "component");
  if (parts.length) {
    const caps = await q<{ id: string; capacity_per_day: number | null }>(`SELECT id, capacity_per_day FROM tier_components WHERE id = ANY($1::uuid[])`, [
      parts.map((p) => p.ref.componentId),
    ], t);
    try {
      await checkComponentCapacity(
        t,
        parts.map((p) => ({
          componentId: p.ref.componentId!,
          name: p.description,
          date: p.startDate,
          units: p.quantity,
          capacity: caps.find((c) => c.id === p.ref.componentId)?.capacity_per_day ?? null,
          vehicles: p.ref.vehicles,
        })),
        { lock: true },
      );
    } catch (e) {
      if (e instanceof QuoteError) return false;
      throw e;
    }
  }

  for (const i of x.items) {
    await q(
      `INSERT INTO booking_items (booking_id, kind, experience_id, slot_id, component_id, supplier_id, start_date, end_date, quantity,
                                  description, hsn_sac, lines, net_cost, taxable, tax, total, mode, cancellation_policy, extra_id, places, vehicles)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,'instant',$17,$18,$19,$20)`,
      [
        b.id, i.kind, i.ref.experienceId ?? null, i.ref.slotId ?? null, i.ref.componentId ?? null, i.ref.supplierId ?? null,
        i.startDate, i.endDate, i.quantity, i.description, i.hsnSac, JSON.stringify(i.lines), i.netCost, i.taxable, i.tax, i.total,
        JSON.stringify(i.policy), extraId, i.kind === "experience" ? placesOf(i) : null, i.ref.vehicles ? JSON.stringify(i.ref.vehicles) : null,
      ],
      t,
    );
  }
  for (const [slotId, n] of taken) await q(`UPDATE experience_slots SET sold = sold + $2 WHERE id = $1`, [slotId, n], t);
  await q(`UPDATE inventory_holds SET status = 'consumed' WHERE extra_id = $1 AND status = 'active'`, [extraId], t);

  const tier = x.to_tier_id ? await one<{ level: TierLevel; name: string }>(`SELECT level, name FROM tiers WHERE id = $1`, [x.to_tier_id], t) : null;
  await q(
    `UPDATE bookings SET taxable_total = taxable_total + $2, tax_total = tax_total + $3, grand_total = grand_total + $4,
            tier_id = coalesce($5, tier_id), tier_level = coalesce($6, tier_level), updated_at = now()
      WHERE id = $1`,
    [b.id, x.taxable, x.tax, x.total, x.to_tier_id, tier?.level ?? null],
    t,
  );
  b.grand_total += x.total;
  if (tier) {
    b.tier_id = x.to_tier_id;
    b.tier_level = tier.level;
  }
  await q(`UPDATE booking_extras SET status = $2, applied_at = now(), hold_expires_at = NULL WHERE id = $1`, [extraId, x.settlement === "balance" ? "added_to_balance" : "paid"], t);
  await issueExtraInvoice(t, b.id, extraId);

  const ctx = await context(t, b);
  const added = x.items.map((i) => `- ${i.description} (${i.startDate})`).join("\n");
  const data = { ...ctx.data, added, tier: tier?.name ?? null, amount: x.total, settlement: x.settlement, balance: Math.max(0, outstanding(b)) };
  await enqueueGuest(t, b.id, ctx.guest, "extras_confirmed", data, `extras:${extraId}`);
  await notifyHotel(t, b, "hotel_booking_updated", data, ctx.property.hotel_email, ctx.property.hotel_whatsapp);
  await notifySuppliers(t, b, "supplier_job_sheet", ctx, extraId);
  await audit(t, actor, tier ? "tier_upgraded" : "addons_added", "booking", b.id, undefined, { extraId, total: x.total, settlement: x.settlement, tier: tier?.level ?? null });
  return true;
}

/** A payment for an extra was captured (called from the payment handler, inside its transaction). */
export async function extraPaid(t: Tx, b: BookingRow, extraId: string, amount: number, paymentId: string, actor: Actor) {
  const open = OPEN.includes(b.status);
  const ok = open && (await applyExtra(t, b, extraId, actor));
  if (ok) return { outcome: "extras_added" as const, bookingId: b.id };
  // Sold out while paying, or the booking closed meanwhile: refund in full.
  await queueRefund(t, b.id, amount, "Add-on sold out before payment completed", `extra:${paymentId}`);
  const x = await one<{ items: QuoteItem[] }>(`UPDATE booking_extras SET status = 'refunded' WHERE id = $1 RETURNING items`, [extraId], t);
  await q(`UPDATE inventory_holds SET status = 'released' WHERE extra_id = $1 AND status = 'active'`, [extraId], t);
  const ctx = await context(t, b);
  await enqueueGuest(t, b.id, ctx.guest, "extras_refunded", { ...ctx.data, added: (x?.items ?? []).map((i) => i.description).join(", "), amount }, `extras-refund:${extraId}`);
  await audit(t, actor, "extras_refunded", "booking", b.id, undefined, { extraId, amount });
  return { outcome: "extras_refunded" as const, bookingId: b.id };
}

export async function setAddOnTips(bookingId: string, optOut: boolean, actor: Actor) {
  await q(`UPDATE bookings SET addon_tips_opt_out = $2, updated_at = now() WHERE id = $1`, [bookingId, optOut]);
  await audit(pool(), actor, optOut ? "addon_tips_stopped" : "addon_tips_allowed", "booking", bookingId);
}

/**
 * The one pre-arrival suggestion: about a week before arrival, for confirmed
 * bookings that haven't opted out, and only if something is still on offer.
 */
export async function sendAddOnSuggestions(now = new Date()) {
  const days = (await getSettings()).booking.addonTipDaysBefore;
  const today = todayIST(now);
  const due = await q<{ id: string }>(
    `SELECT id FROM bookings WHERE status = 'confirmed' AND NOT addon_tips_opt_out AND addon_tip_sent_at IS NULL
        AND check_in BETWEEN $1::date + 1 AND $2::date`,
    [today, addDays(today, days)],
  );
  let sent = 0;
  for (const { id } of due) {
    const offer = await extrasOffer(id, now);
    const ideas = [...offer.upgrades.map((u) => `${u.name}: ${u.adds.join(", ")}`), ...[...new Map(offer.addons.map((a) => [a.experience_id, a])).values()].map((a) => a.name)].slice(0, 4);
    await tx(async (t) => {
      const b = await lockBooking(t, id);
      if (!b || b.status !== "confirmed" || b.addon_tip_sent_at) return;
      await q(`UPDATE bookings SET addon_tip_sent_at = now() WHERE id = $1`, [id], t);
      if (!ideas.length) return;
      const ctx = await context(t, b);
      const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://wandermate.in").replace(/\/$/, "");
      // Email only: a suggestion is not a transactional SMS.
      await enqueueGuest(t, id, ctx.guest, "addon_suggestion", { ...ctx.data, ideas: ideas.map((i) => `- ${i}`).join("\n"), link: `${base}${managePath(b.code, id)}#extras` }, `addon-tip:${id}`, true);
      sent++;
    });
  }
  return { sent, checked: due.length };
}
