/*
 * Availability: what can be sold for a stay, and in which mode.
 *
 * Rooms held by unfinished checkouts are counted live from inventory_holds
 * (active and not expired), so a hold lapses on its own when its time is up.
 * Called with `lock`, the inventory rows are locked FOR UPDATE in date order,
 * which serialises any two checkouts competing for the same room and night.
 */

import { type Db, q } from "./db";
import { addDays, nightsBetween } from "./money";
import { type NightRate, type PolicySnapshot, QuoteError, type RoomPlan } from "./quote";

export type Mode = "instant" | "on_request";

export type NightAvailability = {
  date: string;
  allotment: number;
  sold: number;
  held: number;
  free: number;
  stopSell: boolean;
  mode: "auto" | "on_request" | "closed";
  minStay: number;
  closedToArrival: boolean;
  closedToDeparture: boolean;
};

type PlanRow = {
  rate_plan_id: string;
  room_type_id: string;
  property_id: string;
  property_status: string;
  property_sample: boolean;
  room_name: string;
  plan_name: string;
  meal_plan: string;
  base_occupancy: number;
  max_adults: number;
  max_children: number;
  max_occupancy: number;
  gst_mode: "accommodation_slab" | "fixed";
  gst_bps: number | null;
  hsn_sac: string;
  contract_model: "merchant" | "commission";
  commission_bps: number | null;
  payment_rule: "full" | "advance";
  advance_bps: number | null;
  on_request_allowed: boolean;
  plan_active: boolean;
  room_active: boolean;
  policy_name: string;
  policy_summary: string;
  policy_non_refundable: boolean;
  policy_tiers: PolicySnapshot["tiers"];
};

export type LoadedPlan = RoomPlan & { propertyStatus: string; propertySample: boolean; active: boolean };

export async function loadRatePlans(db: Db, ids: string[]): Promise<Map<string, LoadedPlan>> {
  const rows = await q<PlanRow>(
    `SELECT rp.id rate_plan_id, rt.id room_type_id, p.id property_id, p.status property_status, p.sample_data property_sample,
            rt.name room_name, rp.name plan_name, rp.meal_plan, rt.base_occupancy, rt.max_adults, rt.max_children, rt.max_occupancy,
            rp.gst_mode, rp.gst_bps, rp.hsn_sac, p.contract_model, p.commission_bps, rp.payment_rule, rp.advance_bps,
            rp.on_request_allowed, rp.active plan_active, rt.active room_active,
            cp.name policy_name, cp.summary policy_summary, cp.non_refundable policy_non_refundable, cp.tiers policy_tiers
       FROM rate_plans rp
       JOIN room_types rt ON rt.id = rp.room_type_id
       JOIN properties p ON p.id = rt.property_id
       JOIN cancellation_policies cp ON cp.id = rp.cancellation_policy_id
      WHERE rp.id = ANY($1::uuid[])`,
    [ids],
    db,
  );
  return new Map(
    rows.map((r) => [
      r.rate_plan_id,
      {
        ratePlanId: r.rate_plan_id,
        roomTypeId: r.room_type_id,
        propertyId: r.property_id,
        roomName: r.room_name,
        planName: r.plan_name,
        mealPlan: r.meal_plan,
        baseOccupancy: r.base_occupancy,
        maxAdults: r.max_adults,
        maxChildren: r.max_children,
        maxOccupancy: r.max_occupancy,
        gstMode: r.gst_mode,
        gstBps: r.gst_bps,
        hsnSac: r.hsn_sac,
        contractModel: r.contract_model,
        commissionBps: r.commission_bps,
        paymentRule: r.payment_rule,
        advanceBps: r.advance_bps,
        onRequestAllowed: r.on_request_allowed,
        policy: {
          name: r.policy_name,
          summary: r.policy_summary,
          non_refundable: r.policy_non_refundable,
          tiers: r.policy_tiers,
        },
        propertyStatus: r.property_status,
        propertySample: r.property_sample,
        active: r.plan_active && r.room_active,
      },
    ]),
  );
}

