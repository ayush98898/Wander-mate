/*
 * The booking engine: quote → hold → pay → confirm (or on request → accept /
 * decline) → cancel and refund.
 *
 * Rules the code keeps:
 *   - Inventory rows are locked FOR UPDATE, always room types first (by id and
 *     date), then experience slots (by id), so two checkouts for the last room
 *     queue up and only one gets it.
 *   - A booking is confirmed only from a payment that Razorpay itself reports as
 *     captured (webhook with a valid signature, or a server-side fetch).
 *   - Payment handling is idempotent: the same payment, seen twice, confirms once.
 *   - Prices, taxes and the cancellation policy are snapshotted on the booking.
 */

import { createHash, randomBytes, randomInt } from "node:crypto";

import { type Actor, audit, system } from "./audit";
import { assertStayDates, decide, loadRatePlans, type Mode, nightRates, roomNights } from "./availability";
import { consentText, staysConfig } from "./config";
import { type Db, one, pool, q, type Tx, tx } from "./db";
import { issueCreditNote, issueInvoices } from "./documents";
import { addDays, checkInMoment, eachNight, formatDate, nightsBetween, todayIST } from "./money";
import { enqueue, enqueueGuest } from "./notify";
import {
  allocateGuests,
  cancellationOutcome,
  type ExperienceInfo,
  festivalPolicy,
  type PaymentOption,
  type PolicySnapshot,
  componentUnits,
  priceComponent,
  priceExperience,
  priceRooms,
  QuoteError,
  type QuoteItem,
  respondDeadline,
  standardPolicy,
  totals,
  type Totals,
} from "./quote";
import { razorpay } from "./razorpay";
import { festivalsForStay, getSettings } from "./settings";
import { checkComponentCapacity, componentInfo, propertyTiers, serviceDate, type TierLevel } from "./tiers";

// ---------------------------------------------------------------- quotes

export type QuoteRequest = {
  checkIn: string;
  checkOut: string;
  rooms: { ratePlanId: string; rooms: number; adults: number; children: number }[];
  experiences?: { slotId: string; quantity: number }[];
  packageSlug?: string | null;
  citySlug?: string;
  /** How the guest wants to pay; an option not offered for these dates falls back to the default. */
  paymentOption?: PaymentOption;
  /** The hotel's tier; the Stay tier if not given. Packages have no tier. */
  tierId?: string | null;
};

export type Quote = {
  propertyId: string;
  cityId: string;
  packageId: string | null;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  mode: Mode;
  items: QuoteItem[];
  totals: Totals;
  /** Festival periods the stay touches: paid in full, under the festival policy. */
  festivals: string[];
  /** The tier booked, if the hotel is sold in tiers. */
  tier: { id: string; level: TierLevel; name: string } | null;
  /** Live rooms left at instant availability, per rate plan: used for honest "x left" notes only. */
  roomsLeft: Record<string, number>;
  checkInTime: string;
  sample: boolean;
};

type SlotRow = {
  slot_id: string;
  experience_id: string;
  city_id: string;
  name: string;
  slot_date: string;
  start_time: string;
  capacity: number;
  sold: number;
  held: number;
  stop_sell: boolean;
  price_unit: "person" | "group";
  price: number;
  net_cost: number;
  gst_bps: number;
  hsn_sac: string;
  active: boolean;
};

async function loadSlots(db: Db, slotIds: string[], opts: { lock?: boolean; excludeBookingId?: string } = {}) {
  if (!slotIds.length) return new Map<string, SlotRow>();
  if (opts.lock) {
    // Lock, then read in a new statement (see roomNights for why).
    await q(`SELECT 1 FROM experience_slots WHERE id = ANY($1::uuid[]) ORDER BY id FOR UPDATE`, [slotIds], db);
  }
  const rows = await q<SlotRow>(
    `SELECT es.id slot_id, e.id experience_id, e.city_id, e.name, es.slot_date, es.start_time::text, es.capacity, es.sold, es.stop_sell,
            e.price_unit, e.price, e.net_cost, e.gst_bps, e.hsn_sac, e.active,
            (SELECT coalesce(sum(h.quantity),0)::int FROM inventory_holds h
              WHERE h.slot_id = es.id AND h.status = 'active' AND h.expires_at > now()
                AND ($2::uuid IS NULL OR h.booking_id <> $2::uuid)) AS held
       FROM experience_slots es JOIN experiences e ON e.id = es.experience_id
      WHERE es.id = ANY($1::uuid[])
      ORDER BY es.id`,
    [slotIds, opts.excludeBookingId ?? null],
    db,
  );
  return new Map(rows.map((r) => [r.slot_id, r]));
}

/** Expand a package into its rooms and experience slots for a given arrival. */
async function expandPackage(db: Db, req: QuoteRequest) {
  const pkg = await one<{ id: string; name: string; nights: number; status: string; sample_data: boolean; property_id: string; festival: boolean }>(
    `SELECT pk.id, pk.name, pk.nights, pk.status, pk.sample_data, pk.property_id, pk.festival FROM packages pk JOIN cities c ON c.id = pk.city_id
      WHERE pk.slug = $1 AND ($2::text IS NULL OR c.slug = $2)`,
    [req.packageSlug, req.citySlug ?? null],
    db,
  );
  if (!pkg || pkg.status !== "active") throw new QuoteError("not_found", "That package is not available.");
  if (nightsBetween(req.checkIn, req.checkOut) !== pkg.nights) {
    throw new QuoteError("dates", `This package is ${pkg.nights} night${pkg.nights > 1 ? "s" : ""}.`);
  }
  const room = req.rooms[0];
  if (!room) throw new QuoteError("bad_request", "Choose rooms and guests.");
  const comps = await q<{ kind: string; rate_plan_id: string | null; experience_id: string | null; day_offset: number; start_time: string | null; per_guest: boolean }>(
    `SELECT kind, rate_plan_id, experience_id, day_offset, start_time::text, per_guest FROM package_components WHERE package_id = $1 ORDER BY sort`,
    [pkg.id],
    db,
  );
  const guests = room.adults + room.children;
  const rooms = comps.filter((c) => c.kind === "room").map((c) => ({ ...room, ratePlanId: c.rate_plan_id! }));
  const experiences: { slotId: string; quantity: number }[] = [];
  for (const c of comps.filter((x) => x.kind === "experience")) {
    const slot = await one<{ id: string }>(
      `SELECT id FROM experience_slots WHERE experience_id = $1 AND slot_date = $2 AND start_time = $3`,
      [c.experience_id, addDays(req.checkIn, c.day_offset), c.start_time],
      db,
    );
    if (!slot) throw new QuoteError("unavailable", "Part of this package is not available on these dates.");
    experiences.push({ slotId: slot.id, quantity: c.per_guest ? guests : 1 });
  }
  return { pkg, rooms, experiences };
}

