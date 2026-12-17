/*
 * Tiers: every hotel is sold as Stay, Stay & Experience or Stay Signature. A
 * tier includes everything in the tiers below it, plus the hotel's signature
 * moment. Its price is the room plus its components, each priced, taxed and
 * capacity-checked on its own service date.
 */

import { type Db, one, q } from "./db";
import { addDays, nightsBetween, type Paise, taxOn } from "./money";
import { type ComponentInfo, componentUnits, fleetLines, planFleet, QuoteError, sum, type VehicleOption } from "./quote";
import type { StaysSettings } from "./settings";

export const TIER_LEVELS = ["stay", "experience", "signature"] as const;
export type TierLevel = (typeof TIER_LEVELS)[number];

export const TIER_NAMES: Record<TierLevel, string> = {
  stay: "Stay",
  experience: "Stay & Experience",
  signature: "Stay Signature",
};

/** Included in every booking, whatever the tier. */
export const WANDERMATE_TOUCH = [
  "A WanderMate concierge on WhatsApp, before and during your stay",
  "A pre-arrival guide to Kashi",
  "A welcome amenity in your room",
  "A private sunrise boat ride",
  "Help with early check-in or an upgrade, where the hotel can",
  "The hotel's signature moment",
];

export type TierComponentRow = {
  component_id: string;
  slug: string;
  name: string;
  description: string;
  kind: string;
  price_unit: ComponentInfo["priceUnit"];
  price: number;
  net_cost: number;
  gst_bps: number | null;
  hsn_sac: string;
  capacity_per_day: number | null;
  supplier_id: string | null;
  active: boolean;
  quantity: number;
  day_offset: number;
  /** The tier that adds this component (the signature moment belongs to 'stay'). */
  level: TierLevel;
  /** For components priced per vehicle: the sizes of boat or car, smallest first. */
  options: VehicleOption[];
};

export type PropertyTier = {
  id: string;
  level: TierLevel;
  name: string;
  tagline: string;
  /** Everything included, lower tiers' components first. */
  components: TierComponentRow[];
  /** Only what this tier adds to the one below. */
  adds: TierComponentRow[];
};

export type SignatureMoment = { name: string; description: string; component_id: string | null };

const rank = (l: TierLevel) => TIER_LEVELS.indexOf(l);

/** GST for a component: its own rate, else the Settings default for its kind. */
export function componentGst(c: Pick<TierComponentRow, "gst_bps" | "kind">, s: StaysSettings) {
  return c.gst_bps ?? (c.kind === "transfer" ? s.gst.transportBps : s.gst.servicesBps);
}

export function componentInfo(c: TierComponentRow, s: StaysSettings): ComponentInfo {
  return {
    componentId: c.component_id,
    supplierId: c.supplier_id,
    name: c.name,
    kind: c.kind,
    priceUnit: c.price_unit,
    price: c.price,
    netCost: c.net_cost,
    gstBps: componentGst(c, s),
    hsnSac: c.hsn_sac,
  };
}

