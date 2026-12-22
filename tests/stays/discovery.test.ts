/*
 * Discovery (brief: "filters by city, dates, guests, stay type and trip
 * purpose") and the compare shortlist of up to three.
 */

import { beforeAll, describe, expect, it } from "vitest";

import { buildQuote } from "@/lib/stays/booking";
import { cityBySlug, propertiesInCity } from "@/lib/stays/catalog";
import { compareStays, matchStays, parseStaySearch, rankForSearch, roomsNeeded } from "@/lib/stays/discovery";
import { one, pool, q } from "@/lib/stays/db";
import { clearSettingsCache } from "@/lib/stays/settings";

import { day, plan, useTestDb } from "./helpers";

beforeAll(() => {
  useTestDb();
  clearSettingsCache();
});

const varanasi = async () => (await cityBySlug("varanasi"))!;
const slugs = (xs: { slug: string }[]) => xs.map((x) => x.slug).sort();

describe("Filters", () => {
  it("lists the sample hotels and the ten real hotels, and narrows by stay type and trip purpose", async () => {
    const c = await varanasi();
    expect(slugs(await propertiesInCity(c.id))).toEqual(["aks-palace", "assi-haveli-sample", "doubletree-varanasi", "guleria-kothi", "hotel-ganges-view", "hotel-surya-kaiser-palace", "kedar-ghat-house-sample", "palace-on-ganges", "radisson-varanasi", "riverside-palace-sample", "suryauday-haveli", "taj-ganges", "taj-nadesar-palace"]);
    expect(slugs(await propertiesInCity(c.id, { type: "hotel" }))).toEqual(["aks-palace", "doubletree-varanasi", "radisson-varanasi", "taj-ganges"]);
    expect(slugs(await propertiesInCity(c.id, { type: "ghat_view" }))).toEqual(["guleria-kothi", "kedar-ghat-house-sample"]);
    expect(slugs(await propertiesInCity(c.id, { purpose: "family_elders" }))).toEqual(
      ["aks-palace", "assi-haveli-sample", "doubletree-varanasi", "hotel-surya-kaiser-palace", "radisson-varanasi", "taj-ganges", "taj-nadesar-palace"],
    );
    expect(slugs(await propertiesInCity(c.id, { purpose: "festival" }))).toEqual(
      ["guleria-kothi", "hotel-ganges-view", "kedar-ghat-house-sample", "palace-on-ganges", "riverside-palace-sample"],
    );
    expect(slugs(await propertiesInCity(c.id, { type: "palace", purpose: "family_elders" }))).toEqual(["hotel-surya-kaiser-palace", "taj-nadesar-palace"]);
    expect(await propertiesInCity(c.id, { type: "boutique", purpose: "family_elders" })).toEqual([]);
  });

  it("reads dates and guests from the query, defaulting to two adults", () => {
    expect(parseStaySearch({ checkIn: day(10), checkOut: day(12) })).toEqual({ checkIn: day(10), checkOut: day(12), adults: 2, children: 0 });
    expect(parseStaySearch({ checkIn: day(10), checkOut: day(12), adults: "3", children: "1" })).toMatchObject({ adults: 3, children: 1 });
    expect(parseStaySearch({ checkIn: day(12), checkOut: day(10) })).toBeNull();
    expect(parseStaySearch({ checkIn: "tomorrow", checkOut: day(10) })).toBeNull();
  });

  it("seats a party in as few rooms of a type as its limits allow", () => {
    const room = { max_adults: 3, max_children: 1, max_occupancy: 3 };
    expect(roomsNeeded(room, 2, 0)).toBe(1);
    expect(roomsNeeded(room, 4, 0)).toBe(2);
    expect(roomsNeeded(room, 2, 2)).toBe(2);
    expect(roomsNeeded({ max_adults: 2, max_children: 1, max_occupancy: 3 }, 12, 0)).toBeNull();
  });
});

describe("Dates and guests", () => {
  it("shows each stay's total for the party, the same total checkout charges", async () => {
    const c = await varanasi();
    const stays = await propertiesInCity(c.id);
    const s = { checkIn: day(362), checkOut: day(364), adults: 2, children: 0 };
    const matches = await matchStays(stays.map((x) => x.id), s);
    const kedar = stays.find((x) => x.slug === "kedar-ghat-house-sample")!;
    const m = matches.get(kedar.id)!;
    expect(m).toMatchObject({ ok: true, nights: 2, rooms: 1, roomName: "Ghat View Room", planName: "Room only", instant: true });
    const room = await plan("ghat-view-room");
    const quote = await buildQuote(pool(), { checkIn: s.checkIn, checkOut: s.checkOut, rooms: [{ ratePlanId: room.id, rooms: 1, adults: 2, children: 0 }] });
    expect(m.ok && m.total).toBe(quote.totals.total);
  });

  it("puts stays that can't take the stay last, with the reason", async () => {
    const c = await varanasi();
    const stays = await propertiesInCity(c.id);
    const kedar = stays.find((x) => x.slug === "kedar-ghat-house-sample")!;
    await q(
      `UPDATE daily_inventory SET stop_sell = true WHERE stay_date BETWEEN $1 AND $2 AND room_type_id IN (SELECT id FROM room_types WHERE property_id = $3)`,
      [day(370), day(371), kedar.id],
    );
    const matches = await matchStays(stays.map((x) => x.id), { checkIn: day(370), checkOut: day(372), adults: 2, children: 0 });
    expect(matches.get(kedar.id)).toMatchObject({ ok: false, reason: expect.stringMatching(/available/i) });
    const ranked = rankForSearch(stays, matches);
    expect(ranked.at(-1)!.slug).toBe("kedar-ghat-house-sample");
    expect(ranked.slice(0, 2).every((p) => matches.get(p.id)!.ok)).toBe(true);
  });

  it("uses more rooms for a bigger party", async () => {
    const c = await varanasi();
    const riverside = (await propertiesInCity(c.id)).find((x) => x.slug === "riverside-palace-sample")!;
    const m = (await matchStays([riverside.id], { checkIn: day(375), checkOut: day(376), adults: 5, children: 0 })).get(riverside.id)!;
    expect(m).toMatchObject({ ok: true, rooms: 2 });
  });
});

describe("Compare", () => {
  it("compares up to three stays, skipping unknown and repeated ones", async () => {
    const all = ["riverside-palace-sample", "nope", "assi-haveli-sample", "riverside-palace-sample", "kedar-ghat-house-sample", "x"];
    const three = await compareStays("varanasi", all, null);
    expect(three.map((p) => p.slug)).toEqual(["riverside-palace-sample", "assi-haveli-sample"]);
    const full = await compareStays("varanasi", ["kedar-ghat-house-sample", "assi-haveli-sample", "riverside-palace-sample", "assi-haveli-sample"], null);
    expect(full.map((p) => p.slug)).toEqual(["kedar-ghat-house-sample", "assi-haveli-sample", "riverside-palace-sample"]);
    expect(full.every((p) => p.tiers.length === 3 && p.match === null)).toBe(true);
  });

  it("prices each compared stay for the guest's dates, and never exposes costs", async () => {
    const two = await compareStays("varanasi", ["assi-haveli-sample", "kedar-ghat-house-sample"], { checkIn: day(378), checkOut: day(379), adults: 2, children: 0 });
    expect(two.every((p) => p.match?.ok)).toBe(true);
    const json = JSON.stringify(two);
    expect(json).not.toMatch(/net_rate|net_cost|commission_bps|supplier_id/);
    expect(await one(`SELECT count(*)::int n FROM properties WHERE sample_data`)).toEqual({ n: 3 });
  });
});
