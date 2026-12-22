/*
 * Admin changes to tiers: suppliers, components (cost, price, GST, capacity,
 * supplier), what each tier adds, and each hotel's signature moment. Every
 * change is audited. A change applies to bookings made after it; bookings
 * already made keep the items and prices they were sold with.
 */

import { AdminError } from "./admin";
import { type Actor, audit } from "./audit";
import { saveVehicleOptions, type VehicleOptionInput } from "./vehicles-admin";
import { one, pool, q, tx } from "./db";
import { TIER_LEVELS, type TierLevel } from "./tiers";

export const SUPPLIER_KINDS = ["boat", "transport", "guide", "dining", "photographer", "chef", "hotel", "other"] as const;
export const COMPONENT_KINDS = ["touch", "transfer", "boat", "darshan", "dining", "other"] as const;
export const PRICE_UNITS = ["booking", "person", "couple", "room", "hour", "vehicle"] as const;

const slugOk = (s: string) => /^[a-z0-9-]{2,60}$/.test(s);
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

export type SupplierInput = {
  id?: string;
  cityId: string;
  name: string;
  kind: string;
  contactName: string;
  phone: string;
  whatsapp: string;
  email: string;
  gstin: string;
  notes: string;
  active: boolean;
};

export async function saveSupplier(i: SupplierInput, actor: Actor) {
  const email = i.email.trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new AdminError("Check the supplier's email.");
  const gstin = i.gstin.trim().toUpperCase();
  if (gstin && !/^[0-9]{2}[A-Z0-9]{13}$/.test(gstin)) throw new AdminError("Check the supplier's GSTIN.");
  const v = [
    i.cityId,
    text(i.name, "supplier's name", 120),
    oneOf(i.kind, SUPPLIER_KINDS, "supplier type"),
    text(i.contactName, "contact name", 120, false) || null,
    text(i.phone, "phone", 20, false) || null,
    text(i.whatsapp, "WhatsApp number", 20, false) || null,
    email || null,
    gstin || null,
    text(i.notes, "notes", 1000, false) || null,
    i.active,
  ];
  if (!email && !text(i.whatsapp, "WhatsApp number", 20, false)) throw new AdminError("Give the supplier an email or a WhatsApp number, so job sheets reach them.");
  if (i.id) {
    const before = await one(`SELECT * FROM suppliers WHERE id = $1`, [i.id]);
    if (!before) throw new AdminError("Supplier not found.");
    await q(
      `UPDATE suppliers SET city_id = $2, name = $3, kind = $4, contact_name = $5, phone = $6, whatsapp = $7, email = $8, gstin = $9, notes = $10, active = $11
        WHERE id = $1`,
      [i.id, ...v],
    );
    await audit(pool(), actor, "supplier_updated", "supplier", i.id, before, i);
    return i.id;
  }
  const row = await one<{ id: string }>(
    `INSERT INTO suppliers (city_id, name, kind, contact_name, phone, whatsapp, email, gstin, notes, active) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id`,
    v,
  );
  await audit(pool(), actor, "supplier_added", "supplier", row!.id, undefined, i);
  return row!.id;
}

export type ComponentInput = {
  id?: string;
  cityId: string;
  slug: string;
  name: string;
  description: string;
  kind: string;
  priceUnit: string;
  price: number;
  netCost: number;
  /** undefined: the default rate from Settings. */
  gstBps?: number;
  hsnSac: string;
  capacityPerDay?: number;
  supplierId: string | null;
  active: boolean;
  /** Sizes of boat or car, for components priced per vehicle. */
  vehicles?: VehicleOptionInput[];
};

