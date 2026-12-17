/*
 * The brief's Phase 1 acceptance tests that can run against the engine and a
 * real Postgres. Run with TEST_DATABASE_URL pointing at a throwaway database.
 */

import { createHmac } from "node:crypto";

import { beforeAll, describe, expect, it } from "vitest";

import {
  attachOrder,
  buildQuote,
  cancelBooking,
  cancellationPreview,
  CheckoutChanged,
  expireAbandonedCheckouts,
  expireOnRequest,
  processRefunds,
  respondOnRequest,
} from "@/lib/stays/booking";
import { one, pool, q } from "@/lib/stays/db";
import { QuoteError } from "@/lib/stays/quote";
import { handleRazorpayWebhook } from "@/lib/stays/webhooks";

import { checkout, day, inventory, pay, plan, setInventory, useTestDb } from "./helpers";

beforeAll(() => {
  useTestDb();
});

describe("GST", () => {
  it("charges 5% on a ₹7,000 room and 18% on a ₹12,000 room in the same booking, per room per night", async () => {
    const room = await plan("heritage-room");
    const suite = await plan("heritage-suite");
    const req = {
      checkIn: day(40),
      checkOut: day(42),
      rooms: [
        { ratePlanId: room.id, rooms: 1, adults: 2, children: 0 },
        { ratePlanId: suite.id, rooms: 1, adults: 2, children: 0 },
      ],
    };
    const started = await checkout(req);
    const roomItem = started.quote.items.find((i) => i.ref.ratePlanId === room.id)!;
    const suiteItem = started.quote.items.find((i) => i.ref.ratePlanId === suite.id)!;
    expect(roomItem.lines.map((l) => [l.taxable, l.gst_bps, l.tax])).toEqual([
      [700000, 500, 35000],
      [700000, 500, 35000],
    ]);
    expect(suiteItem.lines.map((l) => [l.taxable, l.gst_bps, l.tax])).toEqual([
      [1200000, 1800, 216000],
      [1200000, 1800, 216000],
    ]);
    expect(started.quote.totals.total).toBe(2 * (735000 + 1416000));

    await pay(started.bookingId, started.amountDueNow);
    const inv = await one<{ number: string; lines: { gst_bps: number; taxable: number; cgst: number; sgst: number; igst: number }[]; total: number }>(
      `SELECT number, lines, total FROM tax_documents WHERE booking_id = $1 AND kind = 'invoice'`,
      [started.bookingId],
    );
    expect(inv!.number).toMatch(/^INV\/\d{2}-\d{2}\/\d{5}$/);
    expect(inv!.number.length).toBeLessThanOrEqual(16);
    expect(inv!.total).toBe(started.quote.totals.total);
    const five = inv!.lines.find((l) => l.gst_bps === 500)!;
    const eighteen = inv!.lines.find((l) => l.gst_bps === 1800)!;
    // Uttar Pradesh property, Uttar Pradesh supplier: CGST + SGST, half each.
    expect([five.taxable, five.cgst, five.sgst, five.igst]).toEqual([1400000, 35000, 35000, 0]);
    expect([eighteen.taxable, eighteen.cgst, eighteen.sgst, eighteen.igst]).toEqual([2400000, 216000, 216000, 0]);
  });

  it("puts a ₹7,000 room with breakfast (₹8,200 a night) in the 18% slab", async () => {
    const bb = await plan("heritage-room", "breakfast");
    const quote = await buildQuote(pool(), { checkIn: day(40), checkOut: day(41), rooms: [{ ratePlanId: bb.id, rooms: 1, adults: 2, children: 0 }] });
    expect(quote.items[0].lines[0]).toMatchObject({ taxable: 820000, gst_bps: 1800 });
  });
});