/**
 * Price a stay from live rates and inventory. With `lock`, inventory rows are
 * locked for the rest of the transaction (checkout); without, it is a read.
 */
export async function buildQuote(db: Db, req: QuoteRequest, opts: { lock?: boolean; excludeBookingId?: string; now?: Date } = {}): Promise<Quote> {
  const now = opts.now ?? new Date();
  const today = todayIST(now);
  assertStayDates(req.checkIn, req.checkOut, today, staysConfig.maxNights, staysConfig.maxDaysAhead);

  let packageId: string | null = null;
  const settings = await getSettings(db);
  let roomReqs = req.rooms;
  let expReqs = req.experiences ?? [];
  let sample = false;
  let festivalPackage: string | null = null;
  if (req.packageSlug) {
    const p = await expandPackage(db, req);
    packageId = p.pkg.id;
    if (p.pkg.festival) festivalPackage = p.pkg.name;
    sample = p.pkg.sample_data;
    roomReqs = p.rooms;
    // Add-ons chosen on top of a package stay as add-ons.
    expReqs = [...p.experiences, ...expReqs];
  }
  if (!roomReqs.length) throw new QuoteError("bad_request", "Choose a room.");
  const totalRooms = roomReqs.reduce((a, r) => a + r.rooms, 0);
  if (totalRooms > staysConfig.maxRooms) throw new QuoteError("bad_request", `Up to ${staysConfig.maxRooms} rooms can be booked online.`);

  const plans = await loadRatePlans(db, roomReqs.map((r) => r.ratePlanId));
  const propertyIds = new Set([...plans.values()].map((p) => p.propertyId));
  if (plans.size !== new Set(roomReqs.map((r) => r.ratePlanId)).size || propertyIds.size !== 1) {
    throw new QuoteError("bad_request", "Choose rooms from one property.");
  }
  const propertyId = [...propertyIds][0];
  const property = await one<{ city_id: string; check_in_time: string; status: string; sample_data: boolean }>(
    `SELECT city_id, check_in_time::text, status, sample_data FROM properties WHERE id = $1`,
    [propertyId],
    db,
  );
  if (!property || property.status !== "active") throw new QuoteError("not_found", "This stay is not available.");
  sample = sample || property.sample_data;
  const festivals = (await festivalsForStay(db, property.city_id, req.checkIn, req.checkOut)).map((f) => f.name);
  if (festivalPackage && !festivals.length) festivals.push(festivalPackage);
  const festivalTerms = festivals.length ? festivalPolicy(settings.cancellation.festivalFreeDateChanges, festivals) : null;
  const standard = standardPolicy(settings.cancellation.standard);

  // Lock order: room types sorted by id, each locking its nights in date order.
  const ordered = [...roomReqs].sort((a, b) => plans.get(a.ratePlanId)!.roomTypeId.localeCompare(plans.get(b.ratePlanId)!.roomTypeId));
  const items: QuoteItem[] = [];
  const roomsLeft: Record<string, number> = {};
  let mode: Mode = "instant";
  // Rooms of the same type booked under two rate plans compete for the same inventory.
  const demand = new Map<string, number>();
  for (const r of ordered) {
    const plan = plans.get(r.ratePlanId)!;
    if (!plan.active) throw new QuoteError("unavailable", `${plan.roomName} is not available.`);
    const want = (demand.get(plan.roomTypeId) ?? 0) + r.rooms;
    demand.set(plan.roomTypeId, want);
    const { nights, departure } = await roomNights(db, plan.roomTypeId, req.checkIn, req.checkOut, {
      lock: opts.lock && want === r.rooms,
      excludeBookingId: opts.excludeBookingId,
    });
    const a = decide(nights, departure, req.checkIn, req.checkOut, want, plan.onRequestAllowed);
    if (!a.ok) throw new QuoteError("unavailable", `${plan.roomName}: ${a.reason}`);
    if (a.mode === "on_request") mode = "on_request";
    roomsLeft[plan.ratePlanId] = a.roomsLeft;
    const rates = await nightRates(db, plan.ratePlanId, req.checkIn, req.checkOut);
    // Festival dates override the rate's policy; a rate with none uses the standard policy.
    const policy = festivalTerms ?? plan.policy ?? standard;
    items.push(priceRooms({ ...plan, policy }, rates, allocateGuests(r.rooms, r.adults, r.children), req.checkIn, req.checkOut));
  }

  const policy = items[0].policy;
  const slots = await loadSlots(db, expReqs.map((e) => e.slotId), opts);
  const slotDemand = new Map<string, number>();
  for (const e of expReqs) {
    const s = slots.get(e.slotId);
    if (!s || !s.active || s.city_id !== property.city_id) throw new QuoteError("unavailable", "That experience is not available.");
    if (s.slot_date < req.checkIn || s.slot_date > req.checkOut) throw new QuoteError("bad_request", `${s.name} must be during your stay.`);
    const want = (slotDemand.get(e.slotId) ?? 0) + e.quantity;
    slotDemand.set(e.slotId, want);
    if (s.stop_sell || s.capacity - s.sold - s.held < want) throw new QuoteError("unavailable", `${s.name} is full at ${s.start_time.slice(0, 5)} on ${s.slot_date}.`);
    const info: ExperienceInfo = {
      experienceId: s.experience_id,
      slotId: s.slot_id,
      name: s.name,
      date: s.slot_date,
      startTime: s.start_time,
      priceUnit: s.price_unit,
      price: s.price,
      netCost: s.net_cost,
      gstBps: s.gst_bps,
      hsnSac: s.hsn_sac,
    };
    items.push(priceExperience(info, s.price_unit === "group" ? 1 : e.quantity, policy));
  }

  // The tier: its components, each on its service date, priced and capacity-checked.
  let tier: Quote["tier"] = null;
  if (!packageId) {
    const { tiers } = await propertyTiers(db, propertyId);
    if (tiers.length) {
      const chosen = req.tierId ? tiers.find((t) => t.id === req.tierId) : tiers.find((t) => t.level === "stay") ?? tiers[0];
      if (!chosen) throw new QuoteError("unavailable", "That tier is not available at this hotel.");
      tier = { id: chosen.id, level: chosen.level, name: chosen.name };
      const guests = roomReqs.reduce((a, r) => a + r.adults + r.children, 0);
      const wants = chosen.components.map((c) => {
        if (!c.active) throw new QuoteError("unavailable", `${chosen.name} is not available right now: ${c.name} is paused.`);
        return { c, date: serviceDate(req.checkIn, req.checkOut, c.day_offset), units: componentUnits(c.price_unit, guests, c.quantity) };
      });
      await checkComponentCapacity(
        db,
        wants.map((w) => ({ componentId: w.c.component_id, name: w.c.name, date: w.date, units: w.units, capacity: w.c.capacity_per_day })),
        opts,
      );
      for (const w of wants) items.push(priceComponent(componentInfo(w.c, settings), w.units, w.date, chosen.name, policy));
    }
  }

  return {
    propertyId,
    cityId: property.city_id,
    packageId,
    checkIn: req.checkIn,
    checkOut: req.checkOut,
    adults: roomReqs.reduce((a, r) => a + r.adults, 0),
    children: roomReqs.reduce((a, r) => a + r.children, 0),
    mode,
    items,
    totals: totals(
      items,
      req.checkIn,
      today,
      {
        advanceBps: settings.payment.advanceBps,
        balanceDaysBefore: settings.payment.balanceDaysBefore,
        payOnArrival: settings.payment.payOnArrival,
        festival: festivals.length > 0,
      },
      req.paymentOption,
    ),
    festivals,
    tier,
    roomsLeft,
    checkInTime: property.check_in_time,
    sample,
  };
}

