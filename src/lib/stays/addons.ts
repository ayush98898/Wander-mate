/*
 * Add-ons: the extras a guest can add at checkout or later from Manage
 * booking, in three groups. Never pre-selected. Each slot has a capacity, a
 * cut-off before it starts and its own cancellation terms. Only slots inside
 * the stay are offered; after check-in, only those marked for during the stay.
 */

import { type Db, q } from "./db";
import { type Media } from "./catalog";
import { addOnPolicy, type AddOnUnit, describeFleet, type ExperienceInfo, fleetLines, placesFor, planFleet, priceExperience, QuoteError, type QuoteItem, slotStart, sum, type VehicleOption } from "./quote";
import { taxOn } from "./money";

export const ADDON_GROUPS = ["essentials", "premium", "luxury"] as const;
export type AddOnGroup = (typeof ADDON_GROUPS)[number];
export const GROUP_NAMES: Record<AddOnGroup, string> = { essentials: "Essentials", premium: "Premium", luxury: "Luxury" };
export const ADDON_UNITS = ["person", "couple", "booking", "hour", "vehicle"] as const satisfies readonly AddOnUnit[];
export const UNIT_LABEL: Record<AddOnUnit, string> = {
  person: "per person",
  couple: "per couple",
  booking: "per booking",
  hour: "per hour",
  vehicle: "per boat or car, sized to the party",
};

export type SlotRow = {
  slot_id: string;
  experience_id: string;
  city_id: string;
  slug: string;
  name: string;
  description: string;
  slot_date: string;
  start_time: string;
  capacity: number;
  sold: number;
  held: number;
  stop_sell: boolean;
  price_unit: AddOnUnit;
  price: number;
  net_cost: number;
  gst_bps: number;
  hsn_sac: string;
  active: boolean;
  addon_group: AddOnGroup;
  cutoff_hours: number;
  during_stay: boolean;
  free_cancel_hours: number;
  non_refundable: boolean;
  supplier_id: string | null;
  same_as_component_id: string | null;
  media: Media[];
  /** For add-ons priced per vehicle: the sizes of boat or car, smallest first. */
  options: VehicleOption[];
};

const SLOT_SELECT = `
  SELECT es.id slot_id, e.id experience_id, e.city_id, e.slug, e.name, e.description, es.slot_date, es.start_time::text, es.capacity, es.sold, es.stop_sell,
         e.price_unit, e.price, e.net_cost, e.gst_bps, e.hsn_sac, e.active, e.addon_group, e.cutoff_hours, e.during_stay,
         e.free_cancel_hours, e.non_refundable, e.supplier_id, e.same_as_component_id, e.media,
         (SELECT coalesce(sum(h.quantity),0)::int FROM inventory_holds h
           WHERE h.slot_id = es.id AND h.status = 'active' AND h.expires_at > now()
             AND ($2::uuid IS NULL OR h.booking_id <> $2::uuid)) AS held
    FROM experience_slots es JOIN experiences e ON e.id = es.experience_id`;

/** Slots by id. With `lock`, the slot rows are locked first (in id order) so two buyers of the last place queue up. */
export async function loadSlots(db: Db, slotIds: string[], opts: { lock?: boolean; excludeBookingId?: string } = {}) {
  if (!slotIds.length) return new Map<string, SlotRow>();
  if (opts.lock) await q(`SELECT 1 FROM experience_slots WHERE id = ANY($1::uuid[]) ORDER BY id FOR UPDATE`, [slotIds], db);
  const rows = await q<SlotRow>(`${SLOT_SELECT} WHERE es.id = ANY($1::uuid[]) ORDER BY es.id`, [slotIds, opts.excludeBookingId ?? null], db);
  await withOptions(db, rows);
  return new Map(rows.map((r) => [r.slot_id, r]));
}

/** Attach each add-on's active vehicle options. */
async function withOptions(db: Db, rows: SlotRow[]) {
  const ids = [...new Set(rows.filter((r) => r.price_unit === "vehicle").map((r) => r.experience_id))];
  const opts = ids.length
    ? await q<{ experience_id: string; id: string; name: string; seats: number; price: number; net_cost: number }>(
        `SELECT experience_id, id, name, seats, price, net_cost FROM price_options WHERE experience_id = ANY($1::uuid[]) AND active ORDER BY seats, sort, name`,
        [ids],
        db,
      )
    : [];
  for (const r of rows) {
    r.options = opts
      .filter((o) => o.experience_id === r.experience_id)
      .map((o) => ({ id: o.id, name: o.name, seats: o.seats, price: o.price, netCost: o.net_cost, perDay: null }));
  }
}

/**
 * The boats or cars an add-on needs for the party, within the vehicles still
 * free in its slot (`free`). Null if they can't be found.
 */
export function addOnFleet(s: Pick<SlotRow, "options">, guests: number, free: number) {
  const fleet = planFleet(s.options, guests, {}, Math.max(0, free));
  return fleet?.length ? fleet : null;
}

/** How many units a guest may buy: one per booking, up to one per guest, per couple, or up to 12 hours. */
export function maxUnits(unit: AddOnUnit, guests: number) {
  return unit === "booking" || unit === "vehicle" ? 1 : unit === "person" ? guests : unit === "couple" ? Math.ceil(guests / 2) : 12;
}

/** The units a party buys by default when it picks an add-on. */
export const defaultUnits = (unit: AddOnUnit, guests: number) => (unit === "hour" ? 1 : maxUnits(unit, guests));

