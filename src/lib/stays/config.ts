/*
 * Curated Stays switches and fixed limits. Booking rules WanderMate changes
 * itself (payment, cancellation, hold time, contacts) are in settings.ts and
 * the admin Settings page.
 */

import { legalEntity } from "@/lib/content";

import { isSelfServePreview } from "./env";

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
  /** Longest stay that can be booked online. */
  maxNights: 30,
  /** Furthest ahead a stay can be booked. */
  maxDaysAhead: 400,
  maxRooms: 4,
};

/** WanderMate as a supplier on tax invoices: the registered LLP (environment variables override, e.g. for a test entity). */
export function wandermateSupplier() {
  return {
    legal_name: process.env.WM_LEGAL_NAME ?? legalEntity.name,
    address: process.env.WM_REGISTERED_ADDRESS ?? legalEntity.address,
    gstin: process.env.WM_GSTIN ?? legalEntity.gstin,
    state_code: process.env.WM_STATE_CODE ?? legalEntity.stateCode,
  };
}

/** Versions of the wording guests accept, recorded with each consent. */
export const consentText = {
  bookingTerms: "booking-terms-2026-12-draft",
  marketing: "marketing-2026-12-draft",
};