// ---------------------------------------------------------------- checkout

export type GuestDetails = {
  name: string;
  email: string;
  mobile: string;
  nationality: string;
  arrivalTime?: string;
  specialRequests?: string;
  gstin?: string;
  businessName?: string;
};

export type CheckoutInput = {
  quote: QuoteRequest;
  guest: GuestDetails;
  acceptTerms: boolean;
  marketingOptIn: boolean;
  /** What the guest saw: checkout fails (and returns the new quote) if either changed. */
  expectedTotal: number;
  expectedMode: Mode;
  /** The amount the guest saw on the Pay button, for the payment option chosen. */
  expectedDueNow?: number;
  source?: Record<string, string>;
  ip?: string | null;
  userAgent?: string | null;
};

export class CheckoutChanged extends Error {
  constructor(public quote: Quote) {
    super("The price or availability changed. Please review before paying.");
  }
}

const CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
function bookingCode() {
  let s = "";
  for (let i = 0; i < 6; i++) s += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  return `WMS-${s}`;
}

export type StartedCheckout = { bookingId: string; code: string; amountDueNow: number; mode: Mode; quote: Quote; holdExpiresAt: string };

/** Lock inventory, snapshot the quote, create the booking and hold the rooms. */
export async function startCheckout(input: CheckoutInput, now = new Date()): Promise<StartedCheckout> {
  if (!input.acceptTerms) throw new QuoteError("consent", "Please accept the booking terms to continue.");
  return tx(async (t) => {
    const quote = await buildQuote(t, input.quote, { lock: true, now });
    if (quote.sample && !staysConfig.allowSample) throw new QuoteError("unavailable", "This is a sample listing and can't be booked.");
    if (
      quote.totals.total !== input.expectedTotal ||
      quote.mode !== input.expectedMode ||
      (input.expectedDueNow !== undefined && quote.totals.dueNow !== input.expectedDueNow)
    ) {
      throw new CheckoutChanged(quote);
    }
    const settings = await getSettings(t);

    const g = input.guest;
    const guest = await one<{ id: string }>(
      `INSERT INTO guests (name, email, mobile, nationality, marketing_opt_in) VALUES ($1, lower($2), $3, $4, $5) RETURNING id`,
      [g.name.trim(), g.email.trim(), g.mobile.trim(), g.nationality.trim(), input.marketingOptIn],
      t,
    );
    const holdExpiresAt = new Date(now.getTime() + settings.booking.holdMinutes * 60_000);
    const snapshotPolicy = { checkInTime: quote.checkInTime, items: quote.items.map((i) => ({ description: i.description, policy: i.policy })) };
    let booking: { id: string; code: string } | undefined;
    for (let attempt = 0; !booking; attempt++) {
      try {
        await t.query("SAVEPOINT code");
        booking = await one<{ id: string; code: string }>(
          `INSERT INTO bookings (code, city_id, property_id, package_id, guest_id, status, mode, check_in, check_out, adults, children,
                                 arrival_time, special_requests, customer_gstin, customer_business,
                                 taxable_total, tax_total, grand_total, amount_due_now, balance_due_date,
                                 price_snapshot, policy_snapshot, hold_expires_at, source,
                                 payment_option, festival, free_date_changes, tier_id, tier_level)
           VALUES ($1,$2,$3,$4,$5,'pending_payment',$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28)
           RETURNING id, code`,
          [
            bookingCode(), quote.cityId, quote.propertyId, quote.packageId, guest!.id, quote.mode, quote.checkIn, quote.checkOut,
            quote.adults, quote.children, g.arrivalTime || null, g.specialRequests || null, g.gstin || null, g.businessName || null,
            quote.totals.taxable, quote.totals.tax, quote.totals.total, quote.totals.dueNow, quote.totals.balanceDueDate,
            JSON.stringify(quote), JSON.stringify(snapshotPolicy), holdExpiresAt.toISOString(), JSON.stringify(input.source ?? {}),
            quote.totals.paymentOption, quote.festivals.length > 0,
            quote.festivals.length ? settings.cancellation.festivalFreeDateChanges : 0,
            quote.tier?.id ?? null, quote.tier?.level ?? null,
          ],
          t,
        );
        await t.query("RELEASE SAVEPOINT code");
      } catch (e) {
        await t.query("ROLLBACK TO SAVEPOINT code");
        if ((e as { code?: string }).code !== "23505" || attempt > 4) throw e;
      }
    }
    const b = booking!;

    for (const item of quote.items) {
      const itemMode = item.kind === "room" ? quote.mode : "instant";
      await q(
        `INSERT INTO booking_items (booking_id, kind, room_type_id, rate_plan_id, experience_id, slot_id, start_date, end_date, quantity,
                                    description, hsn_sac, lines, net_cost, taxable, tax, total, mode, cancellation_policy, component_id, supplier_id)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)`,
        [
          b.id, item.kind, item.ref.roomTypeId ?? null, item.ref.ratePlanId ?? null, item.ref.experienceId ?? null, item.ref.slotId ?? null,
          item.startDate, item.endDate, item.quantity, item.description, item.hsnSac, JSON.stringify(item.lines), item.netCost,
          item.taxable, item.tax, item.total, itemMode, JSON.stringify(item.policy), item.ref.componentId ?? null, item.ref.supplierId ?? null,
        ],
        t,
      );
      // Hold allotted rooms and experience places. On-request rooms have no allotment to hold.
      if (item.kind === "room" && quote.mode === "instant") {
        for (const d of eachNight(item.startDate, item.endDate)) {
          await q(`INSERT INTO inventory_holds (booking_id, room_type_id, stay_date, quantity, expires_at) VALUES ($1,$2,$3,$4,$5)`, [
            b.id, item.ref.roomTypeId, d, item.quantity, holdExpiresAt.toISOString(),
          ], t);
        }
      }
      if (item.kind === "experience") {
        await q(`INSERT INTO inventory_holds (booking_id, slot_id, quantity, expires_at) VALUES ($1,$2,$3,$4)`, [
          b.id, item.ref.slotId, item.quantity, holdExpiresAt.toISOString(),
        ], t);
      }
    }

    await q(
      `INSERT INTO consent_records (guest_id, booking_id, purpose, granted, text_version, method, ip, user_agent)
       VALUES ($1,$2,'booking_terms',true,$3,'checkout_checkbox',$4,$5)`,
      [guest!.id, b.id, consentText.bookingTerms, input.ip ?? null, input.userAgent ?? null],
      t,
    );
    await q(
      `INSERT INTO consent_records (guest_id, booking_id, purpose, granted, text_version, method, ip, user_agent)
       VALUES ($1,$2,'marketing',$3,$4,'checkout_checkbox',$5,$6)`,
      [guest!.id, b.id, input.marketingOptIn, consentText.marketing, input.ip ?? null, input.userAgent ?? null],
      t,
    );
    await audit(t, { type: "guest", id: guest!.id, ip: input.ip }, "checkout_started", "booking", b.id, undefined, {
      code: b.code,
      total: quote.totals.total,
      mode: quote.mode,
      payment_option: quote.totals.paymentOption,
    });
    return { bookingId: b.id, code: b.code, amountDueNow: quote.totals.dueNow, mode: quote.mode, quote, holdExpiresAt: holdExpiresAt.toISOString() };
  });
}

