/*
 * Shared pieces for the Curated Stays API routes: the on/off switch, errors,
 * rate limits, input checks, the guest's manage-booking link and stripping
 * internal numbers (net cost, commission) out of anything sent to a browser.
 */

import { createHmac, timingSafeEqual } from "node:crypto";

import { CheckoutChanged, type Quote, type QuoteRequest } from "./booking";
import { ExtrasChanged, type ExtrasQuote, type ExtrasRequest } from "./extras";
import { staysConfig } from "./config";
import { one } from "./db";
import { isSelfServePreview, previewSecret } from "./env";
import { isYmd } from "./money";
import { QuoteError, type QuoteItem } from "./quote";
import { razorpayConfigured } from "./razorpay";

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public code = "error",
  ) {
    super(message);
  }
}

export function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

/** Wrap a route handler: off-switch, and errors as JSON a guest can read. */
export function route<A extends unknown[]>(fn: (req: Request, ...rest: A) => Promise<Response>) {
  return async (req: Request, ...rest: A) => {
    if (!staysConfig.enabled) return new Response("Not found", { status: 404 });
    try {
      return await fn(req, ...rest);
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.message, code: e.code }, e.status);
      if (e instanceof CheckoutChanged) return json({ error: e.message, code: "changed", quote: publicQuote(e.quote) }, 409);
      if (e instanceof ExtrasChanged) return json({ error: e.message, code: "changed", quote: publicExtras(e.quote) }, 409);
      if (e instanceof QuoteError) return json({ error: e.message, code: e.code }, e.code === "not_found" ? 404 : 422);
      console.error("[stays]", e);
      return json({ error: "Something went wrong on our side. You have not been charged.", code: "server" }, 500);
    }
  };
}

export function clientIp(req: Request) {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || null;
}

/** Fixed-window limit per key: throws 429 past `max` calls in `windowSeconds`. */
export async function rateLimit(key: string, max: number, windowSeconds: number) {
  const row = await one<{ count: number }>(
    `INSERT INTO rate_limits (key, window_start, count) VALUES ($1, now(), 1)
     ON CONFLICT (key) DO UPDATE SET
       count = CASE WHEN rate_limits.window_start < now() - make_interval(secs => $2) THEN 1 ELSE rate_limits.count + 1 END,
       window_start = CASE WHEN rate_limits.window_start < now() - make_interval(secs => $2) THEN now() ELSE rate_limits.window_start END
     RETURNING count`,
    [key, windowSeconds],
  );
  if ((row?.count ?? 0) > max) throw new HttpError(429, "Too many attempts. Please wait a few minutes and try again.", "rate_limited");
}

export async function body<T>(req: Request): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch {
    throw new HttpError(400, "Invalid request.");
  }
}

const int = (v: unknown, min: number, max: number, name: string) => {
  const n = Number(v);
  if (!Number.isInteger(n) || n < min || n > max) throw new HttpError(400, `Invalid ${name}.`);
  return n;
};
const uuid = (v: unknown, name: string) => {
  if (typeof v !== "string" || !/^[0-9a-f-]{36}$/i.test(v)) throw new HttpError(400, `Invalid ${name}.`);
  return v;
};

/** Validate an add-ons or upgrade request from Manage booking. */
export function parseExtrasRequest(raw: unknown): ExtrasRequest {
  const r = (raw ?? {}) as Record<string, unknown>;
  const addons = Array.isArray(r.addons)
    ? r.addons.slice(0, 12).map((x: Record<string, unknown>) => ({ slotId: uuid(x.slotId, "add-on"), quantity: int(x.quantity, 1, 20, "number") }))
    : [];
  const tierId = r.tierId === undefined || r.tierId === null || r.tierId === "" ? null : uuid(r.tierId, "tier");
  return { addons, tierId };
}

/** Validate a quote request from the browser. */
export function parseQuoteRequest(raw: unknown): QuoteRequest {
  const r = (raw ?? {}) as Record<string, unknown>;
  if (!isYmd(r.checkIn) || !isYmd(r.checkOut)) throw new HttpError(400, "Choose your dates.");
  if (!Array.isArray(r.rooms) || r.rooms.length < 1 || r.rooms.length > 4) throw new HttpError(400, "Choose a room.");
  const rooms = r.rooms.map((x: Record<string, unknown>) => ({
    ratePlanId: uuid(x.ratePlanId, "room"),
    rooms: int(x.rooms, 1, 4, "rooms"),
    adults: int(x.adults, 1, 16, "adults"),
    children: int(x.children ?? 0, 0, 12, "children"),
  }));
  const experiences = Array.isArray(r.experiences)
    ? r.experiences.slice(0, 12).map((x: Record<string, unknown>) => ({ slotId: uuid(x.slotId, "experience"), quantity: int(x.quantity, 1, 20, "guests") }))
    : [];
  const packageSlug = typeof r.packageSlug === "string" && /^[a-z0-9-]{1,80}$/.test(r.packageSlug) ? r.packageSlug : null;
  const citySlug = typeof r.citySlug === "string" && /^[a-z0-9-]{1,40}$/.test(r.citySlug) ? r.citySlug : undefined;
  const paymentOption =
    r.paymentOption === "full" || r.paymentOption === "advance_online" || r.paymentOption === "advance_on_arrival" ? r.paymentOption : undefined;
  const tierId = r.tierId === undefined || r.tierId === null || r.tierId === "" ? null : uuid(r.tierId, "tier");
  return { checkIn: r.checkIn, checkOut: r.checkOut, rooms, experiences, packageSlug, citySlug, paymentOption, tierId };
}