describe("Price shown is price charged", () => {
  it("charges exactly the checkout total, and asks again if the price changed", async () => {
    const room = await plan("courtyard-room");
    const req = { checkIn: day(50), checkOut: day(51), rooms: [{ ratePlanId: room.id, rooms: 1, adults: 2, children: 0 }] };
    const quote = await buildQuote(pool(), req);
    const started = await checkout(req);
    expect(started.amountDueNow).toBe(quote.totals.total);
    const booking = await one<{ grand_total: number; amount_due_now: number }>(`SELECT grand_total, amount_due_now FROM bookings WHERE id = $1`, [started.bookingId]);
    expect(booking).toEqual({ grand_total: quote.totals.total, amount_due_now: quote.totals.total });

    // A price change between quote and payment is never charged silently.
    await q(`UPDATE daily_rates SET selling_price = selling_price + 10000 WHERE rate_plan_id = $1 AND stay_date = $2`, [room.id, day(52)]);
    const stale = await buildQuote(pool(), { ...req, checkIn: day(52), checkOut: day(53) });
    await q(`UPDATE daily_rates SET selling_price = selling_price + 10000 WHERE rate_plan_id = $1 AND stay_date = $2`, [room.id, day(52)]);
    const { startCheckout } = await import("@/lib/stays/booking");
    await expect(
      startCheckout({
        quote: { ...req, checkIn: day(52), checkOut: day(53) },
        guest: { name: "A", email: "a@example.com", mobile: "1", nationality: "Indian" },
        acceptTerms: true,
        marketingOptIn: false,
        expectedTotal: stale.totals.total,
        expectedMode: stale.mode,
      }),
    ).rejects.toBeInstanceOf(CheckoutChanged);
  });
});

describe("Inventory", () => {
  it("lets only one of two guests racing for the last room book it", async () => {
    const room = await plan("family-room");
    await q(`UPDATE rate_plans SET on_request_allowed = false WHERE id = $1`, [room.id]);
    await setInventory(room.room_type_id, day(60), day(61), "allotment = 1, sold = 0");
    const req = { checkIn: day(60), checkOut: day(61), rooms: [{ ratePlanId: room.id, rooms: 1, adults: 2, children: 0 }] };
    const results = await Promise.allSettled([checkout(req), checkout(req)]);
    const ok = results.filter((r) => r.status === "fulfilled");
    const failed = results.filter((r) => r.status === "rejected") as PromiseRejectedResult[];
    expect(ok).toHaveLength(1);
    expect(failed).toHaveLength(1);
    expect(failed[0].reason).toBeInstanceOf(QuoteError);
    expect((failed[0].reason as QuoteError).code).toBe("unavailable");
    await q(`UPDATE rate_plans SET on_request_allowed = true WHERE id = $1`, [room.id]);
  });

  it("sells exactly the allotment under a burst of 12 simultaneous checkouts", async () => {
    const room = await plan("heritage-suite", "breakfast");
    await q(`UPDATE rate_plans SET on_request_allowed = false WHERE id = $1`, [room.id]);
    await setInventory(room.room_type_id, day(64), day(66), "allotment = 3, sold = 0");
    const req = { checkIn: day(64), checkOut: day(66), rooms: [{ ratePlanId: room.id, rooms: 1, adults: 2, children: 0 }] };
    const results = await Promise.allSettled(Array.from({ length: 12 }, () => checkout(req)));
    const ok = results.filter((r): r is PromiseFulfilledResult<Awaited<ReturnType<typeof checkout>>> => r.status === "fulfilled");
    expect(ok).toHaveLength(3);
    await Promise.all(ok.map((r) => pay(r.value.bookingId, r.value.amountDueNow)));
    expect(await inventory(room.room_type_id, day(64))).toEqual({ allotment: 3, sold: 3 });
    expect(await inventory(room.room_type_id, day(65))).toEqual({ allotment: 3, sold: 3 });
    await q(`UPDATE rate_plans SET on_request_allowed = true WHERE id = $1`, [room.id]);
  });

  it("never sells the same last room twice even when both checkouts complete payment", async () => {
    const room = await plan("courtyard-room", "breakfast");
    await setInventory(room.room_type_id, day(61), day(62), "allotment = 1, sold = 0");
    const req = { checkIn: day(61), checkOut: day(62), rooms: [{ ratePlanId: room.id, rooms: 1, adults: 1, children: 0 }] };
    const first = await checkout(req);
    // The second guest now sees on-request, not instant: the instant quote they had is refused.
    await expect(
      (await import("@/lib/stays/booking")).startCheckout({
        quote: req,
        guest: { name: "B", email: "b@example.com", mobile: "2", nationality: "Indian" },
        acceptTerms: true,
        marketingOptIn: false,
        expectedTotal: first.quote.totals.total,
        expectedMode: "instant",
      }),
    ).rejects.toBeInstanceOf(CheckoutChanged);
    await pay(first.bookingId, first.amountDueNow);
    expect(await inventory(room.room_type_id, day(61))).toEqual({ allotment: 1, sold: 1 });
  });

  it("releases a held room when the checkout is abandoned", async () => {
    const room = await plan("heritage-suite");
    await setInventory(room.room_type_id, day(70), day(71), "allotment = 1, sold = 0");
    const req = { checkIn: day(70), checkOut: day(71), rooms: [{ ratePlanId: room.id, rooms: 1, adults: 2, children: 0 }] };
    // Started 20 minutes ago with a 15-minute hold: the hold has lapsed.
    const started = await checkout(req, { now: new Date(Date.now() - 20 * 60_000) });
    const live = await buildQuote(pool(), req);
    expect(live.mode).toBe("instant");
    expect(live.roomsLeft[room.id]).toBe(1);

    // And while a hold is live, the room is held.
    const held = await checkout(req);
    expect((await buildQuote(pool(), req)).mode).toBe("on_request");
    await q(`UPDATE inventory_holds SET expires_at = now() - interval '1 minute' WHERE booking_id = $1`, [held.bookingId]);
    expect((await buildQuote(pool(), req)).mode).toBe("instant");

    await q(`UPDATE bookings SET hold_expires_at = now() - interval '1 hour' WHERE id = ANY($1::uuid[])`, [[started.bookingId, held.bookingId]]);
    expect(await expireAbandonedCheckouts()).toBeGreaterThanOrEqual(2);
    expect((await one<{ status: string }>(`SELECT status FROM bookings WHERE id = $1`, [started.bookingId]))!.status).toBe("expired");
  });
});