export async function saveComponent(i: ComponentInput, actor: Actor) {
  if (i.priceUnit === "vehicle") {
    if (!i.vehicles?.length) throw new AdminError("List at least one boat or car: name | guests | price | cost | a day.");
    // The price shown in lists: the smallest boat or car.
    const smallest = [...i.vehicles].sort((a, b) => a.seats - b.seats || a.price - b.price)[0];
    i = { ...i, price: smallest.price, netCost: smallest.netCost };
  }
  if (!slugOk(i.slug)) throw new AdminError("The short name may use a–z, 0–9 and hyphens only.");
  if (!Number.isInteger(i.price) || i.price < 0 || !Number.isInteger(i.netCost) || i.netCost < 0) throw new AdminError("Check the price and cost.");
  if (i.gstBps !== undefined && (i.gstBps < 0 || i.gstBps > 2800)) throw new AdminError("GST must be between 0% and 28%.");
  if (i.capacityPerDay !== undefined && i.capacityPerDay < 1) throw new AdminError("Capacity must be at least 1, or left empty for no limit.");
  if (!/^\d{4,8}$/.test(i.hsnSac)) throw new AdminError("Check the SAC code.");
  if (i.supplierId && !(await one(`SELECT 1 FROM suppliers WHERE id = $1 AND city_id = $2`, [i.supplierId, i.cityId]))) {
    throw new AdminError("Choose a supplier in the same city.");
  }
  const v = [
    i.cityId,
    i.slug,
    text(i.name, "name", 120),
    text(i.description, "description", 600, false),
    oneOf(i.kind, COMPONENT_KINDS, "type"),
    oneOf(i.priceUnit, PRICE_UNITS, "price unit"),
    i.price,
    i.netCost,
    i.gstBps ?? null,
    i.hsnSac,
    i.capacityPerDay ?? null,
    i.supplierId,
    i.active,
  ];
  try {
    if (i.id) {
      const before = await one(`SELECT * FROM tier_components WHERE id = $1`, [i.id]);
      if (!before) throw new AdminError("Component not found.");
      await q(
        `UPDATE tier_components SET city_id = $2, slug = $3, name = $4, description = $5, kind = $6, price_unit = $7, price = $8, net_cost = $9,
                gst_bps = $10, hsn_sac = $11, capacity_per_day = $12, supplier_id = $13, active = $14
          WHERE id = $1`,
        [i.id, ...v],
      );
      if (i.vehicles) await tx((t) => saveVehicleOptions(t, { componentId: i.id! }, i.vehicles!));
      await audit(pool(), actor, "tier_component_updated", "tier_component", i.id, before, i);
      return i.id;
    }
    const row = await one<{ id: string }>(
      `INSERT INTO tier_components (city_id, slug, name, description, kind, price_unit, price, net_cost, gst_bps, hsn_sac, capacity_per_day, supplier_id, active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING id`,
      v,
    );
    if (i.vehicles) await tx((t) => saveVehicleOptions(t, { componentId: row!.id }, i.vehicles!));
    await audit(pool(), actor, "tier_component_added", "tier_component", row!.id, undefined, i);
    return row!.id;
  } catch (e) {
    if ((e as { code?: string }).code === "23505") throw new AdminError("Another component in this city already has that short name.");
    throw e;
  }
}

/** Create or update one of a hotel's three tiers. */
export async function saveTier(i: { propertyId: string; level: string; name: string; tagline: string; active: boolean }, actor: Actor) {
  const level = oneOf(i.level, TIER_LEVELS, "tier") as TierLevel;
  const row = await one<{ id: string }>(
    `INSERT INTO tiers (property_id, level, name, tagline, active) VALUES ($1,$2,$3,$4,$5)
     ON CONFLICT (property_id, level) DO UPDATE SET name = EXCLUDED.name, tagline = EXCLUDED.tagline, active = EXCLUDED.active
     RETURNING id`,
    [i.propertyId, level, text(i.name, "tier name", 60), text(i.tagline, "tagline", 200, false), i.active],
  );
  await audit(pool(), actor, "tier_saved", "tier", row!.id, undefined, i);
  return row!.id;
}

