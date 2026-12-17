/*
 * Read-side queries for the guest pages. "From" prices are tax-inclusive and
 * are real prices: the lowest bookable night in the coming months.
 */

import { staysConfig } from "./config";
import { type Db, one, pool, q } from "./db";
import { accommodationGstBps, addDays, nightsBetween, taxOn, todayIST } from "./money";
import { fleetLines, planFleet, type PolicySnapshot, standardPolicy } from "./quote";
import { getSettings } from "./settings";
import { componentsForTwo, propertyTiers, type SignatureMoment, type TierLevel } from "./tiers";

export type Media = { type: "image" | "video"; src: string; alt: string; poster?: string };
export type Faq = { q: string; a: string };

export { MEAL_PLANS, STAY_TYPES, TRIP_PURPOSES } from "./labels";

export type City = {
  id: string;
  slug: string;
  name: string;
  state: string;
  intro: string;
  hero_image: string | null;
  hero_video: string | null;
  seo_title: string | null;
  seo_description: string | null;
  area_guide: { title: string; body: string }[];
  faqs: Faq[];
};

/** Sample rows are shown only where they may be booked (dev and staging). */
const visible = (alias: string, param: number) => `${alias}.status = 'active' AND (${alias}.sample_data = false OR $${param}::boolean)`;

export async function activeCities(db: Db = pool()) {
  return q<City>(`SELECT * FROM cities WHERE active ORDER BY sort, name`, [], db);
}

export async function cityBySlug(slug: string, db: Db = pool()) {
  return one<City>(`SELECT * FROM cities WHERE slug = $1 AND active`, [slug], db);
}

export type PropertyCard = {
  id: string;
  slug: string;
  city_slug: string;
  name: string;
  type: string;
  tagline: string;
  area: string | null;
  trip_purposes: string[];
  best_for: string[];
  media: Media[];
  sponsored: boolean;
  sample_data: boolean;
  star_category: number | null;
  from_price: number | null;
};

/** Lowest tax-inclusive price per night for each property over the next 120 days. */
export async function propertiesInCity(cityId: string, filters: { type?: string; purpose?: string } = {}, db: Db = pool()) {
  const today = todayIST();
  const rows = await q<Omit<PropertyCard, "from_price"> & { min_taxable: number | null }>(
    `SELECT p.id, p.slug, c.slug city_slug, p.name, p.type, p.tagline, p.area, p.trip_purposes, p.best_for, p.media, p.sponsored,
            p.sample_data, p.star_category,
            (SELECT min(dr.selling_price) FROM daily_rates dr
               JOIN rate_plans rp ON rp.id = dr.rate_plan_id AND rp.active
               JOIN room_types rt ON rt.id = rp.room_type_id AND rt.active
               JOIN daily_inventory di ON di.room_type_id = rt.id AND di.stay_date = dr.stay_date
              WHERE rt.property_id = p.id AND dr.stay_date BETWEEN $2 AND $3
                AND NOT di.stop_sell AND di.mode <> 'closed') AS min_taxable
       FROM properties p JOIN cities c ON c.id = p.city_id
      WHERE p.city_id = $1 AND ${visible("p", 4)}
        AND ($5::text IS NULL OR p.type = $5) AND ($6::text IS NULL OR $6 = ANY(p.trip_purposes))
      ORDER BY p.sort, p.name`,
    [cityId, today, addDays(today, 120), staysConfig.allowSample, filters.type ?? null, filters.purpose ?? null],
    db,
  );
  return rows.map(({ min_taxable, ...r }) => ({
    ...r,
    from_price: min_taxable === null ? null : min_taxable + taxOn(min_taxable, accommodationGstBps(min_taxable)),
  }));
}

export type RoomTypeDetail = {
  id: string;
  slug: string;
  name: string;
  description: string;
  base_occupancy: number;
  max_adults: number;
  max_children: number;
  max_occupancy: number;
  bed_type: string | null;
  size_sqm: number | null;
  view: string | null;
  amenities: string[];
  media: Media[];
  plans: {
    id: string;
    name: string;
    meal_plan: string;
    payment_rule: "full" | "advance";
    advance_bps: number | null;
    on_request_allowed: boolean;
    policy: PolicySnapshot;
  }[];
};

