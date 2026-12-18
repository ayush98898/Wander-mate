/*
 * The booking rules locked in on 17 Dec 2026: payment choices (including the
 * rest on arrival), festival dates, the standard cancellation policy and the
 * hotel's answer window for on-request bookings.
 */

import { beforeAll, describe, expect, it } from "vitest";

import { buildQuote, cancellationPreview } from "@/lib/stays/booking";
import { one, pool, q } from "@/lib/stays/db";
import { respondDeadline } from "@/lib/stays/quote";
import { clearSettingsCache, defaultSettings, parseGroup, saveGroup } from "@/lib/stays/settings";

import { checkout, day, pay, plan, useTestDb } from "./helpers";

beforeAll(() => {
  useTestDb();
  clearSettingsCache();
});

const stay = async (inDays: number, paymentOption?: "full" | "advance_online" | "advance_on_arrival") => {
  const room = await plan("heritage-room");
  return { checkIn: day(inDays), checkOut: day(inDays + 1), rooms: [{ ratePlanId: room.id, rooms: 1, adults: 2, children: 0 }], paymentOption };
};

describe("Payment choices", () => {
  it("offers in full, 30% with the rest online 14 days before, and 30% with the rest on arrival", async () => {
    const quote = await buildQuote(pool(), await stay(60));
    const t = quote.totals;
    expect(t.options.map((o) => o.option)).toEqual(["full", "advance_online", "advance_on_arrival"]);
    const online = t.options.find((o) => o.option === "advance_online")!;
    expect(online.dueNow).toBe(Math.round(t.total * 0.3));
    expect(online.balanceDueDate).toBe(day(46));
    const arrival = t.options.find((o) => o.option === "advance_on_arrival")!;
    expect(arrival).toMatchObject({ dueNow: online.dueNow, balance: t.total - online.dueNow, balanceDueDate: day(60) });
  });

  it("records the rest-on-arrival choice on the booking, and the balance stays payable after the advance", async () => {
    const started = await checkout(await stay(61, "advance_on_arrival"));
    const total = started.quote.totals.total;
    expect(started.amountDueNow).toBe(Math.round(total * 0.3));
    await pay(started.bookingId, started.amountDueNow);
    const b = await one<{ status: string; payment_option: string; balance_due_date: string; amount_paid: number }>(
      `SELECT status, payment_option, balance_due_date, amount_paid FROM bookings WHERE id = $1`,
      [started.bookingId],
    );
    expect(b).toEqual({ status: "confirmed", payment_option: "advance_on_arrival", balance_due_date: day(61), amount_paid: started.amountDueNow });
  });

  it("takes full payment for bookings made within 14 days of arrival", async () => {
    const quote = await buildQuote(pool(), await stay(10, "advance_on_arrival"));
    expect(quote.totals.options.map((o) => o.option)).toEqual(["full"]);
    expect(quote.totals).toMatchObject({ paymentOption: "full", dueNow: quote.totals.total, balance: 0, fullOnlyReason: "close_to_arrival" });
  });

  it("stops offering the rest on arrival when WanderMate switches it off", async () => {
    const s = defaultSettings().payment;
    await saveGroup("payment", parseGroup("payment", { advancePercent: "30", balanceDaysBefore: String(s.balanceDaysBefore) }), { type: "system" });
    try {
      const quote = await buildQuote(pool(), await stay(62, "advance_on_arrival"));
      expect(quote.totals.options.map((o) => o.option)).toEqual(["full", "advance_online"]);
      expect(quote.totals.paymentOption).toBe("advance_online");
    } finally {
      await q(`DELETE FROM settings WHERE key = 'payment'`);
      clearSettingsCache();
    }
  });
});

describe("Festival dates", () => {
  it("are paid in full, non-refundable, with one free date change", async () => {
    const city = await one<{ id: string }>(`SELECT id FROM cities WHERE slug = 'varanasi'`);
    await q(`INSERT INTO festival_dates (city_id, name, starts_on, ends_on) VALUES ($1, 'Test festival', $2, $2)`, [city!.id, day(200)]);
    const req = await stay(200, "advance_online");
    const quote = await buildQuote(pool(), req);
    expect(quote.festivals).toEqual(["Test festival"]);
    expect(quote.totals).toMatchObject({ paymentOption: "full", fullOnlyReason: "festival", balance: 0 });
    expect(quote.items[0].policy).toMatchObject({ non_refundable: true, free_date_changes: 1 });

    const started = await checkout(req);
    await pay(started.bookingId, started.amountDueNow);
    const b = await one<{ festival: boolean; free_date_changes: number }>(`SELECT festival, free_date_changes FROM bookings WHERE id = $1`, [started.bookingId]);
    expect(b).toEqual({ festival: true, free_date_changes: 1 });
    const preview = await cancellationPreview(started.bookingId, new Date(`${day(150)}T10:00:00+05:30`));
    expect(preview!.refund).toBe(0);
  });
});

describe("Standard cancellation policy", () => {
  it("refunds in full from 14 days, 50% from 13 to 7 days, nothing inside 7 days", async () => {
    const started = await checkout(await stay(70, "full"));
    await pay(started.bookingId, started.amountDueNow);
    const total = started.quote.totals.total;
    const at = (daysBefore: number) => new Date(new Date(`${day(70)}T14:00:00+05:30`).getTime() - daysBefore * 86_400_000);
    expect((await cancellationPreview(started.bookingId, at(15)))!.refund).toBe(total);
    expect((await cancellationPreview(started.bookingId, at(14)))!.refund).toBe(total);
    expect((await cancellationPreview(started.bookingId, at(10)))!.refund).toBe(Math.round(total / 2));
    expect((await cancellationPreview(started.bookingId, at(7)))!.refund).toBe(Math.round(total / 2));
    expect((await cancellationPreview(started.bookingId, at(6)))!.refund).toBe(0);
  });
});

describe("Hotel answer window", () => {
  const ist = (s: string) => new Date(`${s}+05:30`);
  it("counts 2 hours inside 8 am to 10 pm, India time", () => {
    expect(respondDeadline(ist("2027-01-10T10:00:00"), 2)).toEqual(ist("2027-01-10T12:00:00"));
    expect(respondDeadline(ist("2027-01-10T21:30:00"), 2)).toEqual(ist("2027-01-11T09:30:00"));
    expect(respondDeadline(ist("2027-01-10T23:15:00"), 2)).toEqual(ist("2027-01-11T10:00:00"));
    expect(respondDeadline(ist("2027-01-10T06:00:00"), 2)).toEqual(ist("2027-01-10T10:00:00"));
    expect(respondDeadline(ist("2027-01-10T22:00:00"), 2)).toEqual(ist("2027-01-11T10:00:00"));
  });
});
