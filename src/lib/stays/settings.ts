/*
 * Settings WanderMate changes in the admin panel (Settings), not in code: the
 * booking rules the brief left to WanderMate, GST rates to settle with the CA,
 * reference exchange rates, the grievance officer and the support contacts.
 *
 * The code holds the defaults (the decisions locked in on 17 Dec 2026). Older
 * environment variables still override a default, and a saved setting
 * overrides both. Settings are read through a short cache, so a change reaches
 * every server within a minute.
 */

import { site } from "@/lib/content";

import { type Actor, audit } from "./audit";
import { type Db, one, pool, q } from "./db";
import type { PolicyTier } from "./quote";

const int = (name: string, fallback: number) => {
  const v = process.env[name];
  const n = v ? Number.parseInt(v, 10) : Number.NaN;
  return Number.isFinite(n) ? n : fallback;
};

export type StaysSettings = {
  booking: {
    /** Minutes rooms are held while the guest pays. */
    holdMinutes: number;
    /** Hotel's time to answer an on-request booking, counted only inside the day window (India time). */
    onRequestHours: number;
    onRequestDayStart: number;
    onRequestDayEnd: number;
    /** Arrival reminder, days before check-in. */
    reminderDaysBefore: number;
    /** The one pre-arrival add-on suggestion goes this many days before arrival. */
    addonTipDaysBefore: number;
  };
  payment: {
    /** Share paid at booking when the guest pays an advance. */
    advanceBps: number;
    /** The online balance is due this many days before check-in; bookings made later pay in full. */
    balanceDaysBefore: number;
    /** Offer "30% now, the rest on arrival". */
    payOnArrival: boolean;
  };
  cancellation: {
    /** The standard policy, used by every rate plan without one of its own. */
    standard: PolicyTier[];
    /** Festival bookings: non-refundable, with this many free date changes (subject to availability). */
    festivalFreeDateChanges: number;
  };
  gst: {
    /** [Decide with CA] Default rate for experiences, add-ons and tier components without their own. */
    servicesBps: number;
    /** [Decide with CA] Default rate for transfers. */
    transportBps: number;
  };
  currency: {
    /** Show approximate prices in other currencies, for reference. Guests are always charged in INR. */
    show: boolean;
    /** Rupees per unit of each currency. */
    USD: number;
    GBP: number;
    EUR: number;
    asOf: string;
  };
  contacts: {
    supportEmail: string;
    supportPhone: string;
    supportWhatsapp: string;
    /** Where on-request alerts, change requests and job-sheet copies go. */
    opsEmail: string;
  };
  grievance: {
    name: string;
    designation: string;
    email: string;
    phone: string;
  };
};

export type SettingsGroup = keyof StaysSettings;

export function defaultSettings(): StaysSettings {
  return {
    booking: {
      holdMinutes: int("STAYS_HOLD_MINUTES", 15),
      onRequestHours: int("STAYS_ON_REQUEST_HOURS", 2),
      onRequestDayStart: 8,
      onRequestDayEnd: 22,
      reminderDaysBefore: int("STAYS_REMINDER_DAYS_BEFORE", 2),
      addonTipDaysBefore: 7,
    },
    payment: {
      advanceBps: 3000,
      balanceDaysBefore: int("STAYS_BALANCE_DAYS_BEFORE", 14),
      payOnArrival: true,
    },
    cancellation: {
      standard: [
        { days_before: 14, refund_bps: 10_000 },
        { days_before: 7, refund_bps: 5_000 },
      ],
      festivalFreeDateChanges: 1,
    },
    gst: { servicesBps: 1800, transportBps: 500 },
    currency: { show: true, USD: 85, GBP: 108, EUR: 92, asOf: "2026-12-17" },
    contacts: {
      supportEmail: process.env.STAYS_SUPPORT_EMAIL ?? site.email,
      supportPhone: process.env.STAYS_SUPPORT_PHONE ?? site.phoneDisplay,
      supportWhatsapp: process.env.STAYS_SUPPORT_WHATSAPP ?? site.whatsapp,
      opsEmail: process.env.STAYS_OPS_EMAIL ?? site.email,
    },
    grievance: {
      name: process.env.STAYS_GRIEVANCE_OFFICER_NAME ?? "",
      designation: process.env.STAYS_GRIEVANCE_OFFICER_TITLE ?? "Grievance Officer",
      email: process.env.STAYS_GRIEVANCE_EMAIL ?? "",
      phone: process.env.STAYS_GRIEVANCE_PHONE ?? "",
    },
  };
}

