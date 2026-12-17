/*
 * Add-ons (revised brief, 17 Dec 2026): Essentials, Premium and Luxury, each
 * with its own unit, cut-off, terms, GST and supplier; added at checkout or
 * later from Manage booking, paid separately or added to the balance; tier
 * upgrades charge the difference; one pre-arrival suggestion, with opt-out.
 */

import { beforeAll, describe, expect, it } from "vitest";

import { addOnOffers } from "@/lib/stays/addons";
import { attachOrder, cancelBooking, recordCapturedPayment } from "@/lib/stays/booking";
import { one, pool, q } from "@/lib/stays/db";
import { extrasOffer, previewExtras, sendAddOnSuggestions, setAddOnTips, startExtras } from "@/lib/stays/extras";
import { addDays } from "@/lib/stays/money";
import { QuoteError, slotStart } from "@/lib/stays/quote";
import { clearSettingsCache } from "@/lib/stays/settings";

import { checkout, day, pay, plan, useTestDb } from "./helpers";

const guestActor = { type: "guest" as const };

beforeAll(() => {
  useTestDb();
  clearSettingsCache();
});

const city = async () => (await one<{ id: string }>(`SELECT id FROM cities WHERE slug = 'varanasi'`))!.id;
const slot = async (slug: string, date: string, time?: string) =>
  (await one<{ id: string; sold: number; capacity: number }>(
    `SELECT es.id, es.sold, es.capacity FROM experience_slots es JOIN experiences e ON e.id = es.experience_id
      WHERE e.slug = $1 AND es.slot_date = $2 AND ($3::time IS NULL OR es.start_time = $3::time) ORDER BY es.start_time LIMIT 1`,
    [slug, date, time ?? null],
  ))!;
const tierId = async (level: "stay" | "experience" | "signature") =>
  (await one<{ id: string }>(`SELECT t.id FROM tiers t JOIN room_types rt ON rt.property_id = t.property_id WHERE rt.slug = 'heritage-room' AND t.level = $1`, [level]))!.id;

/** A confirmed two-night booking for two at the heritage room, paid in full or with the advance. */
async function booked(inDays: number, opts: { advance?: boolean; level?: "stay" | "experience"; experiences?: { slotId: string; quantity: number }[]; now?: Date } = {}) {
  const room = await plan("heritage-room");
  const started = await checkout(
    {
      checkIn: day(inDays),
      checkOut: day(inDays + 2),
      rooms: [{ ratePlanId: room.id, rooms: 1, adults: 2, children: 0 }],
      tierId: opts.level ? await tierId(opts.level) : undefined,
      experiences: opts.experiences,
      paymentOption: opts.advance ? "advance_online" : "full",
    },
    { now: opts.now },
  );
  await pay(started.bookingId, started.amountDueNow);
  const b = await one<{ status: string }>(`SELECT status FROM bookings WHERE id = $1`, [started.bookingId]);
  expect(b!.status).toBe("confirmed");
  return started.bookingId;
}

async function payExtra(bookingId: string, extraId: string, amount: number) {
  const orderId = `order_extra_${extraId.slice(0, 8)}`;
  await attachOrder(bookingId, orderId, amount, "modification", "fake", extraId);
  return recordCapturedPayment({ orderId, paymentId: `pay_extra_${extraId.slice(0, 8)}`, amount, method: "upi" });
}