/** Record the gateway order created for a payment on this booking. */
export async function attachOrder(bookingId: string, orderId: string, amount: number, purpose: "initial" | "balance", gateway = "razorpay") {
  await q(`INSERT INTO payments (booking_id, purpose, gateway, gateway_order_id, amount) VALUES ($1,$2,$3,$4,$5)`, [
    bookingId, purpose, gateway, orderId, amount,
  ]);
}

/** The gateway refused to create an order: give the rooms back at once. */
export async function abandonCheckout(bookingId: string, reason: string) {
  await tx(async (t) => {
    await q(`UPDATE inventory_holds SET status = 'released' WHERE booking_id = $1 AND status = 'active'`, [bookingId], t);
    await q(`UPDATE bookings SET status = 'expired', cancel_reason = $2, updated_at = now() WHERE id = $1 AND status = 'pending_payment'`, [bookingId, reason], t);
    await audit(t, system, "checkout_abandoned", "booking", bookingId, undefined, { reason });
  });
}

// ---------------------------------------------------------------- inventory moves

type ItemRef = { id: string; kind: "room" | "experience"; room_type_id: string | null; slot_id: string | null; start_date: string; end_date: string; quantity: number; mode: Mode; total: number; cancellation_policy: PolicySnapshot };

const itemsOf = (t: Tx, bookingId: string) =>
  q<ItemRef>(
    `SELECT id, kind, room_type_id, slot_id, start_date, end_date, quantity, mode, total, cancellation_policy FROM booking_items
      WHERE booking_id = $1 ORDER BY kind DESC, room_type_id, slot_id`,
    [bookingId],
    t,
  );

/**
 * Turn the booking's holds into sales. Capacity is re-checked (ignoring this
 * booking's own holds), so a payment that arrives after its hold lapsed still
 * confirms if the room is free, and never oversells if it is not.
 */
async function sellInventory(t: Tx, bookingId: string, items: ItemRef[], roomsToo: boolean): Promise<boolean> {
  const rooms = items.filter((i) => i.kind === "room").sort((a, b) => a.room_type_id!.localeCompare(b.room_type_id!));
  if (roomsToo) {
    for (const i of rooms) {
      const { nights } = await roomNights(t, i.room_type_id!, i.start_date, i.end_date, { lock: true, excludeBookingId: bookingId });
      if (nights.length !== nightsBetween(i.start_date, i.end_date) || nights.some((n) => n.free < i.quantity || n.stopSell)) return false;
    }
  }
  const exps = items.filter((i) => i.kind === "experience").sort((a, b) => a.slot_id!.localeCompare(b.slot_id!));
  const slots = await loadSlots(t, exps.map((e) => e.slot_id!), { lock: true, excludeBookingId: bookingId });
  for (const e of exps) {
    const s = slots.get(e.slot_id!);
    if (!s || s.capacity - s.sold - s.held < e.quantity) return false;
  }
  if (roomsToo) {
    for (const i of rooms) {
      await q(`UPDATE daily_inventory SET sold = sold + $4, updated_at = now() WHERE room_type_id = $1 AND stay_date >= $2 AND stay_date < $3`, [
        i.room_type_id, i.start_date, i.end_date, i.quantity,
      ], t);
    }
  }
  for (const e of exps) await q(`UPDATE experience_slots SET sold = sold + $2 WHERE id = $1`, [e.slot_id, e.quantity], t);
  await q(`UPDATE inventory_holds SET status = 'consumed' WHERE booking_id = $1 AND status = 'active'`, [bookingId], t);
  return true;
}

/** Put sold inventory back (cancellation, decline). On-request rooms also give back the room they added. */
async function releaseInventory(t: Tx, bookingId: string, items: ItemRef[], roomsSold: boolean) {
  await q(`UPDATE inventory_holds SET status = 'released' WHERE booking_id = $1 AND status = 'active'`, [bookingId], t);
  for (const i of items.filter((x) => x.kind === "room").sort((a, b) => a.room_type_id!.localeCompare(b.room_type_id!))) {
    if (!roomsSold) continue;
    await q(
      `UPDATE daily_inventory SET sold = greatest(0, sold - $4),
              allotment = CASE WHEN $5 THEN greatest(0, allotment - $4) ELSE allotment END, updated_at = now()
        WHERE room_type_id = $1 AND stay_date >= $2 AND stay_date < $3`,
      [i.room_type_id, i.start_date, i.end_date, i.quantity, i.mode === "on_request"],
      t,
    );
  }
  for (const e of items.filter((x) => x.kind === "experience").sort((a, b) => a.slot_id!.localeCompare(b.slot_id!))) {
    await q(`UPDATE experience_slots SET sold = greatest(0, sold - $2) WHERE id = $1`, [e.slot_id, e.quantity], t);
  }
}