export function str(v: unknown, name: string, max: number, required = true): string {
  if (typeof v !== "string" || (required && !v.trim())) {
    if (!required && (v === undefined || v === null || v === "")) return "";
    throw new HttpError(400, `Please enter ${name}.`);
  }
  const s = v.trim();
  if (s.length > max) throw new HttpError(400, `${name[0].toUpperCase()}${name.slice(1)} is too long.`);
  return s;
}

export const emailOk = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
export const mobileOk = (s: string) => /^\+?[0-9][0-9 -]{6,18}$/.test(s);
export const gstinOk = (s: string) => /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z]Z[0-9A-Z]$/.test(s);

/** What a guest's browser may see of a quote: prices and taxes, never costs or commission. */
export function publicQuote(q: Quote) {
  return {
    checkIn: q.checkIn,
    checkOut: q.checkOut,
    adults: q.adults,
    children: q.children,
    mode: q.mode,
    sample: q.sample,
    checkInTime: q.checkInTime,
    roomsLeft: q.roomsLeft,
    totals: q.totals,
    festivals: q.festivals,
    tier: q.tier,
    items: publicItems(q.items),
  };
}
export type PublicQuote = ReturnType<typeof publicQuote>;

/** Items as a guest may see them: no net costs. */
export function publicItems(items: QuoteItem[]) {
  return items.map((i) => ({
      kind: i.kind,
      ref: i.ref,
      description: i.description,
      startDate: i.startDate,
      endDate: i.endDate,
      quantity: i.quantity,
      taxable: i.taxable,
      tax: i.tax,
      total: i.total,
      paymentRule: i.paymentRule,
      advanceBps: i.advanceBps,
      policy: i.policy,
      lines: i.lines.map((l) => ({ date: l.date, unit: l.unit, taxable: l.taxable, gst_bps: l.gst_bps, tax: l.tax })),
    }));
}

export function publicExtras(q: ExtrasQuote) {
  return { items: publicItems(q.items), taxable: q.taxable, tax: q.tax, total: q.total, settlement: q.settlement, upgrade: q.upgrade };
}
export type PublicExtras = ReturnType<typeof publicExtras>;

// ---------------------------------------------------------------- manage-booking links

function secret() {
  const s = process.env.STAYS_LINK_SECRET || previewSecret("link");
  if (!s || s.length < 32) {
    if (process.env.NODE_ENV === "production") throw new Error("STAYS_LINK_SECRET must be set (32+ characters)");
    return "dev-only-link-secret-change-me-dev-only-link-secret";
  }
  return s;
}

/** A key that, with the booking code, opens that booking's page (voucher, invoice, cancel). */
export function manageKey(bookingId: string) {
  return createHmac("sha256", secret()).update(`manage:${bookingId}`).digest("base64url").slice(0, 32);
}

export function checkManageKey(bookingId: string, key: string | null | undefined) {
  if (!key) return false;
  const a = Buffer.from(manageKey(bookingId));
  const b = Buffer.from(key);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function managePath(code: string, bookingId: string) {
  return `/stays/manage/${encodeURIComponent(code)}?k=${manageKey(bookingId)}`;
}

/** Resolve a booking from its code and key; throws 404 on any mismatch. */
export async function bookingFromLink(code: unknown, key: unknown) {
  if (typeof code !== "string" || typeof key !== "string") throw new HttpError(404, "Booking not found.");
  const b = await one<{ id: string }>(`SELECT id FROM bookings WHERE code = upper($1)`, [code]);
  if (!b || !checkManageKey(b.id, key)) throw new HttpError(404, "Booking not found.");
  return b.id;
}

export function fakePaymentsAllowed() {
  if (process.env.VERCEL_ENV === "production") return false;
  // A preview without Razorpay keys simulates payment, so the whole flow can be tried.
  if (isSelfServePreview() && process.env.STAYS_FAKE_PAYMENTS !== "0" && !razorpayConfigured()) return true;
  return process.env.STAYS_FAKE_PAYMENTS === "1" && process.env.NODE_ENV !== "production";
}
