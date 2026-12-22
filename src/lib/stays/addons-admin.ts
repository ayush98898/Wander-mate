/*
 * Admin changes to add-ons: what each one is, how it's sold (group, unit,
 * cut-off, its own cancellation terms, GST, supplier) and its dates, times
 * and places. Every change is audited. Bookings already made keep the price
 * and terms they were sold with.
 */

import { AdminError } from "./admin";
import { ADDON_GROUPS, ADDON_UNITS } from "./addons";
import { type Actor, audit } from "./audit";
import { saveVehicleOptions, type VehicleOptionInput } from "./vehicles-admin";
import { one, pool, q, tx } from "./db";
import { addDays, isYmd, todayIST } from "./money";

const oneOf = <T extends string>(v: string, list: readonly T[], label: string): T => {
  if (!(list as readonly string[]).includes(v)) throw new AdminError(`Choose a ${label}.`);
  return v as T;
};
const text = (v: string, label: string, max: number, required = true) => {
  const t = v.trim();
  if (required && !t) throw new AdminError(`Enter the ${label}.`);
  if (t.length > max) throw new AdminError(`The ${label} is too long.`);
  return t;
};
const hours = (n: number, label: string) => {
  if (!Number.isInteger(n) || n < 0 || n > 720) throw new AdminError(`${label} must be between 0 and 720 hours.`);
  return n;
};

export type AddOnInput = {
  id?: string;
  cityId: string;
  slug: string;
  name: string;
  description: string;
  group: string;
  priceUnit: string;
  price: number;
  netCost: number;
  gstBps: number;
  hsnSac: string;
  durationMinutes?: number;
  cutoffHours: number;
  duringStay: boolean;
  freeCancelHours: number;
  nonRefundable: boolean;
  supplierId: string | null;
  sameAsComponentId: string | null;
  active: boolean;
  /** Sizes of boat or car, for add-ons priced per vehicle. */
  vehicles?: VehicleOptionInput[];
};

export async function saveAddOn(i: AddOnInput, actor: Actor) {
  if (i.priceUnit === "vehicle") {
    if (!i.vehicles?.length) throw new AdminError("List at least one boat or car: name | guests | price | cost | a day.");
    // The price shown in lists: the smallest boat or car.
    const smallest = [...i.vehicles].sort((a, b) => a.seats - b.seats || a.price - b.price)[0];
    i = { ...i, price: smallest.price, netCost: smallest.netCost };
  }
  if (!/^[a-z0-9-]{2,60}$/.test(i.slug)) throw new AdminError("The short name may use a–z, 0–9 and hyphens only.");
  if (!Number.isInteger(i.price) || i.price < 0 || !Number.isInteger(i.netCost) || i.netCost < 0) throw new AdminError("Check the price and cost.");
  if (!Number.isInteger(i.gstBps) || i.gstBps < 0 || i.gstBps > 2800) throw new AdminError("GST must be between 0% and 28%.");
  if (!/^\d{4,8}$/.test(i.hsnSac)) throw new AdminError("Check the SAC code.");
  if (i.durationMinutes !== undefined && (i.durationMinutes < 15 || i.durationMinutes > 24 * 60)) throw new AdminError("Check the duration.");
  if (i.supplierId && !(await one(`SELECT 1 FROM suppliers WHERE id = $1 AND city_id = $2`, [i.supplierId, i.cityId]))) {
    throw new AdminError("Choose a supplier in the same city.");
  }
  if (i.sameAsComponentId && !(await one(`SELECT 1 FROM tier_components WHERE id = $1 AND city_id = $2`, [i.sameAsComponentId, i.cityId]))) {
    throw new AdminError("Choose a tier component in the same city.");
  }
  const v = [
    i.cityId,
    i.slug,
    text(i.name, "name", 120),
    text(i.description, "description", 600, false),
    oneOf(i.group, ADDON_GROUPS, "group"),
    oneOf(i.priceUnit, ADDON_UNITS, "price unit"),
    i.price,
    i.netCost,
    i.gstBps,
    i.hsnSac,
    i.durationMinutes ?? null,
    hours(i.cutoffHours, "The cut-off"),
    i.duringStay,
    hours(i.freeCancelHours, "Free cancellation"),
    i.nonRefundable,
    i.supplierId,
    i.sameAsComponentId,
    i.active,
  ];
  try {
    if (i.id) {
      const before = await one(`SELECT * FROM experiences WHERE id = $1`, [i.id]);
      if (!before) throw new AdminError("Add-on not found.");
      await q(
        `UPDATE experiences SET city_id = $2, slug = $3, name = $4, description = $5, addon_group = $6, price_unit = $7, price = $8, net_cost = $9,
                gst_bps = $10, hsn_sac = $11, duration_minutes = $12, cutoff_hours = $13, during_stay = $14, free_cancel_hours = $15,
                non_refundable = $16, supplier_id = $17, same_as_component_id = $18, active = $19
          WHERE id = $1`,
        [i.id, ...v],
      );
      if (i.vehicles) await tx((t) => saveVehicleOptions(t, { experienceId: i.id! }, i.vehicles!));
      await audit(pool(), actor, "addon_updated", "experience", i.id, before, i);
      return i.id;
    }
    const row = await one<{ id: string }>(
      `INSERT INTO experiences (city_id, slug, name, description, addon_group, price_unit, price, net_cost, gst_bps, hsn_sac, duration_minutes,
                                cutoff_hours, during_stay, free_cancel_hours, non_refundable, supplier_id, same_as_component_id, active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18) RETURNING id`,
      v,
    );
    if (i.vehicles) await tx((t) => saveVehicleOptions(t, { experienceId: row!.id }, i.vehicles!));
    await audit(pool(), actor, "addon_added", "experience", row!.id, undefined, i);
    return row!.id;
  } catch (e) {
    if ((e as { code?: string }).code === "23505") throw new AdminError("Another add-on in this city already has that short name.");
    throw e;
  }
}