// ---------------------------------------------------------------- payments

type BookingRow = {
  id: string;
  code: string;
  status: string;
  mode: Mode;
  check_in: string;
  check_out: string;
  adults: number;
  children: number;
  grand_total: number;
  amount_due_now: number;
  amount_paid: number;
  amount_refunded: number;
  balance_due_date: string | null;
  payment_option: PaymentOption;
  guest_id: string;
  property_id: string;
  arrival_time: string | null;
  special_requests: string | null;
  respond_by: string | null;
};

const lockBooking = (t: Tx, id: string) => one<BookingRow>(`SELECT * FROM bookings WHERE id = $1 FOR UPDATE`, [id], t);

async function context(t: Tx, b: BookingRow) {
  const g = await one<{ name: string; email: string; mobile: string; nationality: string }>(`SELECT name, email, mobile, nationality FROM guests WHERE id = $1`, [b.guest_id], t);
  const p = await one<{ name: string; hotel_email: string | null; hotel_whatsapp: string | null; check_in_time: string; address: string; accessibility_notes: string[] }>(
    `SELECT name, hotel_email, hotel_whatsapp, check_in_time::text, address, accessibility_notes FROM properties WHERE id = $1`,
    [b.property_id],
    t,
  );
  const rooms = await q<{ description: string }>(`SELECT description FROM booking_items WHERE booking_id = $1 AND kind = 'room'`, [b.id], t);
  return {
    guest: g!,
    property: p!,
    data: {
      code: b.code,
      property: p!.name,
      checkIn: b.check_in,
      checkOut: b.check_out,
      total: b.grand_total,
      paid: b.amount_paid,
      rooms: rooms.map((r) => r.description).join("; "),
      guests: `${b.adults} adult${b.adults > 1 ? "s" : ""}${b.children ? `, ${b.children} child${b.children > 1 ? "ren" : ""}` : ""}`,
      guestName: g!.name,
      nationality: g!.nationality,
      arrivalTime: b.arrival_time ?? "not given",
      requests: b.special_requests ?? "none",
      paymentOption: b.payment_option,
      balance: Math.max(0, b.grand_total - b.amount_paid),
      balanceDueDate: b.balance_due_date,
    },
  };
}

async function notifyHotel(t: Tx, b: BookingRow, template: "hotel_new_booking" | "hotel_cancellation" | "on_request_hotel", data: Record<string, unknown>, email: string | null, whatsapp: string | null) {
  if (email) await enqueue(t, { bookingId: b.id, audience: "hotel", channel: "email", template, recipient: email, data });
  if (whatsapp) await enqueue(t, { bookingId: b.id, audience: "hotel", channel: "whatsapp", template, recipient: whatsapp, data });
}

/**
 * Job sheets: each supplier gets its own list of what to deliver, by date, by
 * email and WhatsApp, when the booking is confirmed; and a cancellation if it
 * is cancelled. Suppliers see the lead guest's name and party size, not their
 * contact details: the concierge coordinates.
 */
async function notifySuppliers(t: Tx, b: BookingRow, template: "supplier_job_sheet" | "supplier_cancellation", ctx: Awaited<ReturnType<typeof context>>) {
  const rows = await q<{ supplier_id: string; name: string; email: string | null; whatsapp: string | null; description: string; start_date: string; quantity: number }>(
    `SELECT s.id supplier_id, s.name, s.email, s.whatsapp, i.description, i.start_date, i.quantity
       FROM booking_items i JOIN suppliers s ON s.id = i.supplier_id
      WHERE i.booking_id = $1 AND s.active ORDER BY s.name, i.start_date`,
    [b.id],
    t,
  );
  const support = (await getSettings(t)).contacts.supportPhone;
  for (const id of [...new Set(rows.map((r) => r.supplier_id))]) {
    const mine = rows.filter((r) => r.supplier_id === id);
    const data = {
      code: b.code,
      supplier: mine[0].name,
      property: ctx.data.property,
      propertyAddress: ctx.property.address,
      guestName: ctx.data.guestName,
      party: b.adults + b.children,
      arrivalTime: ctx.data.arrivalTime,
      support,
      jobs: mine.map((r) => `${formatDate(r.start_date)}: ${r.description.replace(/^[^:]+: /, "")} (× ${r.quantity})`).join("\n"),
    };
    const key = `${template}:${b.id}:${id}`;
    if (mine[0].email) await enqueue(t, { bookingId: b.id, audience: "supplier", channel: "email", template, recipient: mine[0].email, data, dedupeKey: `${key}:email` });
    if (mine[0].whatsapp) await enqueue(t, { bookingId: b.id, audience: "supplier", channel: "whatsapp", template, recipient: mine[0].whatsapp, data, dedupeKey: `${key}:wa` });
  }
}

export type CapturedPayment = { orderId: string; paymentId: string; amount: number; method?: string | null };

/**
 * A captured payment, from the webhook or from a verified checkout callback.
 * Idempotent: the second call for the same payment changes nothing.
 */
