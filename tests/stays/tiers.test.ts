/*
 * Tiers (revised brief, 17 Dec 2026): Stay, Stay & Experience and Stay
 * Signature. A tier includes the tiers below it; its price is the room plus
 * its components, each with its own GST, units, service date and capacity.
 */

import { beforeAll, describe, expect, it } from "vitest";

import { buildQuote, cancelBooking } from "@/lib/stays/booking";
import { one, pool, q } from "@/lib/stays/db";
import { QuoteError } from "@/lib/stays/quote";
import { clearSettingsCache } from "@/lib/stays/settings";

import { checkout, day, pay, plan, useTestDb } from "./helpers";

beforeAll(() => {
  useTestDb();
  clearSettingsCache();
});

async function tierFor(roomSlug: string, level: "stay" | "experience" | "signature") {
  const t = await one<{ id: string }>(
    `SELECT t.id FROM tiers t JOIN room_types rt ON rt.property_id = t.property_id WHERE rt.slug = $1 AND t.level = $2`,
    [roomSlug, level],
  );
  return t!.id;
}

const req = async (inDays: number, nights: number, adults: number, level?: "stay" | "experience" | "signature") => {
  const room = await plan("heritage-room");
  return {
    checkIn: day(inDays),
    checkOut: day(inDays + nights),
    rooms: [{ ratePlanId: room.id, rooms: Math.ceil(adults / 2), adults, children: 0 }],
    tierId: level ? await tierFor("heritage-room", level) : undefined,
    paymentOption: "full" as const,
  };
};

const slugOf = async (componentId: string) => (await one<{ slug: string }>(`SELECT slug FROM tier_components WHERE id = $1`, [componentId]))!.slug;

describe("Tiers", () => {
  it("sells the Stay tier by default: the room, the WanderMate Touch and the signature moment", async () => {
    const quote = await buildQuote(pool(), await req(230, 2, 2));
    expect(quote.tier?.level).toBe("stay");
    const parts = quote.items.filter((i) => i.kind === "component");
    expect(await Promise.all(parts.map((p) => slugOf(p.ref.componentId!)))).toEqual(["welcome-amenity", "sunrise-boat"]);
    // The sunrise boat is on the first morning; the welcome amenity on arrival.
    expect(parts.map((p) => p.startDate)).toEqual([day(230), day(231)]);
    const room = quote.items.find((i) => i.kind === "room")!;
    expect(quote.totals.total).toBe(room.total + parts.reduce((a, p) => a + p.total, 0));
  });

  it("builds Stay Signature on top of the tiers below, each part with its own units and GST", async () => {
    const quote = await buildQuote(pool(), await req(233, 2, 3, "signature"));
    expect(quote.tier).toMatchObject({ level: "signature", name: "Stay Signature" });
    const parts = quote.items.filter((i) => i.kind === "component");
    const bySlug = Object.fromEntries(await Promise.all(parts.map(async (p) => [await slugOf(p.ref.componentId!), p] as const)));
    expect(Object.keys(bySlug).sort()).toEqual(
      ["aarti-boat", "arrival-transfer", "departure-transfer", "private-dinner", "sunrise-boat", "vishwanath-darshan", "welcome-amenity"].sort(),
    );
    // Darshan and dinner are priced per guest (3); the welcome amenity per room (2).
    expect(bySlug["vishwanath-darshan"].quantity).toBe(3);
    expect(bySlug["vishwanath-darshan"].taxable).toBe(3 * 150000);
    expect(bySlug["private-dinner"].quantity).toBe(3);
    expect(bySlug["welcome-amenity"].quantity).toBe(2);
    // Boats and cars are sized to the party: 3 guests fit a sedan and a rowing boat.
    // Transfers at the transport rate (5%), the rest at the services rate (18%), from Settings.
    expect(bySlug["arrival-transfer"].ref.vehicles).toEqual([expect.objectContaining({ name: "Sedan (Dzire or similar)", count: 1 })]);
    expect(bySlug["arrival-transfer"].lines[0]).toMatchObject({ taxable: 150000, gst_bps: 500, tax: 7500 });
    expect(bySlug["aarti-boat"].lines[0]).toMatchObject({ taxable: 300000, gst_bps: 1800, tax: 54000 });
    // The departure transfer falls on the day of departure.
    expect(bySlug["departure-transfer"].startDate).toBe(day(235));
  });

  it("refuses a tier from another hotel", async () => {
    const other = await one<{ id: string }>(
      `SELECT t.id FROM tiers t JOIN properties p ON p.id = t.property_id
        WHERE p.id <> (SELECT property_id FROM room_types WHERE slug = 'heritage-room') LIMIT 1`,
    );
    const r = { ...(await req(237, 1, 2)), tierId: other!.id };
    await expect(buildQuote(pool(), r)).rejects.toBeInstanceOf(QuoteError);
  });

  it("refuses a tier whose boat is fully booked that evening, and frees the place if the hold lapses", async () => {
    await q(`UPDATE tier_components SET capacity_per_day = 1 WHERE slug = 'aarti-boat'`);
    try {
      const first = await checkout(await req(240, 1, 2, "experience"));
      await expect(buildQuote(pool(), await req(240, 1, 2, "experience"))).rejects.toThrow(/Private boat for the evening aarti: no boat or car is left/);
      // The Stay tier has no aarti boat, so it is still on sale.
      await expect(buildQuote(pool(), await req(240, 1, 2, "stay"))).resolves.toBeTruthy();
      await q(`UPDATE bookings SET hold_expires_at = now() - interval '1 minute' WHERE id = $1`, [first.bookingId]);
      await expect(buildQuote(pool(), await req(240, 1, 2, "experience"))).resolves.toBeTruthy();
    } finally {
      await q(`UPDATE tier_components SET capacity_per_day = NULL WHERE slug = 'aarti-boat'`);
    }
  });

  it("stops selling a tier while one of its parts is paused", async () => {
    await q(`UPDATE tier_components SET active = false WHERE slug = 'private-dinner'`);
    try {
      await expect(buildQuote(pool(), await req(243, 1, 2, "signature"))).rejects.toThrow(/paused/);
      await expect(buildQuote(pool(), await req(243, 1, 2, "experience"))).resolves.toBeTruthy();
    } finally {
      await q(`UPDATE tier_components SET active = true WHERE slug = 'private-dinner'`);
    }
  });

  it("stores the tier and its parts on the booking, invoices them, and sends each supplier its job sheet", async () => {
    const started = await checkout(await req(246, 2, 2, "experience"));
    const b = await one<{ tier_level: string }>(`SELECT tier_level FROM bookings WHERE id = $1`, [started.bookingId]);
    expect(b!.tier_level).toBe("experience");
    const stored = await q<{ component_id: string; supplier_id: string | null }>(
      `SELECT component_id, supplier_id FROM booking_items WHERE booking_id = $1 AND kind = 'component'`,
      [started.bookingId],
    );
    expect(stored).toHaveLength(5);
    expect(stored.every((s) => s.component_id && s.supplier_id)).toBe(true);

    await pay(started.bookingId, started.amountDueNow);
    const inv = await one<{ total: number }>(`SELECT total FROM tax_documents WHERE booking_id = $1 AND kind = 'invoice'`, [started.bookingId]);
    expect(inv!.total).toBe(started.quote.totals.total);

    const sheets = await q<{ recipient: string; channel: string; data: { jobs: string } }>(
      `SELECT recipient, channel, data FROM notifications WHERE booking_id = $1 AND audience = 'supplier' AND template = 'supplier_job_sheet' ORDER BY recipient, channel`,
      [started.bookingId],
    );
    // Boatmen, cabs and the hotel kitchen; each by email and WhatsApp.
    expect(sheets).toHaveLength(6);
    const cabs = sheets.find((s) => s.recipient === "cabs.sample@example.com")!;
    expect(cabs.data.jobs).toMatch(/Arrival transfer/);
    expect(cabs.data.jobs).toMatch(/Departure transfer/);
    expect(cabs.data.jobs).not.toMatch(/boat/i);
    expect(JSON.stringify(sheets)).not.toContain("asha@example.com");

    await cancelBooking(started.bookingId, "wandermate", "Test", { type: "admin", id: "test" });
    const cancelled = await one<{ n: number }>(
      `SELECT count(*)::int n FROM notifications WHERE booking_id = $1 AND template = 'supplier_cancellation'`,
      [started.bookingId],
    );
    expect(cancelled!.n).toBe(6);
  });
});