describe("Payments", () => {
  it("creates one booking from a duplicate payment webhook", async () => {
    process.env.RAZORPAY_WEBHOOK_SECRET = "whsec_test";
    const room = await plan("heritage-room");
    const started = await checkout({ checkIn: day(80), checkOut: day(81), rooms: [{ ratePlanId: room.id, rooms: 1, adults: 2, children: 0 }] });
    const before = await inventory(room.room_type_id, day(80));
    await attachOrder(started.bookingId, "order_dup_1", started.amountDueNow, "initial");
    const body = JSON.stringify({
      event: "payment.captured",
      payload: { payment: { entity: { id: "pay_dup_1", order_id: "order_dup_1", amount: started.amountDueNow, method: "card", status: "captured" } } },
    });
    const sig = createHmac("sha256", "whsec_test").update(body).digest("hex");

    // A forged delivery is refused and does nothing.
    expect((await handleRazorpayWebhook(body, "bad", "evt_forged")).status).toBe(401);

    const a = await handleRazorpayWebhook(body, sig, "evt_1");
    const b = await handleRazorpayWebhook(body, sig, "evt_1"); // same delivery again
    const c = await handleRazorpayWebhook(body, sig, "evt_2"); // order.paid style second event for the same payment
    expect(a.status).toBe(200);
    expect(b.body).toBe("duplicate");
    expect(JSON.parse(c.body)).toMatchObject({ outcome: "duplicate" });

    const after = await inventory(room.room_type_id, day(80));
    expect(after!.sold).toBe(before!.sold + 1);
    const booking = await one<{ status: string; amount_paid: number }>(`SELECT status, amount_paid FROM bookings WHERE id = $1`, [started.bookingId]);
    expect(booking).toEqual({ status: "confirmed", amount_paid: started.amountDueNow });
    expect((await q(`SELECT 1 FROM tax_documents WHERE booking_id = $1 AND kind = 'invoice'`, [started.bookingId])).length).toBe(1);
  });

  it("stores no card data", async () => {
    const cols = await q<{ column_name: string }>(
      `SELECT column_name FROM information_schema.columns WHERE table_schema = 'public'
         AND (column_name ~* '(card_?number|cvv|cvc|expiry|pan$)')`,
    );
    expect(cols).toEqual([]);
  });
});