export async function recordCapturedPayment(p: CapturedPayment, actor: Actor = { type: "gateway" }, now = new Date()) {
  const result = await tx(async (t) => {
    const pay = await one<{ id: string; booking_id: string; purpose: "initial" | "balance"; amount: number; status: string }>(
      `SELECT id, booking_id, purpose, amount, status FROM payments WHERE gateway_order_id = $1 FOR UPDATE`,
      [p.orderId],
      t,
    );
    if (!pay) return { outcome: "unknown_order" as const };
    if (pay.status === "captured") return { outcome: "duplicate" as const, bookingId: pay.booking_id };
    if (pay.amount !== p.amount) {
      await audit(t, actor, "payment_amount_mismatch", "payment", pay.id, { expected: pay.amount }, { received: p.amount });
    }
    const b = (await lockBooking(t, pay.booking_id))!;
    await q(`UPDATE payments SET status = 'captured', gateway_payment_id = $2, method = $3, captured_at = now(), amount = $4 WHERE id = $1`, [
      pay.id, p.paymentId, p.method ?? null, p.amount,
    ], t);
    await q(`UPDATE bookings SET amount_paid = amount_paid + $2, updated_at = now() WHERE id = $1`, [b.id, p.amount], t);
    b.amount_paid += p.amount;
    await audit(t, actor, "payment_captured", "booking", b.id, undefined, { payment: p.paymentId, amount: p.amount, purpose: pay.purpose });
    const ctx = await context(t, b);
    await enqueueGuest(t, b.id, ctx.guest, "payment_received", { ...ctx.data, amount: p.amount });

    if (pay.purpose === "balance") return { outcome: "balance_paid" as const, bookingId: b.id };

    if (b.status !== "pending_payment" && b.status !== "expired") {
      // Paid for a booking that is no longer open (for example cancelled meanwhile): refund in full.
      await queueRefund(t, b.id, p.amount, "Payment received for a booking that was no longer open", `late:${p.paymentId}`);
      return { outcome: "refunded" as const, bookingId: b.id };
    }

    const items = await itemsOf(t, b.id);
    const sold = await sellInventory(t, b.id, items, b.mode === "instant");
    if (!sold) {
      // The hold lapsed and someone else took the room. Never oversell: cancel and refund in full.
      await q(`UPDATE bookings SET status = 'cancelled_by_wandermate', cancel_reason = 'Sold out before payment completed', cancelled_at = now(), updated_at = now() WHERE id = $1`, [b.id], t);
      await queueRefund(t, b.id, b.amount_paid, "Sold out before payment completed", `soldout:${b.id}`);
      await enqueueGuest(t, b.id, ctx.guest, "booking_declined", { ...ctx.data, refund: b.amount_paid });
      await audit(t, actor, "booking_failed_sold_out", "booking", b.id);
      return { outcome: "sold_out_refunded" as const, bookingId: b.id };
    }

    if (b.mode === "instant") {
      await q(`UPDATE bookings SET status = 'confirmed', confirmed_at = now(), hold_expires_at = NULL, updated_at = now() WHERE id = $1`, [b.id], t);
      await issueInvoices(t, b.id);
      const policy = (await one<{ s: string }>(`SELECT cancellation_policy->>'summary' s FROM booking_items WHERE booking_id = $1 AND kind = 'room' LIMIT 1`, [b.id], t))?.s;
      await enqueueGuest(t, b.id, ctx.guest, "booking_confirmed", { ...ctx.data, policy });
      await notifyHotel(t, b, "hotel_new_booking", ctx.data, ctx.property.hotel_email, ctx.property.hotel_whatsapp);
      await notifySuppliers(t, b, "supplier_job_sheet", ctx);
      await audit(t, actor, "booking_confirmed", "booking", b.id, { status: b.status }, { status: "confirmed" });
      return { outcome: "confirmed" as const, bookingId: b.id };
    }

    // The hotel's answer time counts only inside the day window (8 am to 10 pm India time by default).
    const sb = (await getSettings(t)).booking;
    const respondBy = respondDeadline(now, sb.onRequestHours, sb.onRequestDayStart, sb.onRequestDayEnd);
    await q(`UPDATE bookings SET status = 'on_request', respond_by = $2, hold_expires_at = NULL, updated_at = now() WHERE id = $1`, [b.id, respondBy.toISOString()], t);
    const token = await createHotelToken(t, b.id, respondBy);
    const respondByText = respondBy.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
    const link = `${(process.env.NEXT_PUBLIC_SITE_URL ?? "https://wandermate.in").replace(/\/$/, "")}/stays/hotel/respond?token=${token}`;
    await notifyHotel(t, b, "on_request_hotel", { ...ctx.data, respondBy: respondByText, link }, ctx.property.hotel_email, ctx.property.hotel_whatsapp);
    await enqueue(t, { bookingId: b.id, audience: "wandermate", channel: "email", template: "on_request_hotel", recipient: (await getSettings(t)).contacts.opsEmail, data: { ...ctx.data, respondBy: respondByText, link } });
    await enqueueGuest(t, b.id, ctx.guest, "on_request_pending", { ...ctx.data, respondBy: respondByText });
    await audit(t, actor, "booking_on_request", "booking", b.id, { status: b.status }, { status: "on_request", respond_by: respondBy });
    return { outcome: "on_request" as const, bookingId: b.id };
  });
  return result;
}

async function createHotelToken(t: Tx, bookingId: string, expires: Date) {
  const token = randomBytes(24).toString("base64url");
  await q(`INSERT INTO action_tokens (token_hash, booking_id, action, expires_at) VALUES ($1,$2,'hotel_respond',$3)`, [
    sha256(token), bookingId, expires.toISOString(),
  ], t);
  return token;
}

export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

/** Booking behind a hotel accept/decline link, if the link is still valid. */
export async function bookingForHotelToken(token: string) {
  return one<{ booking_id: string; used_at: string | null; expires_at: string }>(
    `SELECT booking_id, used_at, expires_at FROM action_tokens WHERE token_hash = $1 AND action = 'hotel_respond'`,
    [sha256(token)],
  );
}

export async function useHotelToken(token: string) {
  return one<{ booking_id: string }>(
    `UPDATE action_tokens SET used_at = now() WHERE token_hash = $1 AND used_at IS NULL AND expires_at > now() RETURNING booking_id`,
    [sha256(token)],
  );
}

// ---------------------------------------------------------------- on request

/** The hotel (or WanderMate) answers an on-request booking. */
export async function respondOnRequest(bookingId: string, accept: boolean, actor: Actor, now = new Date()) {
  return tx(async (t) => {
    const b = await lockBooking(t, bookingId);
    if (!b || b.status !== "on_request") return { outcome: "not_pending" as const };
    const late = b.respond_by && new Date(b.respond_by) < now;
    const items = await itemsOf(t, b.id);
    const ctx = await context(t, b);
    if (accept && !late) {
      // On-request rooms sit outside the allotment: add them to it and sell them.
      for (const i of items.filter((x) => x.kind === "room")) {
        await q(`UPDATE daily_inventory SET allotment = allotment + $4, sold = sold + $4, updated_at = now() WHERE room_type_id = $1 AND stay_date >= $2 AND stay_date < $3`, [
          i.room_type_id, i.start_date, i.end_date, i.quantity,
        ], t);
      }
      await q(`UPDATE bookings SET status = 'confirmed', confirmed_at = now(), updated_at = now() WHERE id = $1`, [b.id], t);
      await issueInvoices(t, b.id);
      const policy = (await one<{ s: string }>(`SELECT cancellation_policy->>'summary' s FROM booking_items WHERE booking_id = $1 AND kind = 'room' LIMIT 1`, [b.id], t))?.s;
      await enqueueGuest(t, b.id, ctx.guest, "booking_confirmed", { ...ctx.data, policy });
      await notifyHotel(t, b, "hotel_new_booking", ctx.data, ctx.property.hotel_email, ctx.property.hotel_whatsapp);
      await notifySuppliers(t, b, "supplier_job_sheet", ctx);
      await audit(t, actor, "on_request_accepted", "booking", b.id, { status: "on_request" }, { status: "confirmed" });
      return { outcome: "confirmed" as const };
    }
    // Declined, or no answer in time: give back experience places and refund everything.
    await releaseInventory(t, b.id, items.filter((i) => i.kind === "experience"), true);
    const reason = late ? "Hotel did not answer in time" : "Declined by the hotel";
    await q(`UPDATE bookings SET status = 'declined', cancel_reason = $2, cancelled_at = now(), updated_at = now() WHERE id = $1`, [b.id, reason], t);
    if (b.amount_paid > 0) await queueRefund(t, b.id, b.amount_paid - b.amount_refunded, reason, `declined:${b.id}`);
    await enqueueGuest(t, b.id, ctx.guest, "booking_declined", { ...ctx.data, refund: b.amount_paid - b.amount_refunded });
    await audit(t, actor, late ? "on_request_expired" : "on_request_declined", "booking", b.id, { status: "on_request" }, { status: "declined" });
    return { outcome: "declined" as const };
  });
}