/** Inventory for each night of the stay (plus the check-out date, for closed-to-departure). */
export async function roomNights(
  db: Db,
  roomTypeId: string,
  checkIn: string,
  checkOut: string,
  opts: { lock?: boolean; excludeBookingId?: string } = {},
): Promise<{ nights: NightAvailability[]; departure?: NightAvailability }> {
  if (opts.lock) {
    // Lock first, count holds after, in a separate statement. Under READ COMMITTED a
    // statement that waited for a lock still reads other tables (the holds) as they
    // were when it started, so counting in the same statement would miss the holds
    // of the checkout it waited for, and oversell.
    await q(`SELECT 1 FROM daily_inventory WHERE room_type_id = $1 AND stay_date >= $2 AND stay_date <= $3 ORDER BY stay_date FOR UPDATE`, [
      roomTypeId,
      checkIn,
      checkOut,
    ], db);
  }
  const rows = await q<{
    stay_date: string;
    allotment: number;
    sold: number;
    held: number;
    stop_sell: boolean;
    mode: NightAvailability["mode"];
    min_stay: number;
    closed_to_arrival: boolean;
    closed_to_departure: boolean;
  }>(
    `SELECT di.stay_date, di.allotment, di.sold, di.stop_sell, di.mode, di.min_stay, di.closed_to_arrival, di.closed_to_departure,
            (SELECT coalesce(sum(h.quantity), 0)::int FROM inventory_holds h
              WHERE h.room_type_id = di.room_type_id AND h.stay_date = di.stay_date
                AND h.status = 'active' AND h.expires_at > now()
                AND ($4::uuid IS NULL OR h.booking_id <> $4::uuid)) AS held
       FROM daily_inventory di
      WHERE di.room_type_id = $1 AND di.stay_date >= $2 AND di.stay_date <= $3
      ORDER BY di.stay_date`,
    [roomTypeId, checkIn, checkOut, opts.excludeBookingId ?? null],
    db,
  );
  const map = (r: (typeof rows)[number]): NightAvailability => ({
    date: r.stay_date,
    allotment: r.allotment,
    sold: r.sold,
    held: r.held,
    free: Math.max(0, r.allotment - r.sold - r.held),
    stopSell: r.stop_sell,
    mode: r.mode,
    minStay: r.min_stay,
    closedToArrival: r.closed_to_arrival,
    closedToDeparture: r.closed_to_departure,
  });
  return {
    nights: rows.filter((r) => r.stay_date < checkOut).map(map),
    departure: rows.filter((r) => r.stay_date === checkOut).map(map)[0],
  };
}

export type RoomAvailability =
  | { ok: true; mode: Mode; nights: NightAvailability[]; roomsLeft: number }
  | { ok: false; reason: string; code: "closed" | "min_stay" | "arrival" | "departure" | "sold_out" };

/** Decide whether `rooms` rooms can be sold for the stay, and how. */
export function decide(
  nights: NightAvailability[],
  departure: NightAvailability | undefined,
  checkIn: string,
  checkOut: string,
  rooms: number,
  onRequestAllowed: boolean,
): RoomAvailability {
  const n = nightsBetween(checkIn, checkOut);
  if (nights.length !== n) return { ok: false, code: "closed", reason: "Not open for booking on all of these dates." };
  const first = nights[0];
  if (first.closedToArrival) return { ok: false, code: "arrival", reason: `Arrivals are closed on ${checkIn}.` };
  if (departure?.closedToDeparture) return { ok: false, code: "departure", reason: `Departures are closed on ${checkOut}.` };
  if (n < first.minStay) return { ok: false, code: "min_stay", reason: `Minimum stay from ${checkIn} is ${first.minStay} nights.` };
  if (nights.some((x) => x.stopSell || x.mode === "closed")) {
    return { ok: false, code: "closed", reason: "Not available on one or more of these nights." };
  }
  const instant = nights.every((x) => x.mode === "auto" && x.free >= rooms);
  const roomsLeft = Math.min(...nights.map((x) => (x.mode === "auto" ? x.free : 0)));
  if (instant) return { ok: true, mode: "instant", nights, roomsLeft };
  if (onRequestAllowed) return { ok: true, mode: "on_request", nights, roomsLeft };
  return { ok: false, code: "sold_out", reason: "Sold out for these dates." };
}