/** A property's active tiers, each with its full (cumulative) list of components. */
export async function propertyTiers(db: Db, propertyId: string): Promise<{ tiers: PropertyTier[]; signature: SignatureMoment | null }> {
  const tiers = await q<{ id: string; level: TierLevel; name: string; tagline: string }>(
    `SELECT id, level, name, tagline FROM tiers WHERE property_id = $1 AND active`,
    [propertyId],
    db,
  );
  if (!tiers.length) return { tiers: [], signature: null };
  const items = await q<TierComponentRow & { tier_id: string }>(
    `SELECT ti.tier_id, t.level, ti.quantity, ti.day_offset, c.id component_id, c.slug, c.name, c.description, c.kind, c.price_unit,
            c.price, c.net_cost, c.gst_bps, c.hsn_sac, c.capacity_per_day, c.supplier_id, c.active
       FROM tier_items ti JOIN tiers t ON t.id = ti.tier_id JOIN tier_components c ON c.id = ti.component_id
      WHERE t.property_id = $1 AND t.active
      ORDER BY ti.sort, c.sort, c.name`,
    [propertyId],
    db,
  );
  const signature = await one<SignatureMoment>(`SELECT name, description, component_id FROM signature_moments WHERE property_id = $1`, [propertyId], db);
  const options = await componentOptions(db, [...items.map((i) => i.component_id), ...(signature?.component_id ? [signature.component_id] : [])]);
  for (const i of items) i.options = options.get(i.component_id) ?? [];
  let sigRow: TierComponentRow | null = null;
  if (signature?.component_id) {
    const c = await one<Omit<TierComponentRow, "quantity" | "day_offset" | "level" | "options">>(
      `SELECT id component_id, slug, name, description, kind, price_unit, price, net_cost, gst_bps, hsn_sac, capacity_per_day, supplier_id, active
         FROM tier_components WHERE id = $1`,
      [signature.component_id],
      db,
    );
    if (c) sigRow = { ...c, quantity: 1, day_offset: 0, level: "stay", options: options.get(c.component_id) ?? [] };
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const strip = ({ tier_id, ...i }: (typeof items)[number]) => i;
  const sorted = [...tiers].sort((a, b) => rank(a.level) - rank(b.level));
  return {
    signature: signature ?? null,
    tiers: sorted.map((t) => {
      const adds = items.filter((i) => i.tier_id === t.id).map(strip);
      const below = items
        .filter((i) => rank(i.level) < rank(t.level) && sorted.some((x) => x.id === i.tier_id))
        .map(strip)
        .sort((a, b) => rank(a.level) - rank(b.level));
      const components = [...(sigRow ? [sigRow] : []), ...below, ...adds].filter(
        (c, n, all) => all.findIndex((x) => x.component_id === c.component_id) === n,
      );
      return { ...t, adds, components };
    }),
  };
}

/** The day a component is delivered: arrival plus its offset, never after departure. */
export const serviceDate = (checkIn: string, checkOut: string, dayOffset: number) =>
  addDays(checkIn, Math.min(dayOffset, nightsBetween(checkIn, checkOut)));

const LIVE = `b.status IN ('on_request','confirmed','checked_in')
              OR (b.status = 'pending_payment' AND b.hold_expires_at > now())`;

/** Active vehicle options of these components, smallest first. */
export async function componentOptions(db: Db, componentIds: string[]) {
  const out = new Map<string, VehicleOption[]>();
  if (!componentIds.length) return out;
  const rows = await q<{ component_id: string; id: string; name: string; seats: number; price: number; net_cost: number; per_day: number | null }>(
    `SELECT component_id, id, name, seats, price, net_cost, per_day FROM price_options
      WHERE component_id = ANY($1::uuid[]) AND active ORDER BY seats, sort, name`,
    [[...new Set(componentIds)]],
    db,
  );
  for (const r of rows) {
    const list = out.get(r.component_id) ?? [];
    list.push({ id: r.id, name: r.name, seats: r.seats, price: r.price, netCost: r.net_cost, perDay: r.per_day });
    out.set(r.component_id, list);
  }
  return out;
}

/**
 * What live bookings already use: units per component and date (vehicles,
 * for components priced per vehicle), and vehicles per option and date.
 */
async function componentUsage(db: Db, ids: string[], excludeBookingId?: string) {
  const byComponent = new Map<string, number>();
  const byOption = new Map<string, number>();
  if (!ids.length) return { byComponent, byOption };
  const used = await q<{ component_id: string; start_date: string; units: number }>(
    `SELECT i.component_id, i.start_date, sum(i.quantity)::int units
       FROM booking_items i JOIN bookings b ON b.id = i.booking_id
      WHERE i.component_id = ANY($1::uuid[]) AND (${LIVE}) AND ($2::uuid IS NULL OR b.id <> $2::uuid)
      GROUP BY i.component_id, i.start_date`,
    [ids, excludeBookingId ?? null],
    db,
  );
  for (const u of used) byComponent.set(`${u.component_id}|${u.start_date}`, u.units);
  const vehicles = await q<{ option_id: string; start_date: string; n: number }>(
    `SELECT v->>'option_id' option_id, i.start_date, sum((v->>'count')::int)::int n
       FROM booking_items i JOIN bookings b ON b.id = i.booking_id, jsonb_array_elements(i.vehicles) v
      WHERE i.component_id = ANY($1::uuid[]) AND i.vehicles IS NOT NULL AND (${LIVE}) AND ($2::uuid IS NULL OR b.id <> $2::uuid)
      GROUP BY 1, 2`,
    [ids, excludeBookingId ?? null],
    db,
  );
  for (const v of vehicles) byOption.set(`${v.option_id}|${v.start_date}`, v.n);
  return { byComponent, byOption };
}

export type PlannedComponent = { c: TierComponentRow; date: string; units: number; fleet?: { option: VehicleOption; count: number }[] };

/**
 * Size each tier part to the party and check it against what is still free
 * on its date: per-guest, per-couple and per-room parts by their units;
 * boats and cars by the vehicles left of each size (and in all, if the
 * component has a daily capacity). With `lock`, the component rows are
 * locked first so two checkouts for the last boat queue up.
 */
export async function planComponents(
  db: Db,
  wants: { c: TierComponentRow; date: string }[],
  party: { guests: number; rooms: number },
  opts: { lock?: boolean; excludeBookingId?: string } = {},
): Promise<PlannedComponent[]> {
  const ids = [...new Set(wants.map((w) => w.c.component_id))].sort();
  if (opts.lock && ids.length) await q(`SELECT 1 FROM tier_components WHERE id = ANY($1::uuid[]) ORDER BY id FOR UPDATE`, [ids], db);
  const { byComponent, byOption } = await componentUsage(db, ids, opts.excludeBookingId);
  const out: PlannedComponent[] = [];
  for (const { c, date } of wants) {
    const cKey = `${c.component_id}|${date}`;
    const taken = byComponent.get(cKey) ?? 0;
    if (c.price_unit === "vehicle") {
      const left: Record<string, number> = {};
      for (const o of c.options) if (o.perDay !== null) left[o.id] = Math.max(0, o.perDay - (byOption.get(`${o.id}|${date}`) ?? 0));
      const total = c.capacity_per_day === null ? null : Math.max(0, c.capacity_per_day - taken);
      const fleet = planFleet(c.options, party.guests, left, total);
      if (!fleet?.length) {
        throw new QuoteError(
          "unavailable",
          c.options.length
            ? `${c.name}: no boat or car is left for ${party.guests} guests on ${date}. Choose another tier or other dates.`
            : `${c.name} has no boat or car set up yet.`,
        );
      }
      for (const f of fleet) byOption.set(`${f.option.id}|${date}`, (byOption.get(`${f.option.id}|${date}`) ?? 0) + f.count);
      const units = sum(fleet.map((f) => f.count));
      byComponent.set(cKey, taken + units);
      out.push({ c, date, units, fleet });
      continue;
    }
    const units = componentUnits(c.price_unit, party.guests, c.quantity, party.rooms);
    if (c.capacity_per_day !== null && taken + units > c.capacity_per_day) {
      throw new QuoteError("unavailable", `${c.name} is fully booked on ${date}. Choose another tier or other dates.`);
    }
    byComponent.set(cKey, taken + units);
    out.push({ c, date, units });
  }
  return out;
}

/**
 * Re-check parts already priced (an upgrade being paid for) against what is
 * free now. With `lock`, the component rows are locked first.
 */
export async function checkComponentCapacity(
  db: Db,
  wants: { componentId: string; name: string; date: string; units: number; capacity: number | null; vehicles?: { option_id: string; count: number }[] }[],
  opts: { lock?: boolean; excludeBookingId?: string } = {},
) {
  const ids = [...new Set(wants.map((w) => w.componentId))].sort();
  if (!ids.length) return;
  if (opts.lock) await q(`SELECT 1 FROM tier_components WHERE id = ANY($1::uuid[]) ORDER BY id FOR UPDATE`, [ids], db);
  const { byComponent, byOption } = await componentUsage(db, ids, opts.excludeBookingId);
  const limits = new Map(
    (await q<{ id: string; per_day: number | null }>(`SELECT id, per_day FROM price_options WHERE component_id = ANY($1::uuid[])`, [ids], db)).map((o) => [o.id, o.per_day]),
  );
  for (const w of wants) {
    const key = `${w.componentId}|${w.date}`;
    const want = (byComponent.get(key) ?? 0) + w.units;
    byComponent.set(key, want);
    if (w.capacity !== null && want > w.capacity) throw new QuoteError("unavailable", `${w.name} is fully booked on ${w.date}. Choose another tier or other dates.`);
    for (const v of w.vehicles ?? []) {
      const oKey = `${v.option_id}|${w.date}`;
      const n = (byOption.get(oKey) ?? 0) + v.count;
      byOption.set(oKey, n);
      const limit = limits.get(v.option_id);
      if (limit !== undefined && limit !== null && n > limit) throw new QuoteError("unavailable", `${w.name}: that boat or car is no longer free on ${w.date}.`);
    }
  }
}

/** Tax-inclusive price of a tier's components for a party (two guests in one room by default), used for "from" prices. */
export function componentsForParty(t: PropertyTier, s: StaysSettings, guests = 2, rooms = 1): Paise {
  return t.components.reduce((a, c) => {
    const gst = componentGst(c, s);
    if (c.price_unit === "vehicle") {
      return a + sum(fleetLines(planFleet(c.options, guests) ?? [], "", gst).map((l) => l.taxable + l.tax));
    }
    const taxable = c.price * componentUnits(c.price_unit, guests, c.quantity, rooms);
    return a + taxable + taxOn(taxable, gst);
  }, 0);
}

export const componentsForTwo = (t: PropertyTier, s: StaysSettings): Paise => componentsForParty(t, s, 2, 1);