export type PropertyDetail = PropertyCard & {
  description: string;
  room_to_ask_for: string | null;
  address: string;
  lat: number | null;
  lng: number | null;
  check_in_time: string;
  check_out_time: string;
  house_rules: string[];
  accessibility_notes: string[];
  amenities: string[];
  walking_times: { place: string; minutes: number; mode: string }[];
  faqs: Faq[];
  seo_title: string | null;
  seo_description: string | null;
  city_name: string;
  city_id: string;
  rooms: RoomTypeDetail[];
  /** The three tiers, Stay first. Costs and suppliers are left out: this goes to the browser. */
  tiers: PublicTier[];
  signature: Pick<SignatureMoment, "name" | "description"> | null;
};

export type PublicTier = {
  id: string;
  level: TierLevel;
  name: string;
  tagline: string;
  /** One night for two, room and everything in the tier, taxes included. */
  from_price: number | null;
  includes: { name: string; description: string }[];
  /** Names of what this tier adds to the one below. */
  adds: string[];
};

export async function propertyBySlug(citySlug: string, slug: string, db: Db = pool()): Promise<PropertyDetail | null> {
  const p = await one<Omit<PropertyDetail, "rooms" | "from_price">>(
    `SELECT p.*, p.check_in_time::text, p.check_out_time::text, c.slug city_slug, c.name city_name, c.id city_id
       FROM properties p JOIN cities c ON c.id = p.city_id
      WHERE c.slug = $1 AND p.slug = $2 AND c.active AND ${visible("p", 3)}`,
    [citySlug, slug, staysConfig.allowSample],
    db,
  );
  if (!p) return null;
  const rooms = await q<Omit<RoomTypeDetail, "plans">>(
    `SELECT id, slug, name, description, base_occupancy, max_adults, max_children, max_occupancy, bed_type, size_sqm, view, amenities, media
       FROM room_types WHERE property_id = $1 AND active ORDER BY sort, name`,
    [p.id],
    db,
  );
  const plans = await q<RoomTypeDetail["plans"][number] & { room_type_id: string }>(
    `SELECT rp.id, rp.room_type_id, rp.name, rp.meal_plan, rp.payment_rule, rp.advance_bps, rp.on_request_allowed,
            CASE WHEN cp.id IS NULL THEN NULL ELSE json_build_object('name', cp.name, 'summary', cp.summary, 'non_refundable', cp.non_refundable,
              'tiers', cp.tiers, 'free_date_changes', cp.free_date_changes) END policy
       FROM rate_plans rp LEFT JOIN cancellation_policies cp ON cp.id = rp.cancellation_policy_id
      WHERE rp.active AND rp.room_type_id = ANY($1::uuid[]) ORDER BY rp.sort`,
    [rooms.map((r) => r.id)],
    db,
  );
  const cards = await propertiesInCity(p.city_id, {}, db);
  const settings = await getSettings(db);
  const std = standardPolicy(settings.cancellation.standard);
  const from_price = cards.find((c) => c.id === p.id)?.from_price ?? null;
  const { tiers, signature } = await propertyTiers(db, p.id);
  return {
    ...p,
    from_price,
    signature: signature ? { name: signature.name, description: signature.description } : null,
    tiers: tiers.map((t) => ({
      id: t.id,
      level: t.level,
      name: t.name,
      tagline: t.tagline,
      from_price: from_price === null ? null : from_price + componentsForTwo(t, settings),
      includes: t.components.map((c) => ({
        name: c.name,
        description: c.price_unit === "vehicle" ? `${c.description} Boat or car sized to your party.`.trim() : c.description,
      })),
      adds: t.adds.map((c) => c.name),
    })),
    rooms: rooms.map((r) => ({ ...r, plans: plans.filter((x) => x.room_type_id === r.id).map((x) => ({ ...x, policy: x.policy ?? std })) })),
  };
}

export type PackageCard = {
  id: string;
  slug: string;
  city_slug: string;
  name: string;
  tagline: string;
  nights: number;
  festival: boolean;
  trip_purposes: string[];
  media: Media[];
  property_name: string;
  sample_data: boolean;
  from_price_couple: number | null;
};