/**
 * Open (or change the places of) an add-on's slots: each listed time on each
 * date in the range. Places never go below what is already sold.
 */
export async function setSlots(i: { experienceId: string; from: string; to: string; times: string[]; capacity: number }, actor: Actor) {
  if (!isYmd(i.from) || !isYmd(i.to) || i.to < i.from) throw new AdminError("Check the dates.");
  if (i.from < todayIST()) throw new AdminError("Dates must be today or later.");
  if (addDays(i.from, 366) < i.to) throw new AdminError("Set up to a year at a time.");
  const times = [...new Set(i.times.map((t) => t.trim()).filter(Boolean))];
  if (!times.length || times.length > 12 || times.some((t) => !/^([01]\d|2[0-3]):[0-5]\d$/.test(t))) throw new AdminError("Enter start times as HH:MM, separated by commas.");
  if (!Number.isInteger(i.capacity) || i.capacity < 0 || i.capacity > 500) throw new AdminError("Places must be between 0 and 500.");
  if (!(await one(`SELECT 1 FROM experiences WHERE id = $1`, [i.experienceId]))) throw new AdminError("Add-on not found.");
  const n = await tx(async (t) => {
    const rows = await q<{ id: string }>(
      `INSERT INTO experience_slots (experience_id, slot_date, start_time, capacity)
       SELECT $1, d::date, tm::time, $4 FROM generate_series($2::date, $3::date, interval '1 day') d, unnest($5::text[]) tm
       ON CONFLICT (experience_id, slot_date, start_time) DO UPDATE SET capacity = GREATEST(EXCLUDED.capacity, experience_slots.sold)
       RETURNING id`,
      [i.experienceId, i.from, i.to, i.capacity, times],
      t,
    );
    await audit(t, actor, "addon_slots_set", "experience", i.experienceId, undefined, { ...i, times, slots: rows.length });
    return rows.length;
  });
  return n;
}

/** Stop or restart sales of an add-on on a date range (all times). */
export async function stopSellSlots(i: { experienceId: string; from: string; to: string; stop: boolean }, actor: Actor) {
  if (!isYmd(i.from) || !isYmd(i.to) || i.to < i.from) throw new AdminError("Check the dates.");
  return tx(async (t) => {
    const rows = await q(
      `UPDATE experience_slots SET stop_sell = $4 WHERE experience_id = $1 AND slot_date BETWEEN $2 AND $3 RETURNING id`,
      [i.experienceId, i.from, i.to, i.stop],
      t,
    );
    await audit(t, actor, i.stop ? "addon_stop_sell" : "addon_resume_sell", "experience", i.experienceId, undefined, { ...i, slots: rows.length });
    return rows.length;
  });
}

export async function addOnsOverview(days = 45) {
  const from = todayIST();
  const [addons, slots, suppliers, components] = await Promise.all([
    q<{
      id: string;
      city_id: string;
      city_name: string;
      slug: string;
      name: string;
      description: string;
      addon_group: string;
      price_unit: string;
      price: number;
      net_cost: number;
      gst_bps: number;
      hsn_sac: string;
      duration_minutes: number | null;
      cutoff_hours: number;
      during_stay: boolean;
      free_cancel_hours: number;
      non_refundable: boolean;
      supplier_id: string | null;
      same_as_component_id: string | null;
      active: boolean;
      sample_data: boolean;
    }>(
      `SELECT e.id, e.city_id, c.name city_name, e.slug, e.name, e.description, e.addon_group, e.price_unit, e.price, e.net_cost, e.gst_bps, e.hsn_sac,
              e.duration_minutes, e.cutoff_hours, e.during_stay, e.free_cancel_hours, e.non_refundable, e.supplier_id, e.same_as_component_id,
              e.active, e.sample_data
         FROM experiences e JOIN cities c ON c.id = e.city_id
        ORDER BY CASE e.addon_group WHEN 'essentials' THEN 0 WHEN 'premium' THEN 1 ELSE 2 END, e.sort, e.name`,
    ),
    q<{ experience_id: string; slot_date: string; start_time: string; capacity: number; sold: number; stop_sell: boolean }>(
      `SELECT experience_id, slot_date::text, start_time::text, capacity, sold, stop_sell FROM experience_slots
        WHERE slot_date BETWEEN $1 AND $2 ORDER BY slot_date, start_time`,
      [from, addDays(from, days)],
    ),
    q<{ id: string; city_id: string; name: string }>(`SELECT id, city_id, name FROM suppliers ORDER BY name`),
    q<{ id: string; city_id: string; name: string }>(`SELECT id, city_id, name FROM tier_components ORDER BY name`),
  ]);
  return { addons, slots, suppliers, components, from, to: addDays(from, days) };
}