/** Decline and refund every on-request booking past its deadline. */
export async function expireOnRequest(now = new Date()) {
  const due = await q<{ id: string }>(`SELECT id FROM bookings WHERE status = 'on_request' AND respond_by < $1`, [now.toISOString()]);
  for (const b of due) await respondOnRequest(b.id, false, system, now);
  return due.length;
}

/** Mark checkouts whose hold lapsed without payment as expired (their rooms are already free). */
export async function expireAbandonedCheckouts(now = new Date()) {
  const rows = await q<{ id: string }>(
    `UPDATE bookings SET status = 'expired', updated_at = now()
      WHERE status = 'pending_payment' AND hold_expires_at < $1::timestamptz - interval '30 minutes'
        AND NOT EXISTS (SELECT 1 FROM payments p WHERE p.booking_id = bookings.id AND p.status = 'captured')
      RETURNING id`,
    [now.toISOString()],
  );
  if (rows.length) {
    await q(`UPDATE inventory_holds SET status = 'released' WHERE booking_id = ANY($1::uuid[]) AND status = 'active'`, [rows.map((r) => r.id)]);
  }
  return rows.length;
}

// ---------------------------------------------------------------- cancellation and refunds

export type CancelBy = "guest" | "wandermate" | "hotel";

export async function cancellationPreview(bookingId: string, now = new Date(), db: Db = pool()) {
  const b = await one<{ status: string; check_in: string; amount_paid: number; amount_refunded: number; check_in_time: string }>(
    `SELECT b.status, b.check_in, b.amount_paid, b.amount_refunded, p.check_in_time::text FROM bookings b JOIN properties p ON p.id = b.property_id WHERE b.id = $1`,
    [bookingId],
    db,
  );
  if (!b) return null;
  const items = await q<{ total: number; cancellation_policy: PolicySnapshot }>(`SELECT total, cancellation_policy FROM booking_items WHERE booking_id = $1`, [bookingId], db);
  const paid = b.amount_paid - b.amount_refunded;
  // On-request bookings the hotel has not yet confirmed are refunded in full.
  const priced = items.map((i) => ({ total: i.total, policy: i.cancellation_policy }));
  return cancellationOutcome(priced, paid, b.check_in, b.check_in_time, now, b.status === "on_request");
}

/**
 * Cancel a booking. Guest cancellations follow the snapshotted policy; hotel or
 * WanderMate cancellations refund in full. Inventory goes back on sale.
 */
export async function cancelBooking(bookingId: string, by: CancelBy, reason: string, actor: Actor, now = new Date()) {
  return tx(async (t) => {
    const b = await lockBooking(t, bookingId);
    if (!b) return { outcome: "not_found" as const };
    if (!["confirmed", "on_request", "pending_payment"].includes(b.status)) return { outcome: "not_cancellable" as const, status: b.status };
    if (by === "guest" && b.status === "confirmed" && checkInMoment(b.check_in, "23:59") < now) return { outcome: "not_cancellable" as const, status: "past" };

    const items = await itemsOf(t, b.id);
    const checkInTime = (await one<{ t: string }>(`SELECT check_in_time::text t FROM properties WHERE id = $1`, [b.property_id], t))!.t;
    const paid = b.amount_paid - b.amount_refunded;
    const full = by !== "guest" || b.status === "on_request" || b.status === "pending_payment";
    const priced = items.map((i) => ({ total: i.total, policy: i.cancellation_policy }));
    const outcome = cancellationOutcome(priced, paid, b.check_in, checkInTime, now, full);

    // Confirmed rooms were sold; on-request rooms were never added; experiences were sold once paid.
    if (b.status === "confirmed") await releaseInventory(t, b.id, items, true);
    else if (b.status === "on_request") await releaseInventory(t, b.id, items.filter((i) => i.kind === "experience"), true);
    else await releaseInventory(t, b.id, [], false);

    const status = by === "guest" ? "cancelled_by_guest" : by === "hotel" ? "cancelled_by_hotel" : "cancelled_by_wandermate";
    await q(`UPDATE bookings SET status = $2, cancel_reason = $3, cancelled_at = now(), updated_at = now() WHERE id = $1`, [b.id, status, reason], t);
    if (outcome.refund > 0) await queueRefund(t, b.id, outcome.refund, reason || "Cancellation", `cancel:${b.id}`);
    if (b.status === "confirmed") await issueCreditNote(t, b.id, outcome.creditValue, `Cancellation: ${reason || status}`);

    const ctx = await context(t, b);
    await enqueueGuest(t, b.id, ctx.guest, "booking_cancelled", { ...ctx.data, refund: outcome.refund });
    if (b.status === "confirmed") await notifyHotel(t, b, "hotel_cancellation", ctx.data, ctx.property.hotel_email, ctx.property.hotel_whatsapp);
    if (b.status === "confirmed" || b.status === "checked_in") await notifySuppliers(t, b, "supplier_cancellation", ctx);
    await audit(t, actor, "booking_cancelled", "booking", b.id, { status: b.status }, { status, ...outcome, reason });
    return { outcome: "cancelled" as const, ...outcome };
  });
}

/**
 * Record refunds owed, spread over the booking's captured payments (latest
 * first). The gateway call happens after commit, in processRefunds().
 */