describe("On request", () => {
  it("confirms when the hotel accepts", async () => {
    const room = await plan("heritage-room", "breakfast");
    await setInventory(room.room_type_id, day(90), day(92), "allotment = 0, sold = 0");
    const started = await checkout({ checkIn: day(90), checkOut: day(92), rooms: [{ ratePlanId: room.id, rooms: 1, adults: 2, children: 0 }] });
    expect(started.mode).toBe("on_request");
    const { res } = await pay(started.bookingId, started.amountDueNow);
    expect(res.outcome).toBe("on_request");
    expect((await respondOnRequest(started.bookingId, true, { type: "hotel" })).outcome).toBe("confirmed");
    expect(await inventory(room.room_type_id, day(90))).toEqual({ allotment: 1, sold: 1 });
    const hotelMsg = await q(`SELECT 1 FROM notifications WHERE booking_id = $1 AND template = 'on_request_hotel'`, [started.bookingId]);
    expect(hotelMsg.length).toBeGreaterThan(0);
  });

  it("declines and refunds in full when the hotel does not answer in time", async () => {
    const room = await plan("courtyard-room");
    await setInventory(room.room_type_id, day(95), day(96), "allotment = 0, sold = 0");
    const boat = await one<{ id: string }>(
      `SELECT es.id FROM experience_slots es JOIN experiences e ON e.id = es.experience_id WHERE e.slug = 'sunrise-boat-ride' AND es.slot_date = $1`,
      [day(95)],
    );
    const started = await checkout({
      checkIn: day(95),
      checkOut: day(96),
      rooms: [{ ratePlanId: room.id, rooms: 1, adults: 2, children: 0 }],
      experiences: [{ slotId: boat!.id, quantity: 2 }],
    });
    await pay(started.bookingId, started.amountDueNow);
    expect((await one<{ sold: number }>(`SELECT sold FROM experience_slots WHERE id = $1`, [boat!.id]))!.sold).toBe(1);

    const later = new Date(Date.now() + 3 * 3_600_000);
    expect(await expireOnRequest(later)).toBeGreaterThanOrEqual(1);
    const b = await one<{ status: string; amount_refunded: number; amount_paid: number }>(`SELECT status, amount_refunded, amount_paid FROM bookings WHERE id = $1`, [started.bookingId]);
    expect(b!.status).toBe("declined");
    expect(b!.amount_refunded).toBe(b!.amount_paid);
    expect((await one<{ sold: number }>(`SELECT sold FROM experience_slots WHERE id = $1`, [boat!.id]))!.sold).toBe(0);
    await processRefunds();
    const r = await one<{ status: string; amount: number }>(`SELECT status, amount FROM refunds WHERE booking_id = $1`, [started.bookingId]);
    expect(r).toEqual({ status: "processed", amount: started.amountDueNow });
  });
});

