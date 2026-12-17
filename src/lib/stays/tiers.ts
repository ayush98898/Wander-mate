/*
 * Tiers: every hotel is sold as Stay, Stay & Experience or Stay Signature. A
 * tier includes everything in the tiers below it, plus the hotel's signature
 * moment. Its price is the room plus its components, each priced, taxed and
 * capacity-checked on its own service date.
 */

import { type Db, one, q } from "./db";
import { addDays, nightsBetween, type Paise, taxOn } from "./money";
import { type ComponentInfo, componentUnits, QuoteError } from "./quote";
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
  let sigRow: TierComponentRow | null = null;
  if (signature?.component_id) {
    const c = await one<Omit<TierComponentRow, "quantity" | "day_offset" | "level">>(
      `SELECT id component_id, slug, name, description, kind, price_unit, price, net_cost, gst_bps, hsn_sac, capacity_per_day, supplier_id, active
         FROM tier_components WHERE id = $1`,
      [signature.component_id],
      db,
    );
    if (c) sigRow = { ...c, quantity: 1, day_offset: 0, level: "stay" };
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

/**
 * Refuse a tier whose components are full on their service dates. With
 * `lock`, the component rows are locked first so two checkouts for the last
 * boat queue up.
 */
export async function checkComponentCapacity(
  db: Db,
  wants: { componentId: string; name: string; date: string; units: number; capacity: number | null }[],
  opts: { lock?: boolean; excludeBookingId?: string } = {},
) {
  const limited = wants.filter((w) => w.capacity !== null);
  if (!limited.length) return;
  const ids = [...new Set(limited.map((w) => w.componentId))].sort();
  if (opts.lock) await q(`SELECT 1 FROM tier_components WHERE id = ANY($1::uuid[]) ORDER BY id FOR UPDATE`, [ids], db);
  const used = await q<{ component_id: string; start_date: string; units: number }>(
    `SELECT i.component_id, i.start_date, sum(i.quantity)::int units
       FROM booking_items i JOIN bookings b ON b.id = i.booking_id
      WHERE i.component_id = ANY($1::uuid[]) AND (${LIVE}) AND ($2::uuid IS NULL OR b.id <> $2::uuid)
      GROUP BY i.component_id, i.start_date`,
    [ids, opts.excludeBookingId ?? null],
    db,
  );
  const demand = new Map<string, number>();
  for (const w of limited) {
    const key = `${w.componentId}|${w.date}`;
    const want = (demand.get(key) ?? 0) + w.units;
    demand.set(key, want);
    const taken = used.find((u) => u.component_id === w.componentId && u.start_date === w.date)?.units ?? 0;
    if (taken + want > w.capacity!) throw new QuoteError("unavailable", `${w.name} is fully booked on ${w.date}. Choose another tier or other dates.`);
  }
}

/** Tax-inclusive price of a tier's components for two guests, used for "from" prices. */
export function componentsForTwo(t: PropertyTier, s: StaysSettings): Paise {
  return t.components.reduce((a, c) => {
    const taxable = c.price * componentUnits(c.price_unit, 2, c.quantity);
    return a + taxable + taxOn(taxable, componentGst(c, s));
  }, 0);
}