/** Add a component to what a tier adds, or change its quantity and day. */
export async function setTierItem(i: { tierId: string; componentId: string; quantity: number; dayOffset: number }, actor: Actor) {
  if (!Number.isInteger(i.quantity) || i.quantity < 1 || i.quantity > 20) throw new AdminError("Quantity must be 1 to 20.");
  if (!Number.isInteger(i.dayOffset) || i.dayOffset < 0 || i.dayOffset > 99) throw new AdminError("Day must be 0 (arrival) to 99 (departure).");
  const ok = await one(
    `SELECT 1 FROM tiers t JOIN properties p ON p.id = t.property_id JOIN tier_components c ON c.city_id = p.city_id WHERE t.id = $1 AND c.id = $2`,
    [i.tierId, i.componentId],
  );
  if (!ok) throw new AdminError("Choose a component from the hotel's city.");
  await q(
    `INSERT INTO tier_items (tier_id, component_id, quantity, day_offset, sort)
     VALUES ($1, $2, $3, $4, (SELECT coalesce(max(sort), 0) + 1 FROM tier_items WHERE tier_id = $1))
     ON CONFLICT (tier_id, component_id) DO UPDATE SET quantity = EXCLUDED.quantity, day_offset = EXCLUDED.day_offset`,
    [i.tierId, i.componentId, i.quantity, i.dayOffset],
  );
  await audit(pool(), actor, "tier_item_set", "tier", i.tierId, undefined, i);
}

export async function removeTierItem(tierId: string, componentId: string, actor: Actor) {
  const row = await one(`DELETE FROM tier_items WHERE tier_id = $1 AND component_id = $2 RETURNING quantity, day_offset`, [tierId, componentId]);
  if (row) await audit(pool(), actor, "tier_item_removed", "tier", tierId, { componentId, ...row });
}

export async function saveSignatureMoment(i: { propertyId: string; name: string; description: string; componentId: string | null }, actor: Actor) {
  if (i.componentId && !(await one(`SELECT 1 FROM tier_components c JOIN properties p ON p.city_id = c.city_id WHERE p.id = $1 AND c.id = $2`, [i.propertyId, i.componentId]))) {
    throw new AdminError("Choose a component from the hotel's city.");
  }
  const before = await one(`SELECT * FROM signature_moments WHERE property_id = $1`, [i.propertyId]);
  await q(
    `INSERT INTO signature_moments (property_id, name, description, component_id) VALUES ($1,$2,$3,$4)
     ON CONFLICT (property_id) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description, component_id = EXCLUDED.component_id`,
    [i.propertyId, text(i.name, "signature moment", 120), text(i.description, "description", 600, false), i.componentId],
  );
  await audit(pool(), actor, "signature_moment_saved", "property", i.propertyId, before ?? undefined, i);
}

/** Everything the admin Tiers page shows. */
export async function tiersOverview() {
  const [suppliers, components, properties, tiers, items, moments] = await Promise.all([
    q<{ id: string; city_id: string; name: string; kind: string; contact_name: string | null; phone: string | null; whatsapp: string | null; email: string | null; gstin: string | null; notes: string | null; active: boolean; sample_data: boolean }>(
      `SELECT id, city_id, name, kind, contact_name, phone, whatsapp, email, gstin, notes, active, sample_data FROM suppliers ORDER BY active DESC, name`,
    ),
    q<{ id: string; city_id: string; slug: string; name: string; description: string; kind: string; price_unit: string; price: number; net_cost: number; gst_bps: number | null; hsn_sac: string; capacity_per_day: number | null; supplier_id: string | null; active: boolean; sample_data: boolean }>(
      `SELECT id, city_id, slug, name, description, kind, price_unit, price::int, net_cost::int, gst_bps, hsn_sac, capacity_per_day, supplier_id, active, sample_data
         FROM tier_components ORDER BY sort, name`,
    ),
    q<{ id: string; name: string; city_id: string; city_name: string; sample_data: boolean }>(
      `SELECT p.id, p.name, p.city_id, c.name city_name, p.sample_data FROM properties p JOIN cities c ON c.id = p.city_id ORDER BY c.name, p.sort, p.name`,
    ),
    q<{ id: string; property_id: string; level: TierLevel; name: string; tagline: string; active: boolean }>(`SELECT id, property_id, level, name, tagline, active FROM tiers`),
    q<{ tier_id: string; component_id: string; quantity: number; day_offset: number }>(`SELECT tier_id, component_id, quantity, day_offset FROM tier_items ORDER BY sort`),
    q<{ property_id: string; name: string; description: string; component_id: string | null }>(`SELECT property_id, name, description, component_id FROM signature_moments`),
  ]);
  return { suppliers, components, properties, tiers, items, moments };
}