const TTL_MS = 30_000;
const g = globalThis as unknown as { __staysSettings?: { at: number; value: StaysSettings } };

/** Current settings: defaults, then saved values. */
export async function getSettings(db: Db = pool()): Promise<StaysSettings> {
  const cached = g.__staysSettings;
  if (cached && Date.now() - cached.at < TTL_MS) return cached.value;
  const value = defaultSettings();
  const rows = await q<{ key: string; value: Record<string, unknown> }>(`SELECT key, value FROM settings`, [], db);
  for (const r of rows) {
    if (r.key in value) Object.assign(value[r.key as SettingsGroup], r.value);
  }
  g.__staysSettings = { at: Date.now(), value };
  return value;
}

/** Forget cached settings (after a save, and in tests). */
export function clearSettingsCache() {
  g.__staysSettings = undefined;
}

export class SettingsError extends Error {}

const intIn = (v: unknown, label: string, min: number, max: number) => {
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isInteger(n) || n < min || n > max) throw new SettingsError(`${label} must be a whole number from ${min} to ${max}.`);
  return n;
};
const bpsFromPercent = (v: unknown, label: string) => {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0 || n > 100) throw new SettingsError(`${label} must be a percentage from 0 to 100.`);
  return Math.round(n * 100);
};
const text = (v: unknown, label: string, max = 200) => {
  const s = String(v ?? "").trim();
  if (s.length > max) throw new SettingsError(`${label} is too long.`);
  return s;
};
const email = (v: unknown, label: string) => {
  const s = text(v, label);
  if (s && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)) throw new SettingsError(`${label} is not an email address.`);
  return s;
};
const rate = (v: unknown, label: string) => {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0 || n > 10_000) throw new SettingsError(`Check the ${label} rate.`);
  return Math.round(n * 100) / 100;
};

/** Check one group from the admin form; values arrive as form strings. */
export function parseGroup(group: SettingsGroup, f: Record<string, string>): StaysSettings[SettingsGroup] {
  switch (group) {
    case "booking": {
      const start = intIn(f.onRequestDayStart, "Window opens at", 0, 23);
      const end = intIn(f.onRequestDayEnd, "Window closes at", 1, 24);
      if (end <= start) throw new SettingsError("The answer window must close after it opens.");
      return {
        holdMinutes: intIn(f.holdMinutes, "Hold time", 5, 60),
        onRequestHours: intIn(f.onRequestHours, "Hotel answer time", 1, 24),
        onRequestDayStart: start,
        onRequestDayEnd: end,
        reminderDaysBefore: intIn(f.reminderDaysBefore, "Arrival reminder", 1, 14),
        addonTipDaysBefore: intIn(f.addonTipDaysBefore, "Add-on suggestion", 2, 30),
      };
    }
    case "payment":
      return {
        advanceBps: bpsFromPercent(f.advancePercent, "Advance"),
        balanceDaysBefore: intIn(f.balanceDaysBefore, "Balance due", 1, 60),
        payOnArrival: f.payOnArrival === "on",
      };
    case "cancellation": {
      const fullDays = intIn(f.fullRefundDays, "Free cancellation", 1, 90);
      const partDays = intIn(f.partRefundDays, "Partial refund until", 0, 90);
      if (partDays >= fullDays) throw new SettingsError("The partial-refund cut-off must be closer to arrival than free cancellation.");
      const partBps = bpsFromPercent(f.partRefundPercent, "Partial refund");
      const standard: PolicyTier[] = [{ days_before: fullDays, refund_bps: 10_000 }];
      if (partBps > 0) standard.push({ days_before: partDays, refund_bps: partBps });
      return { standard, festivalFreeDateChanges: intIn(f.festivalFreeDateChanges, "Free date changes", 0, 3) };
    }
    case "gst":
      return { servicesBps: bpsFromPercent(f.servicesPercent, "Services GST"), transportBps: bpsFromPercent(f.transportPercent, "Transfers GST") };
    case "currency":
      return {
        show: f.show === "on",
        USD: rate(f.USD, "USD"),
        GBP: rate(f.GBP, "GBP"),
        EUR: rate(f.EUR, "EUR"),
        asOf: /^\d{4}-\d{2}-\d{2}$/.test(f.asOf ?? "") ? f.asOf : new Date().toISOString().slice(0, 10),
      };
    case "contacts":
      return {
        supportEmail: email(f.supportEmail, "Support email"),
        supportPhone: text(f.supportPhone, "Support phone", 40),
        supportWhatsapp: text(f.supportWhatsapp, "Support WhatsApp", 20).replace(/[^0-9]/g, ""),
        opsEmail: email(f.opsEmail, "Operations email"),
      };
    case "grievance":
      return {
        name: text(f.name, "Name", 120),
        designation: text(f.designation, "Designation", 120),
        email: email(f.email, "Grievance email"),
        phone: text(f.phone, "Grievance phone", 40),
      };
  }
}