describe("Add-ons on offer", () => {
  it("lists only open add-ons in the stay's dates, in their groups, and hides what the tier includes", async () => {
    const ctx = { checkIn: day(255), checkOut: day(257), guests: 2, now: new Date() };
    const all = await addOnOffers(pool(), await city(), ctx);
    const bySlug = new Map(all.map((o) => [o.slug, o]));
    // Hours are not places: one photographer, booked for up to 12 hours.
    expect(bySlug.get("ghat-photographer")).toMatchObject({ group: "luxury", price_unit: "hour", max: 12 });
    expect(bySlug.get("private-chef")).toMatchObject({ group: "luxury", price_unit: "couple", max: 1 });
    expect(bySlug.get("aarti-seating")).toMatchObject({ group: "essentials", price_unit: "person", max: 2 });
    // Prices are shown with GST: ₹3,000 an hour + 18%.
    expect(bySlug.get("ghat-photographer")!.priceInclTax).toBe(354000);
    expect(all.every((o) => o.slot_date >= day(255) && o.slot_date <= day(257))).toBe(true);
    // Festival boats are only sold on festival dates.
    expect(bySlug.has("festival-boat-seat")).toBe(false);

    // Stay & Experience already includes the arrival transfer and (from Stay) the sunrise boat.
    const comps = await q<{ id: string }>(
      `SELECT ti.component_id id FROM tier_items ti JOIN tiers t ON t.id = ti.tier_id
        WHERE t.property_id = (SELECT property_id FROM room_types WHERE slug = 'heritage-room') AND t.level IN ('stay','experience')`,
    );
    const withTier = await addOnOffers(pool(), await city(), { ...ctx, includedComponentIds: comps.map((c) => c.id) });
    const slugs = new Set(withTier.map((o) => o.slug));
    expect(slugs.has("airport-transfer")).toBe(false);
    expect(slugs.has("sunrise-boat-ride")).toBe(false);
    expect(slugs.has("guided-darshan")).toBe(true);
  });

  it("closes each add-on at its own cut-off", async () => {
    // 48½ hours before the second night's 19:30 dinner: inside the chef's 72 hours,
    // but the last night's dinner and the aarti (3 hours) are still open.
    const now = new Date(slotStart(day(256), "19:30").getTime() - 48.5 * 3_600_000);
    const offers = await addOnOffers(pool(), await city(), { checkIn: day(255), checkOut: day(257), guests: 2, now });
    const on = (slug: string, date: string) => offers.some((o) => o.slug === slug && o.slot_date === date);
    expect(on("private-chef", day(255))).toBe(false);
    expect(on("private-chef", day(256))).toBe(false);
    expect(on("private-chef", day(257))).toBe(true);
    expect(on("aarti-seating", day(255))).toBe(true);
    expect(on("ghat-photographer", day(255))).toBe(false);
  });
});

describe("Add-ons at checkout", () => {
  it("are never added unless chosen, and keep their own cancellation terms", async () => {
    const plain = await booked(258);
    expect(await one(`SELECT count(*)::int n FROM booking_items WHERE booking_id = $1 AND kind = 'experience'`, [plain])).toEqual({ n: 0 });

    // Booked a month ahead and paid in full; cancelled two days before arrival.
    const aarti = await slot("aarti-seating", day(262));
    const bought = new Date(`${addDays(day(262), -30)}T10:00:00+05:30`);
    const id = await booked(262, { experiences: [{ slotId: aarti.id, quantity: 2 }], now: bought });
    const item = await one<{ total: number; cancellation_policy: { starts_at: string } }>(
      `SELECT total, cancellation_policy FROM booking_items WHERE booking_id = $1 AND kind = 'experience'`,
      [id],
    );
    expect(item!.cancellation_policy.starts_at).toBe(slotStart(day(262), "18:30").toISOString());
    const res = await cancelBooking(id, "guest", "Change of plans", guestActor, new Date(`${day(260)}T10:00:00+05:30`));
    // The room is inside 7 days (nothing back); the aarti seats are more than 6 hours away (all back).
    expect(res).toMatchObject({ outcome: "cancelled", refund: item!.total });
    expect((await slot("aarti-seating", day(262))).sold).toBe(aarti.sold);
  });
});