export type SaleContext = {
  checkIn: string;
  checkOut: string;
  guests: number;
  now: Date;
  /** The guest has checked in: only during-stay add-ons can be added. */
  stayStarted?: boolean;
};

/** Why this slot can't be sold now, or null if it can. Capacity is checked separately. */
export function closedReason(s: SlotRow, c: SaleContext): string | null {
  if (!s.active || s.stop_sell) return `${s.name} is not available then.`;
  if (s.slot_date < c.checkIn || s.slot_date > c.checkOut) return `${s.name} must be during your stay.`;
  if (c.stayStarted && !s.during_stay) return `${s.name} can only be added before you arrive.`;
  const closes = slotStart(s.slot_date, s.start_time).getTime() - s.cutoff_hours * 3_600_000;
  if (c.now.getTime() >= closes) {
    return s.cutoff_hours ? `${s.name} closes ${s.cutoff_hours} hours before it starts.` : `${s.name} has already started.`;
  }
  return null;
}

/**
 * Price `quantity` units of a slot after checking it is open and has room.
 * `alreadyWanted` is what this request takes from the same slot before this.
 */
export function priceAddOn(s: SlotRow, quantity: number, c: SaleContext, alreadyWanted = 0, enforce = true): QuoteItem {
  if (enforce) {
    const closed = closedReason(s, c);
    if (closed) throw new QuoteError("unavailable", closed);
  }
  const units = s.price_unit === "booking" || s.price_unit === "vehicle" ? 1 : quantity;
  if (enforce && (!Number.isInteger(units) || units < 1 || units > maxUnits(s.price_unit, c.guests))) {
    throw new QuoteError("bad_request", `Check the number for ${s.name}.`);
  }
  const free = s.stop_sell ? 0 : s.capacity - s.sold - s.held - alreadyWanted;
  // Boats and cars: the whole party is seated, in as many vehicles as it takes.
  const fleet = s.price_unit === "vehicle" ? addOnFleet(s, c.guests, free) : undefined;
  if (s.price_unit === "vehicle" ? !fleet : free < placesFor(s.price_unit, units)) {
    throw new QuoteError(
      "unavailable",
      s.price_unit === "vehicle" && s.options.length === 0
        ? `${s.name} has no boat or car set up yet.`
        : `${s.name} is full at ${s.start_time.slice(0, 5)} on ${s.slot_date}${s.price_unit === "vehicle" ? ` for ${c.guests} guests` : ""}.`,
    );
  }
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
    supplierId: s.supplier_id,
    fleet: fleet ?? undefined,
  };
  return priceExperience(info, units, addOnPolicy(s, s.slot_date, s.start_time));
}

export type AddOnOffer = {
  slot_id: string;
  experience_id: string;
  slug: string;
  name: string;
  description: string;
  group: AddOnGroup;
  slot_date: string;
  start_time: string;
  price_unit: AddOnUnit;
  /** Per unit; for boats and cars, for the whole party. */
  priceInclTax: number;
  /** For boats and cars: what the party gets, e.g. "1 × Motor boat (up to 10 guests)". */
  fleet: string | null;
  left: number;
  max: number;
  terms: string;
  media: Media[];
};

/**
 * What can be added to a stay right now: open, with places left, in the
 * stay's dates, and not already included in the booking's tier.
 */
export async function addOnOffers(
  db: Db,
  cityId: string,
  c: SaleContext & { includedComponentIds?: string[]; excludeBookingId?: string },
): Promise<AddOnOffer[]> {
  const rows = await q<SlotRow>(
    `${SLOT_SELECT} WHERE e.city_id = $1::uuid AND es.slot_date BETWEEN $3 AND $4 ORDER BY e.addon_group, e.sort, es.slot_date, es.start_time`,
    [cityId, c.excludeBookingId ?? null, c.checkIn, c.checkOut],
    db,
  );
  await withOptions(db, rows);
  const included = new Set(c.includedComponentIds ?? []);
  return rows
    .filter((s) => !closedReason(s, c) && !(s.same_as_component_id && included.has(s.same_as_component_id)))
    .map((s) => {
      const left = Math.max(0, s.capacity - s.sold - s.held);
      const fleet = s.price_unit === "vehicle" ? addOnFleet(s, c.guests, left) : null;
      return { s, left, fleet };
    })
    .filter(({ s, left, fleet }) => (s.price_unit === "vehicle" ? fleet !== null : left >= 1))
    .map(({ s, left, fleet }) => ({
      slot_id: s.slot_id,
      experience_id: s.experience_id,
      slug: s.slug,
      name: s.name,
      description: s.description,
      group: s.addon_group,
      slot_date: s.slot_date,
      start_time: s.start_time,
      price_unit: s.price_unit,
      priceInclTax: fleet ? sum(fleetLines(fleet, s.slot_date, s.gst_bps).map((l) => l.taxable + l.tax)) : s.price + taxOn(s.price, s.gst_bps),
      fleet: fleet ? describeFleet(fleet.map((f) => ({ option_id: f.option.id, name: f.option.name, seats: f.option.seats, count: f.count }))) : null,
      left,
      max: s.price_unit === "hour" ? maxUnits("hour", c.guests) : Math.min(left, maxUnits(s.price_unit, c.guests)),
      terms: addOnPolicy(s, s.slot_date, s.start_time).summary,
      media: s.media,
    }));
}