/** Save one group, audited with the values before and after. */
export async function saveGroup(group: SettingsGroup, value: StaysSettings[SettingsGroup], actor: Actor) {
  const before = (await getSettings())[group];
  await one(
    `INSERT INTO settings (key, value, updated_at, updated_by) VALUES ($1, $2, now(), $3)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now(), updated_by = EXCLUDED.updated_by
     RETURNING key`,
    [group, JSON.stringify(value), actor.type === "admin" ? actor.id : null],
  );
  await audit(pool(), actor, "settings_changed", "settings", null, { [group]: before }, { [group]: value });
  clearSettingsCache();
}

// ---------------------------------------------------------------- festival dates

export type FestivalDate = { id: string; city_id: string; city: string; name: string; starts_on: string; ends_on: string; sample_data: boolean };

export const listFestivals = (db: Db = pool()) =>
  q<FestivalDate>(
    `SELECT f.id, f.city_id, c.name city, f.name, f.starts_on, f.ends_on, f.sample_data
       FROM festival_dates f JOIN cities c ON c.id = f.city_id ORDER BY f.starts_on`,
    [],
    db,
  );

/** Festival periods touching any night of a stay. */
export async function festivalsForStay(db: Db, cityId: string, checkIn: string, checkOut: string) {
  return q<{ name: string }>(
    `SELECT name FROM festival_dates WHERE city_id = $1 AND starts_on < $3 AND ends_on >= $2 ORDER BY starts_on`,
    [cityId, checkIn, checkOut],
    db,
  );
}

export async function addFestival(f: { cityId: string; name: string; startsOn: string; endsOn: string }, actor: Actor) {
  if (!f.name.trim()) throw new SettingsError("Name the festival.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.startsOn) || !/^\d{4}-\d{2}-\d{2}$/.test(f.endsOn) || f.endsOn < f.startsOn) {
    throw new SettingsError("Check the festival dates.");
  }
  const row = await one<{ id: string }>(
    `INSERT INTO festival_dates (city_id, name, starts_on, ends_on) VALUES ($1,$2,$3,$4) RETURNING id`,
    [f.cityId, f.name.trim().slice(0, 120), f.startsOn, f.endsOn],
  );
  await audit(pool(), actor, "festival_added", "festival_date", row!.id, undefined, f);
}

export async function removeFestival(id: string, actor: Actor) {
  const row = await one(`DELETE FROM festival_dates WHERE id = $1 RETURNING name, starts_on, ends_on`, [id]);
  if (row) await audit(pool(), actor, "festival_removed", "festival_date", id, row);
}
