/*
 * Discovery: which stays can take this party on these dates, and for how
 * much. Each price comes from the same quote checkout uses (Stay tier, GST
 * included), so the total a guest sees in the list is the total they pay.
 */

import { buildQuote } from "./booking";
import { type PropertyCard, propertyBySlug } from "./catalog";
import { staysConfig } from "./config";
import { type Db, pool, q } from "./db";
import { isYmd, nightsBetween } from "./money";
import { allocateGuests, QuoteError } from "./quote";

export type StaySearch = { checkIn: string; checkOut: string; adults: number; children: number };

export type StayMatch =
  | { ok: true; total: number; nights: number; rooms: number; roomName: string; planName: string; instant: boolean }
  | { ok: false; reason: string };

/** A search from the query string, if it has valid dates; guests default to two adults. */
export function parseStaySearch(sp: Record<string, string | undefined>): StaySearch | null {
  if (!isYmd(sp.checkIn) || !isYmd(sp.checkOut) || sp.checkOut! <= sp.checkIn!) return null;
  const n = (v: string | undefined, d: number, max: number) => (v && /^\d{1,2}$/.test(v) ? Math.min(Number(v), max) : d);
  return { checkIn: sp.checkIn!, checkOut: sp.checkOut!, adults: Math.max(1, n(sp.adults, 2, 16)), children: n(sp.children, 0, 12) };
}

/** The fewest rooms of this type that seat the party, or null if it can't within the online limit. */
export function roomsNeeded(r: { max_adults: number; max_children: number; max_occupancy: number }, adults: number, children: number) {
  for (let rooms = 1; rooms <= Math.min(staysConfig.maxRooms, adults); rooms++) {
    const fits = allocateGuests(rooms, adults, children).every((o) => o.adults <= r.max_adults && o.children <= r.max_children && o.adults + o.children <= r.max_occupancy);
    if (fits) return rooms;
  }
  return null;
}

/**
 * For each property, the cheapest way to book this stay (any room type and
 * rate plan, as few rooms as seat the party), or why it can't be booked.
 */
export async function matchStays(propertyIds: string[], s: StaySearch, db: Db = pool()): Promise<Map<string, StayMatch>> {
  const plans = await q<{ property_id: string; plan_id: string; room_name: string; plan_name: string; max_adults: number; max_children: number; max_occupancy: number }>(
    `SELECT rt.property_id, rp.id plan_id, rt.name room_name, rp.name plan_name, rt.max_adults, rt.max_children, rt.max_occupancy
       FROM rate_plans rp JOIN room_types rt ON rt.id = rp.room_type_id
      WHERE rt.property_id = ANY($1::uuid[]) AND rp.active AND rt.active
      ORDER BY rt.sort, rp.sort`,
    [propertyIds],
    db,
  );
  const out = new Map<string, StayMatch>();
  for (const id of propertyIds) {
    let best: StayMatch | null = null;
    let reason = `No room here seats ${s.adults + s.children} guests; message us and we'll suggest a combination.`;
    for (const p of plans.filter((x) => x.property_id === id)) {
      const rooms = roomsNeeded(p, s.adults, s.children);
      if (!rooms) continue;
      try {
        const quote = await buildQuote(db, { checkIn: s.checkIn, checkOut: s.checkOut, rooms: [{ ratePlanId: p.plan_id, rooms, adults: s.adults, children: s.children }] });
        const m: StayMatch = {
          ok: true,
          total: quote.totals.total,
          nights: nightsBetween(s.checkIn, s.checkOut),
          rooms,
          roomName: p.room_name,
          planName: p.plan_name,
          instant: quote.mode === "instant",
        };
        if (!best || !best.ok || m.total < best.total) best = m;
      } catch (e) {
        if (!(e instanceof QuoteError)) throw e;
        reason = e.message;
      }
    }
    out.set(id, best ?? { ok: false, reason });
  }
  return out;
}

/** Order a list for a search: bookable stays first (instant before on request), keeping the listing order otherwise. */
export function rankForSearch<T extends PropertyCard>(stays: T[], matches: Map<string, StayMatch>) {
  const rank = (p: T) => {
    const m = matches.get(p.id);
    return !m?.ok ? 2 : m.instant ? 0 : 1;
  };
  return stays.map((p, i) => ({ p, i })).sort((a, b) => rank(a.p) - rank(b.p) || a.i - b.i).map((x) => x.p);
}

export const SHORTLIST_MAX = 3;

/** Up to three stays side by side, in the order given. Unknown or hidden stays are skipped. */
export async function compareStays(citySlug: string, slugs: string[], s: StaySearch | null, db: Db = pool()) {
  const wanted = [...new Set(slugs.filter((x) => /^[a-z0-9-]{2,80}$/.test(x)))].slice(0, SHORTLIST_MAX);
  const stays = (await Promise.all(wanted.map((slug) => propertyBySlug(citySlug, slug, db)))).filter((p) => p !== null);
  const matches = s && stays.length ? await matchStays(stays.map((p) => p.id), s, db) : new Map<string, StayMatch>();
  // Only what a guest may see: no commission, legal or contact fields, no costs.
  return stays.map((p) => ({
    id: p.id,
    slug: p.slug,
    city_slug: p.city_slug,
    name: p.name,
    type: p.type,
    tagline: p.tagline,
    area: p.area,
    star_category: p.star_category,
    sponsored: p.sponsored,
    sample_data: p.sample_data,
    media: p.media,
    from_price: p.from_price,
    trip_purposes: p.trip_purposes,
    best_for: p.best_for,
    room_to_ask_for: p.room_to_ask_for,
    walking_times: p.walking_times,
    accessibility_notes: p.accessibility_notes,
    amenities: p.amenities,
    check_in_time: p.check_in_time,
    check_out_time: p.check_out_time,
    signature: p.signature,
    tiers: p.tiers.map((t) => ({ id: t.id, level: t.level, name: t.name, from_price: t.from_price, includes: t.includes })),
    rooms: p.rooms.map((r) => ({
      id: r.id,
      name: r.name,
      max_occupancy: r.max_occupancy,
      view: r.view,
      plans: r.plans.map((x) => ({ meal_plan: x.meal_plan, policy: x.policy })),
    })),
    match: matches.get(p.id) ?? null,
  }));
}