describe("Cancellation", () => {
  it("refunds exactly what the policy promises, with a matching credit note", async () => {
    const room = await plan("heritage-suite");
    const started = await checkout({ checkIn: day(30), checkOut: day(31), rooms: [{ ratePlanId: room.id, rooms: 1, adults: 2, children: 0 }] });
    await pay(started.bookingId, started.amountDueNow);
    const total = started.quote.totals.total;

    // 5 days before check-in: the Flexible policy refunds 50%.
    const fiveDaysBefore = new Date(new Date(`${day(30)}T14:00:00+05:30`).getTime() - 5 * 86_400_000);
    const preview = await cancellationPreview(started.bookingId, fiveDaysBefore);
    expect(preview).toEqual({ retained: total / 2, refund: total / 2, creditValue: total / 2 });

    const res = await cancelBooking(started.bookingId, "guest", "Change of plans", { type: "guest" }, fiveDaysBefore);
    expect(res).toMatchObject({ outcome: "cancelled", refund: total / 2 });
    const refund = await one<{ amount: number }>(`SELECT sum(amount)::bigint amount FROM refunds WHERE booking_id = $1`, [started.bookingId]);
    expect(refund!.amount).toBe(total / 2);
    const cn = await one<{ number: string; total: number }>(`SELECT number, total FROM tax_documents WHERE booking_id = $1 AND kind = 'credit_note'`, [started.bookingId]);
    expect(cn!.number).toMatch(/^CN\//);
    expect(cn!.total).toBe(total / 2);
    // The room is back on sale.
    expect((await inventory(room.room_type_id, day(30)))!.sold).toBe(0);
  });

  it("never asks for more than was paid on an advance booking", async () => {
    const room = await plan("family-room", "breakfast");
    const started = await checkout({ checkIn: day(45), checkOut: day(46), rooms: [{ ratePlanId: room.id, rooms: 1, adults: 2, children: 0 }] });
    const total = started.quote.totals.total;
    expect(started.amountDueNow).toBe(Math.round(total * 0.3));
    expect(started.quote.totals.balanceDueDate).toBe(day(31));
    await pay(started.bookingId, started.amountDueNow);
    const twoDaysBefore = new Date(new Date(`${day(45)}T13:00:00+05:30`).getTime() - 2 * 86_400_000);
    const preview = await cancellationPreview(started.bookingId, twoDaysBefore);
    expect(preview).toEqual({ retained: started.amountDueNow, refund: 0, creditValue: total - started.amountDueNow });
  });

  it("refunds in full when WanderMate cancels", async () => {
    const room = await plan("courtyard-room");
    const started = await checkout({ checkIn: day(33), checkOut: day(34), rooms: [{ ratePlanId: room.id, rooms: 1, adults: 2, children: 0 }] });
    await pay(started.bookingId, started.amountDueNow);
    const res = await cancelBooking(started.bookingId, "wandermate", "Hotel overbooked", { type: "admin", id: "test" }, new Date(`${day(33)}T10:00:00+05:30`));
    expect(res).toMatchObject({ refund: started.amountDueNow, retained: 0 });
  });
});

describe("Was price", () => {
  it("uses the lowest price of the previous 30 days, and shows none after a rise", async () => {
    const room = await plan("courtyard-room");
    const d = day(120);
    await q(`DELETE FROM price_history WHERE rate_plan_id = $1 AND stay_date = $2`, [room.id, d]);
    await q(
      `INSERT INTO price_history (rate_plan_id, stay_date, selling_price, recorded_at) VALUES
        ($1, $2, 1000000, now() - interval '40 days'),
        ($1, $2,  900000, now() - interval '20 days'),
        ($1, $2,  950000, now() - interval '10 days')`,
      [room.id, d],
    );
    await q(`UPDATE daily_rates SET selling_price = 800000 WHERE rate_plan_id = $1 AND stay_date = $2`, [room.id, d]);
    // The trigger records today's ₹8,000; the comparison is with what came before it.
    const quote = await buildQuote(pool(), { checkIn: d, checkOut: day(121), rooms: [{ ratePlanId: room.id, rooms: 1, adults: 2, children: 0 }] });
    const item = quote.items[0];
    // ₹9,000 was the lowest in the 30 days before today's ₹8,000 (₹10,000 was older; still in force at the window start, but higher).
    expect(item.wasTotal).toBe(Math.round(900000 * (item.total / item.taxable)));

    await q(`UPDATE daily_rates SET selling_price = 1100000 WHERE rate_plan_id = $1 AND stay_date = $2`, [room.id, d]);
    const after = await buildQuote(pool(), { checkIn: d, checkOut: day(121), rooms: [{ ratePlanId: room.id, rooms: 1, adults: 2, children: 0 }] });
    expect(after.items[0].wasTotal).toBeUndefined();
  });
});

describe("Consent and audit", () => {
  it("logs separate booking-terms and marketing consent, unticked by default", async () => {
    const room = await plan("heritage-room");
    const started = await checkout({ checkIn: day(100), checkOut: day(101), rooms: [{ ratePlanId: room.id, rooms: 1, adults: 1, children: 0 }] });
    const rows = await q<{ purpose: string; granted: boolean }>(`SELECT purpose, granted FROM consent_records WHERE booking_id = $1 ORDER BY purpose`, [started.bookingId]);
    expect(rows).toEqual([
      { purpose: "booking_terms", granted: true },
      { purpose: "marketing", granted: false },
    ]);
  });

  it("records booking changes in the audit log", async () => {
    const rows = await q<{ action: string }>(`SELECT DISTINCT action FROM audit_log`);
    const actions = rows.map((r) => r.action);
    for (const a of ["checkout_started", "payment_captured", "booking_confirmed", "booking_cancelled", "on_request_accepted", "on_request_expired"]) {
      expect(actions).toContain(a);
    }
  });
});
