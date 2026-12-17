/*
 * Pure helpers for money, GST and dates. No database access, so they run in
 * tests, server code and the browser alike.
 *
 * Money is integer paise. GST rates are basis points (5% = 500).
 */

export type Paise = number;

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const inrExact = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2 });

/** ₹12,500 (whole rupees, for listings). */
export const formatINR = (p: Paise) => inr.format(Math.round(p / 100));
/** ₹12,500.00 (exact, for invoices and payment summaries). */
export const formatINRExact = (p: Paise) => inrExact.format(p / 100);

/** Accommodation slab: value per room per night up to ₹7,500 → 5%, above → 18%. */
export const ACCOMMODATION_SLAB_LIMIT: Paise = 750_000;
export function accommodationGstBps(taxablePerRoomNight: Paise): number {
  return taxablePerRoomNight <= ACCOMMODATION_SLAB_LIMIT ? 500 : 1800;
}

export const taxOn = (taxable: Paise, bps: number): Paise => Math.round((taxable * bps) / 10_000);

export const pct = (bps: number) => `${(bps / 100).toFixed(bps % 100 === 0 ? 0 : 2)}%`;

/** Split a tax amount into CGST + SGST (intra-state) or IGST (inter-state). */
export function splitTax(tax: Paise, intraState: boolean) {
  if (!intraState) return { cgst: 0, sgst: 0, igst: tax };
  const cgst = Math.floor(tax / 2);
  return { cgst, sgst: tax - cgst, igst: 0 };
}

// ---------------------------------------------------------------- dates (YYYY-MM-DD, calendar days)

const DAY = 86_400_000;
const toUtc = (ymd: string) => Date.UTC(+ymd.slice(0, 4), +ymd.slice(5, 7) - 1, +ymd.slice(8, 10));
const fromUtc = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export const isYmd = (s: unknown): s is string =>
  typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && fromUtc(toUtc(s)) === s;
export const addDays = (ymd: string, n: number) => fromUtc(toUtc(ymd) + n * DAY);
export const nightsBetween = (from: string, to: string) => Math.round((toUtc(to) - toUtc(from)) / DAY);
export function eachNight(checkIn: string, checkOut: string): string[] {
  const out: string[] = [];
  for (let d = checkIn; d < checkOut; d = addDays(d, 1)) out.push(d);
  return out;
}

/** Today's date in India. */
export function todayIST(now = new Date()): string {
  return fromUtc(now.getTime() + 5.5 * 3_600_000);
}

/** The moment a stay starts: check-in time on the check-in date, in IST. */
export function checkInMoment(checkIn: string, checkInTime: string): Date {
  return new Date(`${checkIn}T${checkInTime.slice(0, 5)}:00+05:30`);
}

/** Indian financial year label for a moment, e.g. '26-27' for 1 Apr 2026 – 31 Mar 2027. */
export function financialYear(now = new Date()): string {
  const d = todayIST(now);
  const y = +d.slice(0, 4);
  const start = +d.slice(5, 7) >= 4 ? y : y - 1;
  return `${String(start % 100).padStart(2, "0")}-${String((start + 1) % 100).padStart(2, "0")}`;
}

export function formatDate(ymd: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) {
  return new Date(`${ymd}T00:00:00Z`).toLocaleDateString("en-IN", { ...opts, timeZone: "UTC" });
}