export async function queueRefund(t: Tx, bookingId: string, amount: number, reason: string, key: string) {
  if (amount <= 0) return;
  const payments = await q<{ id: string; amount: number; refunded: number }>(
    `SELECT p.id, p.amount, coalesce((SELECT sum(r.amount) FROM refunds r WHERE r.payment_id = p.id AND r.status <> 'failed'), 0)::bigint refunded
       FROM payments p WHERE p.booking_id = $1 AND p.status = 'captured' ORDER BY p.captured_at DESC`,
    [bookingId],
    t,
  );
  let left = amount;
  for (const p of payments) {
    const take = Math.min(left, p.amount - p.refunded);
    if (take <= 0) continue;
    const inserted = await one(
      `INSERT INTO refunds (booking_id, payment_id, amount, reason, idempotency_key) VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (idempotency_key) DO NOTHING RETURNING id`,
      [bookingId, p.id, take, reason, `${key}:${p.id}`],
      t,
    );
    if (inserted) {
      await q(`UPDATE bookings SET amount_refunded = amount_refunded + $2, updated_at = now() WHERE id = $1`, [bookingId, take], t);
      left -= take;
    }
    if (left <= 0) break;
  }
}

/** Send pending refunds to the gateway. Checks the gateway first so a retry never refunds twice. */
export async function processRefunds(limit = 20) {
  const pending = await q<{ id: string; booking_id: string; amount: number; gateway_payment_id: string; gateway: string }>(
    `SELECT r.id, r.booking_id, r.amount, p.gateway_payment_id, p.gateway FROM refunds r JOIN payments p ON p.id = r.payment_id
      WHERE r.status = 'pending' AND r.gateway_refund_id IS NULL ORDER BY r.created_at LIMIT $1`,
    [limit],
  );
  for (const r of pending) {
    try {
      let refundId: string;
      if (r.gateway === "fake") {
        refundId = `fake_rfnd_${r.id.slice(0, 8)}`;
      } else {
        const existing = (await razorpay.listRefunds(r.gateway_payment_id)).items.find((x) => x.notes?.refund_id === r.id);
        refundId = existing?.id ?? (await razorpay.refund(r.gateway_payment_id, r.amount, { refund_id: r.id, booking_id: r.booking_id })).id;
      }
      await tx(async (t) => {
        await q(`UPDATE refunds SET gateway_refund_id = $2, status = 'processed', processed_at = now() WHERE id = $1`, [r.id, refundId], t);
        const b = await one<BookingRow>(`SELECT * FROM bookings WHERE id = $1`, [r.booking_id], t);
        const g = await one<{ email: string; mobile: string }>(`SELECT email, mobile FROM guests WHERE id = $1`, [b!.guest_id], t);
        await enqueueGuest(t, r.booking_id, g!, "refund_issued", { code: b!.code, amount: r.amount }, `refund:${r.id}`);
        await audit(t, system, "refund_processed", "booking", r.booking_id, undefined, { refund: r.id, gateway_refund_id: refundId, amount: r.amount });
      });
    } catch (e) {
      await q(`UPDATE refunds SET error = $2 WHERE id = $1`, [r.id, (e as Error).message]);
    }
  }
  return pending.length;
}

// ---------------------------------------------------------------- guest-facing reads

export async function findBookingForGuest(code: string, email: string) {
  return one<{ id: string }>(
    `SELECT b.id FROM bookings b JOIN guests g ON g.id = b.guest_id WHERE b.code = upper($1) AND g.email = lower($2) AND g.erased_at IS NULL`,
    [code.trim(), email.trim()],
  );
}

export async function bookingDetail(id: string, db: Db = pool()) {
  const b = await one<
    BookingRow & {
      property_name: string;
      property_slug: string;
      city_slug: string;
      address: string;
      check_in_time: string;
      check_out_time: string;
      guest_name: string;
      guest_email: string;
      guest_mobile: string;
      nationality: string;
      marketing_opt_in: boolean;
      taxable_total: number;
      tax_total: number;
      price_snapshot: Quote;
      cancel_reason: string | null;
      created_at: string;
      hold_expires_at: string | null;
    }
  >(
    `SELECT b.*, p.name property_name, p.slug property_slug, c.slug city_slug, p.address, p.check_in_time::text, p.check_out_time::text,
            g.name guest_name, g.email guest_email, g.mobile guest_mobile, g.nationality, g.marketing_opt_in
       FROM bookings b JOIN properties p ON p.id = b.property_id JOIN cities c ON c.id = b.city_id JOIN guests g ON g.id = b.guest_id
      WHERE b.id = $1`,
    [id],
    db,
  );
  if (!b) return null;
  const items = await q<{ kind: string; description: string; taxable: number; tax: number; total: number; start_date: string; cancellation_policy: PolicySnapshot }>(
    `SELECT kind, description, taxable, tax, total, start_date, cancellation_policy FROM booking_items WHERE booking_id = $1 ORDER BY kind DESC, start_date`,
    [id],
    db,
  );
  const documents = await q<{ id: string; kind: string; number: string; total: number; issued_at: string }>(
    `SELECT id, kind, number, total, issued_at FROM tax_documents WHERE booking_id = $1 AND kind <> 'commission_invoice' ORDER BY issued_at`,
    [id],
    db,
  );
  const refunds = await q<{ amount: number; status: string; created_at: string; processed_at: string | null }>(
    `SELECT amount, status, created_at, processed_at FROM refunds WHERE booking_id = $1 ORDER BY created_at`,
    [id],
    db,
  );
  return { ...b, items, documents, refunds };
}

// ---------------------------------------------------------------- consent

/**
 * Give or withdraw marketing consent from the manage-booking page, as easily
 * as it was given. Applies to every guest record with the same email, and is
 * recorded with the wording version, like the original choice.
 */
export async function setMarketingConsent(bookingId: string, granted: boolean, actor: Actor & { userAgent?: string | null }) {
  return tx(async (t) => {
    const g = await one<{ email: string }>(`SELECT g.email FROM bookings b JOIN guests g ON g.id = b.guest_id WHERE b.id = $1 AND g.erased_at IS NULL`, [bookingId], t);
    if (!g) return 0;
    const rows = await q<{ id: string }>(`UPDATE guests SET marketing_opt_in = $2 WHERE lower(email) = lower($1) AND erased_at IS NULL RETURNING id`, [g.email, granted], t);
    for (const r of rows) {
      await q(
        `INSERT INTO consent_records (guest_id, booking_id, purpose, granted, text_version, method, ip, user_agent)
         VALUES ($1, $2, 'marketing', $3, $4, 'manage_booking', $5, $6)`,
        [r.id, bookingId, granted, consentText.marketing, actor.ip ?? null, actor.userAgent ?? null],
        t,
      );
    }
    await audit(t, actor, granted ? "marketing_consent_given" : "marketing_consent_withdrawn", "booking", bookingId);
    return rows.length;
  });
}