describe("Add-ons after booking", () => {
  it("charges a paid-up booking separately, with its own invoice and the supplier's job sheet", async () => {
    const id = await booked(265);
    const photo = await slot("ghat-photographer", day(266), "06:00");
    const quote = await previewExtras(id, { addons: [{ slotId: photo.id, quantity: 2 }] });
    expect(quote).toMatchObject({ settlement: "pay_now", taxable: 600000, tax: 108000, total: 708000 });

    const before = await one<{ grand_total: number }>(`SELECT grand_total FROM bookings WHERE id = $1`, [id]);
    const started = await startExtras(id, { addons: [{ slotId: photo.id, quantity: 2 }] }, 708000, guestActor);
    expect(started.settlement).toBe("pay_now");
    // The place is held while the guest pays.
    expect(await one(`SELECT quantity FROM inventory_holds WHERE extra_id = $1 AND status = 'active'`, [started.extraId])).toEqual({ quantity: 1 });

    const res = await payExtra(id, started.extraId, 708000);
    expect(res).toMatchObject({ outcome: "extras_added" });
    expect((await slot("ghat-photographer", day(266), "06:00")).sold).toBe(photo.sold + 1);
    const after = await one<{ grand_total: number; amount_paid: number }>(`SELECT grand_total, amount_paid FROM bookings WHERE id = $1`, [id]);
    expect(after!.grand_total).toBe(before!.grand_total + 708000);
    expect(after!.amount_paid).toBe(after!.grand_total);
    const inv = await one<{ total: number }>(`SELECT total FROM tax_documents WHERE extra_id = $1 AND kind = 'invoice'`, [started.extraId]);
    expect(inv!.total).toBe(708000);
    const sheet = await one<{ recipient: string }>(
      `SELECT recipient FROM notifications WHERE booking_id = $1 AND audience = 'supplier' AND template = 'supplier_job_sheet' AND recipient = 'photo.sample@example.com'`,
      [id],
    );
    expect(sheet).not.toBeNull();
    expect(await one(`SELECT count(*)::int n FROM notifications WHERE booking_id = $1 AND template = 'extras_confirmed'`, [id])).toMatchObject({ n: expect.any(Number) });

    // The same slot can't be sold twice: the 06:00 photographer had one place.
    const other = await booked(267);
    await expect(previewExtras(other, { addons: [{ slotId: photo.id, quantity: 1 }] })).rejects.toBeInstanceOf(QuoteError);
  });

  it("adds to the balance when only the advance was paid", async () => {
    const id = await booked(270, { advance: true });
    const before = await one<{ grand_total: number; amount_paid: number }>(`SELECT grand_total, amount_paid FROM bookings WHERE id = $1`, [id]);
    expect(before!.amount_paid).toBeLessThan(before!.grand_total);
    const chef = await slot("private-chef", day(271));
    const quote = await previewExtras(id, { addons: [{ slotId: chef.id, quantity: 1 }] });
    expect(quote.settlement).toBe("balance");
    const started = await startExtras(id, { addons: [{ slotId: chef.id, quantity: 1 }] }, quote.total, guestActor);
    expect(started.settlement).toBe("balance");
    expect(await one(`SELECT status FROM booking_extras WHERE id = $1`, [started.extraId])).toEqual({ status: "added_to_balance" });
    const after = await one<{ grand_total: number; amount_paid: number }>(`SELECT grand_total, amount_paid FROM bookings WHERE id = $1`, [id]);
    expect(after).toEqual({ grand_total: before!.grand_total + quote.total, amount_paid: before!.amount_paid });
    expect((await slot("private-chef", day(271))).sold).toBe(chef.sold + 1);
  });

  it("upgrades a tier for the difference, and then stops offering what the new tier includes", async () => {
    const id = await booked(275, { level: "stay" });
    const offer = await extrasOffer(id);
    const exp = offer.upgrades.find((u) => u.level === "experience")!;
    expect(exp).toBeDefined();
    expect(offer.addons.some((a) => a.slug === "airport-transfer")).toBe(true);

    const quote = await previewExtras(id, { tierId: exp.tierId });
    expect(quote.total).toBe(exp.total);
    const parts = await q<{ slug: string }>(`SELECT slug FROM tier_components WHERE id = ANY($1::uuid[])`, [quote.items.map((i) => i.ref.componentId)]);
    expect(parts.map((p) => p.slug).sort()).toEqual(["aarti-boat", "arrival-transfer", "departure-transfer"]);

    const before = await one<{ grand_total: number }>(`SELECT grand_total FROM bookings WHERE id = $1`, [id]);
    const started = await startExtras(id, { tierId: exp.tierId }, quote.total, guestActor);
    await payExtra(id, started.extraId, quote.total);
    const after = await one<{ grand_total: number; tier_level: string }>(`SELECT grand_total, tier_level FROM bookings WHERE id = $1`, [id]);
    expect(after).toEqual({ grand_total: before!.grand_total + quote.total, tier_level: "experience" });

    const next = await extrasOffer(id);
    expect(next.upgrades.map((u) => u.level)).toEqual(["signature"]);
    expect(next.addons.some((a) => a.slug === "airport-transfer")).toBe(false);
  });

  it("after check-in, sells only same-day add-ons", async () => {
    const id = await booked(280);
    const duringStay = new Date(`${day(280)}T12:00:00+05:30`);
    const aarti = await slot("aarti-seating", day(280));
    const photo = await slot("ghat-photographer", day(281), "17:00");
    await expect(previewExtras(id, { addons: [{ slotId: photo.id, quantity: 1 }] }, duringStay)).rejects.toThrow(/before you arrive/);
    const quote = await previewExtras(id, { addons: [{ slotId: aarti.id, quantity: 2 }] }, duringStay);
    expect(quote.items[0].quantity).toBe(2);
    // No upgrades once the stay has begun.
    expect((await extrasOffer(id, duringStay)).upgrades).toEqual([]);
  });

  it("refunds in full if the last place went while the guest was paying", async () => {
    const id = await booked(285);
    const photo = await slot("ghat-photographer", day(286), "17:00");
    const started = await startExtras(id, { addons: [{ slotId: photo.id, quantity: 1 }] }, 354000, guestActor);
    // The hold lapsed and someone else took the place.
    await q(`UPDATE inventory_holds SET expires_at = now() - interval '1 minute' WHERE extra_id = $1`, [started.extraId]);
    await q(`UPDATE experience_slots SET sold = capacity WHERE id = $1`, [photo.id]);
    const before = await one<{ grand_total: number }>(`SELECT grand_total FROM bookings WHERE id = $1`, [id]);

    const res = await payExtra(id, started.extraId, 354000);
    expect(res).toMatchObject({ outcome: "extras_refunded" });
    expect(await one(`SELECT status FROM booking_extras WHERE id = $1`, [started.extraId])).toEqual({ status: "refunded" });
    expect(await one(`SELECT amount FROM refunds WHERE booking_id = $1`, [id])).toEqual({ amount: 354000 });
    expect(await one(`SELECT grand_total FROM bookings WHERE id = $1`, [id])).toEqual(before);
  });

  it("credits every invoice when a booking with paid add-ons is cancelled", async () => {
    const id = await booked(290);
    const aarti = await slot("aarti-seating", day(291));
    const quote = await previewExtras(id, { addons: [{ slotId: aarti.id, quantity: 2 }] });
    const started = await startExtras(id, { addons: [{ slotId: aarti.id, quantity: 2 }] }, quote.total, guestActor);
    await payExtra(id, started.extraId, quote.total);

    await cancelBooking(id, "wandermate", "Hotel closed", { type: "admin", id: "test" });
    const docs = await q<{ kind: string; total: number; refers_to: string | null; id: string }>(
      `SELECT kind, total, refers_to, id FROM tax_documents WHERE booking_id = $1 AND kind IN ('invoice','credit_note')`,
      [id],
    );
    const invoices = docs.filter((d) => d.kind === "invoice");
    expect(invoices.length).toBe(2);
    for (const inv of invoices) {
      const credited = docs.filter((d) => d.refers_to === inv.id).reduce((a, d) => a + d.total, 0);
      expect(credited).toBe(inv.total);
    }
    expect((await slot("aarti-seating", day(291))).sold).toBe(aarti.sold);
  });
});

describe("Pre-arrival suggestion", () => {
  it("sends one email about a week before arrival, and none after opting out", async () => {
    const yes = await booked(295);
    const no = await booked(297);
    await setAddOnTips(no, true, guestActor);
    const weekBefore = new Date(`${addDays(day(295), -6)}T10:00:00+05:30`);
    await sendAddOnSuggestions(weekBefore);
    await sendAddOnSuggestions(weekBefore);
    const sent = async (id: string) =>
      (await one<{ n: number; channels: string[] }>(
        `SELECT count(*)::int n, coalesce(array_agg(DISTINCT channel), '{}') channels FROM notifications WHERE booking_id = $1 AND template = 'addon_suggestion'`,
        [id],
      ))!;
    expect(await sent(yes)).toEqual({ n: 1, channels: ["email"] });
    expect((await sent(no)).n).toBe(0);
  });
});