describe("Tiers in admin", () => {
  const actor = { type: "admin" as const, id: null as unknown as string };

  it("saves a component with its own GST and capacity, audited, and refuses a bad GST rate", async () => {
    const { saveComponent } = await import("@/lib/stays/tiers-admin");
    const city = (await one<{ id: string }>(`SELECT id FROM cities WHERE slug = 'varanasi'`))!.id;
    const base = { cityId: city, slug: "test-photographer", name: "Photographer", description: "", kind: "other", priceUnit: "hour", price: 300000, netCost: 200000, hsnSac: "998555", supplierId: null, active: true };
    await expect(saveComponent({ ...base, gstBps: 3000 }, actor)).rejects.toThrow(/GST/);
    const id = await saveComponent({ ...base, gstBps: 1200, capacityPerDay: 2 }, actor);
    expect(await one(`SELECT gst_bps, capacity_per_day, price_unit FROM tier_components WHERE id = $1`, [id])).toEqual({ gst_bps: 1200, capacity_per_day: 2, price_unit: "hour" });
    expect(await one(`SELECT action FROM audit_log WHERE entity_id = $1`, [id])).toEqual({ action: "tier_component_added" });
    await expect(saveComponent({ ...base, gstBps: 1200 }, actor)).rejects.toThrow(/already has that short name/);
  });

  it("adds a component to a tier, and it is priced on the next quote", async () => {
    const { removeTierItem, setTierItem } = await import("@/lib/stays/tiers-admin");
    const tierId = await tierFor("heritage-room", "stay");
    const comp = (await one<{ id: string }>(`SELECT id FROM tier_components WHERE slug = 'test-photographer'`))!.id;
    await setTierItem({ tierId, componentId: comp, quantity: 2, dayOffset: 1 }, actor);
    try {
      const quote = await buildQuote(pool(), await req(250, 2, 2));
      const photo = quote.items.find((i) => i.ref.componentId === comp)!;
      expect(photo).toMatchObject({ quantity: 2, taxable: 600000, startDate: day(251) });
      expect(photo.lines[0].gst_bps).toBe(1200);
    } finally {
      await removeTierItem(tierId, comp, actor);
    }
    const quote = await buildQuote(pool(), await req(250, 2, 2));
    expect(quote.items.some((i) => i.ref.componentId === comp)).toBe(false);
  });
});