export type PackageDetail = PackageCard & {
  description: string;
  itinerary: { day: number; title: string; body: string }[];
  inclusions: string[];
  exclusions: string[];
  property_slug: string;
  property_id: string;
  check_in_time: string;
  seo_title: string | null;
  seo_description: string | null;
  room_rate_plan_id: string;
  room: { name: string; max_adults: number; max_children: number; max_occupancy: number };
  policy: PolicySnapshot;
};

/**
 * Lowest tax-inclusive price for two adults in one room over the next 120 days,
 * counting only arrival dates on which every night is open.
 */
async function packageFromPrice(packageId: string, nights: number, db: Db): Promise<number | null> {
  const today = todayIST();
  const end = addDays(today, 120 + nights);
  const room = await one<{ rate_plan_id: string; room_type_id: string }>(
    `SELECT pc.rate_plan_id, rp.room_type_id FROM package_components pc JOIN rate_plans rp ON rp.id = pc.rate_plan_id
      WHERE pc.package_id = $1 AND pc.kind = 'room' LIMIT 1`,
    [packageId],
    db,
  );
  if (!room) return null;
  const nightsRows = await q<{ stay_date: string; price: number | null; open: boolean }>(
    `SELECT di.stay_date, dr.selling_price price, (NOT di.stop_sell AND di.mode <> 'closed' AND dr.selling_price IS NOT NULL) open
       FROM daily_inventory di LEFT JOIN daily_rates dr ON dr.rate_plan_id = $2 AND dr.stay_date = di.stay_date
      WHERE di.room_type_id = $1 AND di.stay_date BETWEEN $3 AND $4 ORDER BY di.stay_date`,
    [room.room_type_id, room.rate_plan_id, today, end],
    db,
  );
  const exps = await q<{ id: string; price: number; gst_bps: number; per_guest: boolean; price_unit: string }>(
    `SELECT e.id, e.price, e.gst_bps, pc.per_guest, e.price_unit FROM package_components pc JOIN experiences e ON e.id = pc.experience_id
      WHERE pc.package_id = $1 AND pc.kind = 'experience'`,
    [packageId],
    db,
  );
  const vehicleIds = exps.filter((e) => e.price_unit === "vehicle").map((e) => e.id);
  const options = vehicleIds.length
    ? await q<{ experience_id: string; id: string; name: string; seats: number; price: number; net_cost: number }>(
        `SELECT experience_id, id, name, seats, price, net_cost FROM price_options WHERE experience_id = ANY($1::uuid[]) AND active`,
        [vehicleIds],
        db,
      )
    : [];
  const expTotal = exps.reduce((a, e) => {
    if (e.price_unit === "vehicle") {
      // The boat or car for two guests.
      const fleet = planFleet(
        options.filter((o) => o.experience_id === e.id).map((o) => ({ id: o.id, name: o.name, seats: o.seats, price: o.price, netCost: o.net_cost, perDay: null })),
        2,
      );
      return a + (fleet ? fleetLines(fleet, "", e.gst_bps).reduce((t, l) => t + l.taxable + l.tax, 0) : 0);
    }
    const qty = e.price_unit === "booking" ? 1 : e.per_guest ? 2 : 1;
    const taxable = e.price * qty;
    return a + taxable + taxOn(taxable, e.gst_bps);
  }, 0);
  let best: number | null = null;
  for (let i = 0; i + nights <= nightsRows.length; i++) {
    const window = nightsRows.slice(i, i + nights);
    if (window.some((n) => !n.open) || nightsBetween(window[0].stay_date, window[window.length - 1].stay_date) !== nights - 1) continue;
    const rooms = window.reduce((a, n) => a + n.price! + taxOn(n.price!, accommodationGstBps(n.price!)), 0);
    const total = rooms + expTotal;
    if (best === null || total < best) best = total;
  }
  return best;
}

