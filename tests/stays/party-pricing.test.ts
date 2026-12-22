/*
 * Prices that follow the size of the party. Boats and cars are hired whole,
 * so each party gets the cheapest set of vehicles that seats everyone, and
 * inventory is counted in vehicles of each size. Per-room parts follow the
 * rooms booked; per-guest parts the guests.
 */

import { beforeAll, describe, expect, it } from "vitest";

import { addOnOffers, loadSlots, priceAddOn } from "@/lib/stays/addons";
import { buildQuote } from "@/lib/stays/booking";
import { one, pool, q } from "@/lib/stays/db";
import { planFleet, type QuoteItem, type VehicleOption } from "@/lib/stays/quote";
import { clearSettingsCache } from "@/lib/stays/settings";

import { checkout, day, plan, useTestDb } from "./helpers";

beforeAll(() => {
  useTestDb();
  clearSettingsCache();
});

const boats: VehicleOption[] = [
  { id: "row", name: "Rowing boat", seats: 4, price: 300000, netCost: 200000, perDay: 6 },
  { id: "motor", name: "Motor boat", seats: 10, price: 580000, netCost: 400000, perDay: 3 },
  { id: "bajra", name: "Bajra", seats: 24, price: 1400000, netCost: 1000000, perDay: 1 },
];
const fleet = (guests: number, left: Record<string, number> = {}, total: number | null = null) =>
  planFleet(boats, guests, left, total)?.map((f) => `${f.count} ${f.option.id}`).join(" + ") ?? null;

async function tierId(level: "stay" | "experience" | "signature") {
  const t = await one<{ id: string }>(
    `SELECT t.id FROM tiers t JOIN room_types rt ON rt.property_id = t.property_id WHERE rt.slug = 'heritage-room' AND t.level = $1`,
    [level],
  );
  return t!.id;
}

/** Heritage Rooms take 3 adults each. */
const req = async (inDays: number, adults: number, level: "stay" | "experience" | "signature" = "experience") => ({
  checkIn: day(inDays),
  checkOut: day(inDays + 1),
  rooms: [{ ratePlanId: (await plan("heritage-room")).id, rooms: Math.ceil(adults / 3), adults, children: 0 }],
  tierId: await tierId(level),
  paymentOption: "full" as const,
});

const slug = async (i: QuoteItem) => (await one<{ slug: string }>(`SELECT slug FROM tier_components WHERE id = $1`, [i.ref.componentId]))!.slug;
async function parts(quote: { items: QuoteItem[] }) {
  const out: Record<string, QuoteItem> = {};
  for (const i of quote.items.filter((x) => x.kind === "component")) out[await slug(i)] = i;
  return out;
}
const vehicles = (i: QuoteItem) => i.ref.vehicles!.map((v) => `${v.count} × ${v.name}`).join(" + ");