export async function nightRates(db: Db, ratePlanId: string, checkIn: string, checkOut: string): Promise<NightRate[]> {
  const rows = await q<{ stay_date: string; selling_price: number; net_rate: number; extra_adult: number; extra_child: number }>(
    `SELECT stay_date, selling_price, net_rate, extra_adult, extra_child FROM daily_rates
      WHERE rate_plan_id = $1 AND stay_date >= $2 AND stay_date < $3 ORDER BY stay_date`,
    [ratePlanId, checkIn, checkOut],
    db,
  );
  return rows.map((r) => ({
    date: r.stay_date,
    sellingPrice: r.selling_price,
    netRate: r.net_rate,
    extraAdult: r.extra_adult,
    extraChild: r.extra_child,
  }));
}

/**
 * The "was" price for a stay at base occupancy: for each night, the lowest
 * selling price offered in the 30 days before the current price was set.
 * Returns null unless that is higher than today's price for every night
 * considered, so a "was / now" display is only possible when it is true.
 */
export async function wasPrice(db: Db, ratePlanId: string, checkIn: string, checkOut: string, now = new Date()) {
  const rows = await q<{ stay_date: string; current: number; was: number | null }>(
    `WITH cur AS (
       SELECT DISTINCT ON (stay_date) stay_date, selling_price, recorded_at
         FROM price_history WHERE rate_plan_id = $1 AND stay_date >= $2 AND stay_date < $3
        ORDER BY stay_date, recorded_at DESC, id DESC
     )
     SELECT cur.stay_date, cur.selling_price AS current,
            (SELECT min(ph.selling_price) FROM price_history ph
              WHERE ph.rate_plan_id = $1 AND ph.stay_date = cur.stay_date
                AND ph.recorded_at < cur.recorded_at
                AND (ph.recorded_at >= $4::timestamptz - interval '30 days'
                     OR ph.id = (SELECT p2.id FROM price_history p2
                                  WHERE p2.rate_plan_id = $1 AND p2.stay_date = cur.stay_date
                                    AND p2.recorded_at < $4::timestamptz - interval '30 days'
                                  ORDER BY p2.recorded_at DESC, p2.id DESC LIMIT 1))
            ) AS was
       FROM cur
      WHERE cur.recorded_at >= $4::timestamptz - interval '30 days'
      ORDER BY cur.stay_date`,
    [ratePlanId, checkIn, checkOut, now.toISOString()],
    db,
  );
  const nights = nightsBetween(checkIn, checkOut);
  if (rows.length !== nights || rows.some((r) => r.was === null || r.was <= r.current)) return null;
  return {
    was: rows.reduce((a, r) => a + (r.was ?? 0), 0),
    now: rows.reduce((a, r) => a + r.current, 0),
  };
}

/** Per-day calendar for a room type and rate plan: price, and whether a 1-night stay could start. */
export async function calendar(db: Db, roomTypeId: string, ratePlanId: string, from: string, days: number) {
  const to = addDays(from, days);
  return q<{
    stay_date: string;
    selling_price: number | null;
    free: number;
    closed: boolean;
    on_request: boolean;
    min_stay: number;
    closed_to_arrival: boolean;
  }>(
    `SELECT di.stay_date, dr.selling_price,
            greatest(0, di.allotment - di.sold - (SELECT coalesce(sum(h.quantity),0)::int FROM inventory_holds h
                 WHERE h.room_type_id = di.room_type_id AND h.stay_date = di.stay_date AND h.status = 'active' AND h.expires_at > now())) AS free,
            (di.stop_sell OR di.mode = 'closed' OR dr.selling_price IS NULL) AS closed,
            (di.mode = 'on_request') AS on_request, di.min_stay, di.closed_to_arrival
       FROM daily_inventory di
       LEFT JOIN daily_rates dr ON dr.rate_plan_id = $2 AND dr.stay_date = di.stay_date
      WHERE di.room_type_id = $1 AND di.stay_date >= $3 AND di.stay_date < $4
      ORDER BY di.stay_date`,
    [roomTypeId, ratePlanId, from, to],
    db,
  );
}

export function assertStayDates(checkIn: string, checkOut: string, today: string, maxNights: number, maxDaysAhead: number) {
  if (checkIn < today) throw new QuoteError("dates", "Check-in can't be in the past.");
  if (checkOut <= checkIn) throw new QuoteError("dates", "Check-out must be after check-in.");
  if (nightsBetween(checkIn, checkOut) > maxNights) throw new QuoteError("dates", `Stays online are up to ${maxNights} nights.`);
  if (nightsBetween(today, checkIn) > maxDaysAhead) throw new QuoteError("dates", "Those dates are not open for booking yet.");
}
