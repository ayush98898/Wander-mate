/*
 * Admin: the sizes of boat or car behind a part or add-on priced per vehicle.
 * Entered one per line as
 *
 *   Name | guests it takes | price ₹ before GST | our cost ₹ | how many a day
 *
 * e.g. "Private motor boat | 10 | 5800 | 4000 | 3". The last column is
 * optional (empty: no limit) and is only used for tier parts; an add-on's
 * slot places count its boats or cars instead. A size left out is paused,
 * not deleted, so bookings already made keep their record of it.
 */

import { AdminError } from "./admin";
import { type Db, pool, q, type Tx } from "./db";

export type VehicleOptionInput = { name: string; seats: number; price: number; netCost: number; perDay: number | null };
export type Owner = { componentId: string } | { experienceId: string };

const money = (v: string, label: string, line: number) => {
  const n = Number(v.replace(/[₹,\s]/g, ""));
  if (!Number.isFinite(n) || n < 0) throw new AdminError(`Line ${line}: check the ${label}.`);
  return Math.round(n * 100);
};

/** Parse the text box. Blank lines are skipped. */
export function parseVehicleOptions(text: string): VehicleOptionInput[] {
  const out: VehicleOptionInput[] = [];
  text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .forEach((l, i) => {
      if (!l) return;
      const line = i + 1;
      const [name = "", seats = "", price = "", cost = "", perDay = ""] = l.split("|").map((x) => x.trim());
      if (!name || name.length > 80) throw new AdminError(`Line ${line}: give the boat or car a name (up to 80 characters).`);
      const n = Number(seats);
      if (!Number.isInteger(n) || n < 1 || n > 60) throw new AdminError(`Line ${line}: guests must be a whole number from 1 to 60.`);
      const d = perDay === "" ? null : Number(perDay);
      if (d !== null && (!Number.isInteger(d) || d < 1)) throw new AdminError(`Line ${line}: "a day" must be a whole number, or left empty for no limit.`);
      if (out.some((o) => o.name.toLowerCase() === name.toLowerCase())) throw new AdminError(`Line ${line}: ${name} is listed twice.`);
      out.push({ name, seats: n, price: money(price, "price", line), netCost: cost === "" ? 0 : money(cost, "cost", line), perDay: d });
    });
  if (out.length > 8) throw new AdminError("List up to 8 sizes of boat or car.");
  return out;
}

/** The text box for an owner's current (active) sizes. */
export function vehicleOptionsText(rows: { name: string; seats: number; price: number; net_cost: number; per_day: number | null }[]) {
  const r = (p: number) => String(p / 100);
  return rows.map((o) => [o.name, o.seats, r(o.price), r(o.net_cost), o.per_day ?? ""].join(" | ").replace(/ \| $/, "")).join("\n");
}

export type OptionRow = { id: string; component_id: string | null; experience_id: string | null; name: string; seats: number; price: number; net_cost: number; per_day: number | null };

/** Every active size of boat or car, for the admin pages. */
export async function allVehicleOptions(db: Db = pool()) {
  return q<OptionRow>(
    `SELECT id, component_id, experience_id, name, seats, price, net_cost, per_day FROM price_options WHERE active ORDER BY seats, sort, name`,
    [],
    db,
  );
}

/**
 * Replace an owner's sizes: update those with the same name, add new ones,
 * pause the rest. Runs inside the caller's transaction.
 */
export async function saveVehicleOptions(t: Tx, owner: Owner, list: VehicleOptionInput[]) {
  const col = "componentId" in owner ? "component_id" : "experience_id";
  const id = "componentId" in owner ? owner.componentId : owner.experienceId;
  const existing = await q<{ id: string; name: string }>(`SELECT id, name FROM price_options WHERE ${col} = $1`, [id], t);
  const kept = new Set<string>();
  for (const [i, o] of list.entries()) {
    const same = existing.find((e) => e.name.toLowerCase() === o.name.toLowerCase());
    if (same) {
      kept.add(same.id);
      await q(`UPDATE price_options SET name = $2, seats = $3, price = $4, net_cost = $5, per_day = $6, active = true, sort = $7 WHERE id = $1`, [
        same.id, o.name, o.seats, o.price, o.netCost, o.perDay, i,
      ], t);
    } else {
      await q(`INSERT INTO price_options (${col}, name, seats, price, net_cost, per_day, sort) VALUES ($1,$2,$3,$4,$5,$6,$7)`, [
        id, o.name, o.seats, o.price, o.netCost, o.perDay, i,
      ], t);
    }
  }
  const paused = existing.filter((e) => !kept.has(e.id)).map((e) => e.id);
  if (paused.length) await q(`UPDATE price_options SET active = false WHERE id = ANY($1::uuid[])`, [paused], t);
}