describe("Party-size pricing", () => {
  it("seats every party in the cheapest set of boats, preferring fewer boats on a tie", () => {
    expect(fleet(2)).toBe("1 row");
    expect(fleet(4)).toBe("1 row");
    // Two rowing boats (₹6,000) cost more than one motor boat (₹5,800).
    expect(fleet(5)).toBe("1 motor");
    expect(fleet(9)).toBe("1 motor");
    expect(fleet(12)).toBe("1 motor + 1 row");
    expect(fleet(20)).toBe("2 motor");
    // With the motor boats taken, the party goes in rowing boats; with nothing big enough left, it can't be seated.
    expect(fleet(9, { motor: 0 })).toBe("3 row");
    expect(fleet(30, { motor: 0, bajra: 0 })).toBeNull();
    // A cap on all boats together.
    expect(fleet(12, {}, 1)).toBe("1 bajra");
    expect(planFleet([], 2)).toBeNull();
  });

  it("prices boats and transfers by the party: 2, 4 and 9 guests pay for different vehicles", async () => {
    const two = await parts(await buildQuote(pool(), await req(381, 2)));
    const four = await parts(await buildQuote(pool(), await req(381, 4)));
    const nine = await parts(await buildQuote(pool(), await req(381, 9)));

    expect(vehicles(two["arrival-transfer"])).toBe("1 × Sedan (Dzire or similar)");
    expect(vehicles(four["arrival-transfer"])).toBe("1 × Innova Crysta");
    expect(vehicles(nine["arrival-transfer"])).toBe("1 × Tempo Traveller");
    expect(vehicles(two["aarti-boat"])).toBe("1 × Private rowing boat");
    expect(vehicles(four["aarti-boat"])).toBe("1 × Private rowing boat");
    expect(vehicles(nine["aarti-boat"])).toBe("1 × Private motor boat");
    expect(vehicles(nine["sunrise-boat"])).toBe("1 × Private motor boat");

    // Transfers at 5%, boats at 18%: Innova ₹2,700 + 5% = ₹2,835; motor boat ₹5,800 + 18% = ₹6,844.
    expect(four["arrival-transfer"].total).toBe(283500);
    expect(nine["aarti-boat"].total).toBe(684400);
    expect(nine["aarti-boat"].netCost).toBe(400000);
    expect(nine["arrival-transfer"].total).toBeGreaterThan(four["arrival-transfer"].total);
    expect(four["arrival-transfer"].total).toBeGreaterThan(two["arrival-transfer"].total);

    // One welcome amenity per room: 1, 2 and 3 rooms.
    expect([two, four, nine].map((p) => p["welcome-amenity"].quantity)).toEqual([1, 2, 3]);
    expect(nine["welcome-amenity"].taxable).toBe(3 * 60000);
    // The guest is told what they get.
    expect(nine["aarti-boat"].description).toContain("1 × Private motor boat (up to 10 guests)");
  });

  it("charges per-guest parts for every guest, children included", async () => {
    const r = await req(382, 4, "signature");
    r.rooms[0] = { ...r.rooms[0], rooms: 2, adults: 4, children: 2 };
    const p = await parts(await buildQuote(pool(), r));
    expect(p["vishwanath-darshan"].quantity).toBe(6);
    expect(p["private-dinner"].quantity).toBe(6);
    // Six guests fit one Innova Crysta and one motor boat.
    expect(vehicles(p["departure-transfer"])).toBe("1 × Innova Crysta");
    expect(vehicles(p["aarti-boat"])).toBe("1 × Private motor boat");
  });

  it("counts inventory in boats of each size: the last motor boat goes, then the party moves to rowing boats, then the tier is full", async () => {
    const motor = await one<{ id: string }>(
      `SELECT o.id FROM price_options o JOIN tier_components c ON c.id = o.component_id WHERE c.slug = 'aarti-boat' AND o.name = 'Private motor boat'`,
    );
    const rowing = await one<{ id: string }>(
      `SELECT o.id FROM price_options o JOIN tier_components c ON c.id = o.component_id WHERE c.slug = 'aarti-boat' AND o.name = 'Private rowing boat'`,
    );
    const bajra = await one<{ id: string }>(
      `SELECT o.id FROM price_options o JOIN tier_components c ON c.id = o.component_id WHERE c.slug = 'aarti-boat' AND o.name = 'Bajra (large boat)'`,
    );
    await q(`UPDATE price_options SET per_day = 1 WHERE id = $1`, [motor!.id]);
    await q(`UPDATE price_options SET per_day = 2 WHERE id = $1`, [rowing!.id]);
    await q(`UPDATE price_options SET active = false WHERE id = $1`, [bajra!.id]);
    try {
      const first = await checkout(await req(384, 9));
      const stored = await one<{ vehicles: { name: string; count: number }[] }>(
        `SELECT i.vehicles FROM booking_items i JOIN tier_components c ON c.id = i.component_id WHERE i.booking_id = $1 AND c.slug = 'aarti-boat'`,
        [first.bookingId],
      );
      expect(stored!.vehicles).toEqual([expect.objectContaining({ name: "Private motor boat", count: 1 })]);

      // The only motor boat is taken: 6 guests now need two rowing boats.
      const next = await parts(await buildQuote(pool(), await req(384, 6)));
      expect(vehicles(next["aarti-boat"])).toBe("2 × Private rowing boat");
      expect(next["aarti-boat"].taxable).toBe(2 * 300000);

      // 9 guests would need three rowing boats; only two are left.
      await expect(buildQuote(pool(), await req(384, 9))).rejects.toThrow(/Private boat for the evening aarti: no boat or car is left for 9 guests/);
      // The Stay tier has no aarti boat, so it is still on sale for them.
      await expect(buildQuote(pool(), await req(384, 9, "stay"))).resolves.toBeTruthy();

      // Another day is unaffected.
      const other = await parts(await buildQuote(pool(), await req(386, 9)));
      expect(vehicles(other["aarti-boat"])).toBe("1 × Private motor boat");
    } finally {
      await q(`UPDATE price_options SET per_day = 3 WHERE id = $1`, [motor!.id]);
      await q(`UPDATE price_options SET per_day = 6 WHERE id = $1`, [rowing!.id]);
      await q(`UPDATE price_options SET active = true WHERE id = $1`, [bajra!.id]);
    }
  });

  it("prices add-ons per boat or car for the whole party, and counts slot places in vehicles", async () => {
    const city = (await one<{ id: string }>(`SELECT id FROM cities WHERE slug = 'varanasi'`))!.id;
    const now = new Date(`${day(388)}T00:00:00+05:30`);
    now.setDate(now.getDate() - 5);
    const ctx = (guests: number) => ({ checkIn: day(390), checkOut: day(392), guests, now });

    const offer = (guests: number) => addOnOffers(pool(), city, ctx(guests)).then((o) => o.find((x) => x.slug === "sunrise-boat-ride" && x.slot_date === day(391))!);
    const forTwo = await offer(2);
    const forNine = await offer(9);
    expect(forTwo.fleet).toBe("1 × Private rowing boat (up to 4 guests)");
    expect(forNine.fleet).toBe("1 × Private motor boat (up to 10 guests)");
    expect(forTwo.priceInclTax).toBe(250000 + 12500);
    expect(forNine.priceInclTax).toBe(480000 + 24000);
    expect(forNine.max).toBe(1);

    const slots = await loadSlots(pool(), [forNine.slot_id]);
    const s = slots.get(forNine.slot_id)!;
    const item = priceAddOn(s, 1, ctx(9));
    expect(item.quantity).toBe(1);
    expect(item.ref.places).toBe(1);
    expect(item.description).toContain("1 × Private motor boat");

    // 12 guests need a motor boat and a rowing boat: two places in the slot.
    expect(priceAddOn(s, 1, ctx(12)).ref.places).toBe(2);
    // With one boat left in the slot, 12 guests can't go; 9 still can.
    expect(() => priceAddOn({ ...s, capacity: s.sold + s.held + 1 }, 1, ctx(12))).toThrow(/full .* for 12 guests/);
    expect(priceAddOn({ ...s, capacity: s.sold + s.held + 1 }, 1, ctx(9)).ref.places).toBe(1);
  });
});