export async function packagesInCity(cityId: string, db: Db = pool()): Promise<PackageCard[]> {
  const rows = await q<Omit<PackageCard, "from_price_couple">>(
    `SELECT pk.id, pk.slug, c.slug city_slug, pk.name, pk.tagline, pk.nights, pk.festival, pk.trip_purposes, pk.media,
            p.name property_name, pk.sample_data
       FROM packages pk JOIN cities c ON c.id = pk.city_id JOIN properties p ON p.id = pk.property_id
      WHERE pk.city_id = $1 AND ${visible("pk", 2)} AND p.status = 'active'
      ORDER BY pk.sort, pk.name`,
    [cityId, staysConfig.allowSample],
    db,
  );
  return Promise.all(rows.map(async (r) => ({ ...r, from_price_couple: await packageFromPrice(r.id, r.nights, db) })));
}

export async function allPackages(db: Db = pool()) {
  const cities = await activeCities(db);
  return (await Promise.all(cities.map((c) => packagesInCity(c.id, db)))).flat();
}

export async function allProperties(db: Db = pool()) {
  const cities = await activeCities(db);
  return (await Promise.all(cities.map((c) => propertiesInCity(c.id, {}, db)))).flat();
}

export async function packageBySlug(citySlug: string, slug: string, db: Db = pool()): Promise<PackageDetail | null> {
  const p = await one<Omit<PackageDetail, "from_price_couple" | "room" | "policy" | "room_rate_plan_id">>(
    `SELECT pk.*, c.slug city_slug, p.name property_name, p.slug property_slug, p.id property_id, p.check_in_time::text
       FROM packages pk JOIN cities c ON c.id = pk.city_id JOIN properties p ON p.id = pk.property_id
      WHERE c.slug = $1 AND pk.slug = $2 AND c.active AND ${visible("pk", 3)} AND p.status = 'active'`,
    [citySlug, slug, staysConfig.allowSample],
    db,
  );
  if (!p) return null;
  const room = await one<{ rate_plan_id: string; name: string; max_adults: number; max_children: number; max_occupancy: number; policy: PolicySnapshot }>(
    `SELECT pc.rate_plan_id, rt.name, rt.max_adults, rt.max_children, rt.max_occupancy,
            CASE WHEN cp.id IS NULL THEN NULL ELSE json_build_object('name', cp.name, 'summary', cp.summary, 'non_refundable', cp.non_refundable,
              'tiers', cp.tiers, 'free_date_changes', cp.free_date_changes) END policy
       FROM package_components pc JOIN rate_plans rp ON rp.id = pc.rate_plan_id JOIN room_types rt ON rt.id = rp.room_type_id
       LEFT JOIN cancellation_policies cp ON cp.id = rp.cancellation_policy_id
      WHERE pc.package_id = $1 AND pc.kind = 'room' LIMIT 1`,
    [p.id],
    db,
  );
  if (!room) return null;
  return {
    ...p,
    room_rate_plan_id: room.rate_plan_id,
    room: { name: room.name, max_adults: room.max_adults, max_children: room.max_children, max_occupancy: room.max_occupancy },
    policy: room.policy ?? standardPolicy((await getSettings(db)).cancellation.standard),
    from_price_couple: await packageFromPrice(p.id, p.nights, db),
  };
}

/** Experience slots with places left during a stay, for add-ons at checkout. */
export async function addOnSlots(cityId: string, from: string, to: string, db: Db = pool()) {
  return q<{
    slot_id: string;
    experience_id: string;
    slug: string;
    name: string;
    description: string;
    slot_date: string;
    start_time: string;
    price_unit: "person" | "couple" | "booking" | "hour" | "vehicle";
    price: number;
    gst_bps: number;
    left: number;
    media: Media[];
  }>(
    `SELECT es.id slot_id, e.id experience_id, e.slug, e.name, e.description, es.slot_date, es.start_time::text, e.price_unit, e.price, e.gst_bps,
            greatest(0, es.capacity - es.sold - (SELECT coalesce(sum(h.quantity),0)::int FROM inventory_holds h
                  WHERE h.slot_id = es.id AND h.status = 'active' AND h.expires_at > now())) AS left, e.media
       FROM experience_slots es JOIN experiences e ON e.id = es.experience_id
      WHERE e.city_id = $1 AND e.active AND NOT es.stop_sell AND es.slot_date BETWEEN $2 AND $3
      ORDER BY e.sort, es.slot_date, es.start_time`,
    [cityId, from, to],
    db,
  );
}
