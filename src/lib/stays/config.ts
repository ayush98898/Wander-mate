/*
 * Curated Stays settings. Every [Decide] item in the brief is a setting here with
 * a sensible default, so WanderMate can change it in Vercel without a code change.
 */

import { isSelfServePreview } from "./env";

const int = (name: string, fallback: number) => {
  const v = process.env[name];
  const n = v ? Number.parseInt(v, 10) : Number.NaN;
  return Number.isFinite(n) ? n : fallback;
};

export const staysConfig = {
  /** The whole section (pages, API, menu link) is off unless STAYS_ENABLED=1, or a Vercel preview with a database. */
  get enabled() {
    return process.env.STAYS_ENABLED === "1" || isSelfServePreview();
  },
  /** Allow sample (seed) properties to be booked. Never on in production; on by default in previews. */
  get allowSample() {
    if (process.env.VERCEL_ENV === "production") return false;
    return process.env.STAYS_ALLOW_SAMPLE === "1" || (isSelfServePreview() && process.env.STAYS_ALLOW_SAMPLE !== "0");
  },
  /** [Decide] Minutes a room is held while the guest pays. */
  get holdMinutes() {
    return int("STAYS_HOLD_MINUTES", 15);
  },
  /** [Decide] Hours a hotel has to answer an on-request booking before it is declined and refunded. */
  get onRequestHours() {
    return int("STAYS_ON_REQUEST_HOURS", 2);
  },
  /** [Decide] Balance on advance bookings is due this many days before check-in. */
  get balanceDaysBefore() {
    return int("STAYS_BALANCE_DAYS_BEFORE", 14);
  },
  /** Reminder before arrival, days before check-in. */
  get reminderDaysBefore() {
    return int("STAYS_REMINDER_DAYS_BEFORE", 2);
  },
  /** Longest stay that can be booked online. */
  maxNights: 30,
  /** Furthest ahead a stay can be booked. */
  maxDaysAhead: 400,
  maxRooms: 4,
};

/**
 * WanderMate as a supplier on tax invoices. Set these in the environment; the
 * placeholders make an unconfigured invoice obvious.
 */
export function wandermateSupplier() {
  return {
    legal_name: process.env.WM_LEGAL_NAME ?? "WanderMate [legal name not set]",
    address:
      process.env.WM_REGISTERED_ADDRESS ??
      "First Floor, B27/92-13, Durgakund Road, Jawahar Nagar Colony, Bhelupur, Varanasi, Uttar Pradesh 221005, India",
    gstin: process.env.WM_GSTIN ?? "[GSTIN not set]",
    state_code: process.env.WM_STATE_CODE ?? "09",
  };
}

/** Versions of the wording guests accept, recorded with each consent. */
export const consentText = {
  bookingTerms: "booking-terms-2026-12-draft",
  marketing: "marketing-2026-12-draft",
};
