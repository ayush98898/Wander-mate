/*
 * Admin logic: two-step sign in, bulk room and rate edits, data erasure,
 * refunds by Finance and the CSV export. Each change must be audited.
 */

import { beforeAll, describe, expect, it } from "vitest";

import { AdminError, bulkInventory, bulkRates, datesIn, eraseGuest, exportCsv, manualRefund, setStayStatus, toCsv } from "@/lib/stays/admin";
import { decrypt, encrypt, hashPassword, totp, verifyPassword, verifyTotp } from "@/lib/stays/admin-auth";
import type { Actor } from "@/lib/stays/audit";
import { cancelBooking, setMarketingConsent } from "@/lib/stays/booking";
import { one, q } from "@/lib/stays/db";

import { checkout, day, inventory, pay, plan, useTestDb } from "./helpers";

const admin: Actor = { type: "admin", id: "00000000-0000-0000-0000-000000000001" };
const audited = async (action: string) => (await one<{ n: number }>(`SELECT count(*)::int n FROM audit_log WHERE action = $1`, [action]))!.n;

beforeAll(() => {
  useTestDb();
});

describe("sign in", () => {
  it("hashes passwords with scrypt and rejects a wrong one", () => {
    const h = hashPassword("correct horse battery");
    expect(h.startsWith("scrypt$")).toBe(true);
    expect(verifyPassword("correct horse battery", h)).toBe(true);
    expect(verifyPassword("correct horse batterY", h)).toBe(false);
  });

  it("produces the RFC 6238 test-vector codes", () => {
    // RFC 6238 appendix B, SHA-1 key "12345678901234567890", last six digits.
    const secret = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";
    expect(totp(secret, 59_000)).toBe("287082");
    expect(totp(secret, 1_111_111_109_000)).toBe("081804");
    expect(totp(secret, 1_234_567_890_000)).toBe("005924");
    expect(verifyTotp(secret, "005924", 1_234_567_890_000 + 25_000)).toBe(true); // one step of drift
    expect(verifyTotp(secret, "005924", 1_234_567_890_000 + 95_000)).toBe(false);
    expect(verifyTotp(secret, "abc123", 1_234_567_890_000)).toBe(false);
  });

  it("encrypts authenticator secrets at rest and detects tampering", () => {
    const blob = encrypt("JBSWY3DPEHPK3PXP");
    expect(blob).not.toContain("JBSWY3DPEHPK3PXP");
    expect(decrypt(blob)).toBe("JBSWY3DPEHPK3PXP");
    const [iv, tag, data] = blob.split(".");
    const flipped = Buffer.from(data, "base64");
    flipped[0] ^= 1;
    expect(() => decrypt([iv, tag, flipped.toString("base64")].join("."))).toThrow();
  });
});

describe("rooms and rates", () => {
  it("picks dates by weekday", () => {
    // 2027-01-01 is a Friday.
    expect(datesIn({ from: "2027-01-01", to: "2027-01-14", weekdays: [5, 6] })).toEqual(["2027-01-01", "2027-01-02", "2027-01-08", "2027-01-09"]);
    expect(() => datesIn({ from: "2027-01-05", to: "2027-01-01", weekdays: [] })).toThrow(AdminError);
  });

  it("never sets allotment below rooms already sold", async () => {
    const p = await plan("heritage-suite");
    const started = await checkout({ checkIn: day(300), checkOut: day(301), rooms: [{ ratePlanId: p.id, rooms: 1, adults: 2, children: 0 }] });
    await pay(started.bookingId, started.amountDueNow);
    const before = await audited("inventory_bulk_update");
    const r = await bulkInventory(p.room_type_id, { from: day(300), to: day(302), weekdays: [] }, { allotment: 0, minStay: 2 }, admin);
    expect(r.updated).toBe(3);
    expect(r.clamped).toEqual([day(300)]);
    expect(await inventory(p.room_type_id, day(300))).toMatchObject({ allotment: 1, sold: 1 });
    expect(await inventory(p.room_type_id, day(301))).toMatchObject({ allotment: 0 });
    expect(await audited("inventory_bulk_update")).toBe(before + 1);
  });

  it("recomputes selling price from net + markup, keeps manual prices, and logs price history", async () => {
    const p = await plan("courtyard-room", "breakfast");
    const markup = (await one<{ markup_type: string; markup_value: number }>(`SELECT markup_type, markup_value FROM rate_plans WHERE id = $1`, [p.id]))!;
    const d = day(310);
    await bulkRates(p.id, { from: d, to: d, weekdays: [] }, { netRate: 500_000 }, admin);
    const expected = markup.markup_type === "percent" ? Math.round(500_000 * (1 + markup.markup_value / 10_000)) : 500_000 + markup.markup_value;
    let row = await one<{ selling_price: number; manual: boolean }>(`SELECT selling_price, manual FROM daily_rates WHERE rate_plan_id = $1 AND stay_date = $2`, [p.id, d]);
    expect(row).toEqual({ selling_price: expected, manual: false });

    await bulkRates(p.id, { from: d, to: d, weekdays: [] }, { sellingPrice: 888_800 }, admin);
    await bulkRates(p.id, { from: d, to: d, weekdays: [] }, { extraAdult: 100_000 }, admin);
    row = await one(`SELECT selling_price, manual FROM daily_rates WHERE rate_plan_id = $1 AND stay_date = $2`, [p.id, d]);
    expect(row).toEqual({ selling_price: 888_800, manual: true });

    const history = await q<{ selling_price: number }>(`SELECT selling_price FROM price_history WHERE rate_plan_id = $1 AND stay_date = $2 ORDER BY id`, [p.id, d]);
    expect(history.map((h) => h.selling_price).slice(-2)).toEqual([expected, 888_800]);
    await expect(bulkRates(p.id, { from: d, to: d, weekdays: [] }, { sellingPrice: 0 }, admin)).rejects.toThrow(AdminError);
  });
});

describe("guests, refunds and exports", () => {
  it("refuses to erase a guest with an open stay, then erases after cancellation", async () => {
    const p = await plan("family-room");
    const started = await checkout({ checkIn: day(320), checkOut: day(321), rooms: [{ ratePlanId: p.id, rooms: 1, adults: 2, children: 0 }] });
    await pay(started.bookingId, started.amountDueNow);
    const g = (await one<{ guest_id: string }>(`SELECT guest_id FROM bookings WHERE id = $1`, [started.bookingId]))!;
    await expect(eraseGuest(g.guest_id, admin)).rejects.toThrow(/open booking/);

    await cancelBooking(started.bookingId, "wandermate", "Test", admin);
    // Other test bookings may share this guest row; close those too.
    await q(`UPDATE bookings SET status = 'completed' WHERE guest_id = $1 AND status IN ('pending_payment','on_request','confirmed','checked_in')`, [g.guest_id]);
    await eraseGuest(g.guest_id, admin);
    const after = await one<{ name: string; email: string; mobile: string; erased_at: string | null }>(`SELECT name, email, mobile, erased_at FROM guests WHERE id = $1`, [g.guest_id]);
    expect(after).toMatchObject({ name: "Erased guest", mobile: "" });
    expect(after!.email).not.toContain("asha");
    expect(after!.erased_at).not.toBeNull();
    // The tax invoice is kept as issued.
    expect(await one(`SELECT 1 FROM tax_documents WHERE booking_id = $1 AND kind = 'invoice'`, [started.bookingId])).not.toBeNull();
    expect(await audited("guest_erased")).toBeGreaterThan(0);
  });

  it("caps a Finance refund at what is left and issues a credit note", async () => {
    const p = await plan("heritage-room");
    const started = await checkout({ checkIn: day(330), checkOut: day(331), rooms: [{ ratePlanId: p.id, rooms: 1, adults: 2, children: 0 }] });
    await pay(started.bookingId, started.amountDueNow);
    await expect(manualRefund(started.bookingId, started.amountDueNow + 1, "Goodwill gesture", admin)).rejects.toThrow(AdminError);
    await manualRefund(started.bookingId, 50_000, "Goodwill gesture for a late room", admin);
    const b = await one<{ amount_refunded: number }>(`SELECT amount_refunded FROM bookings WHERE id = $1`, [started.bookingId]);
    expect(b!.amount_refunded).toBe(50_000);
    const cn = await one<{ total: number }>(`SELECT total FROM tax_documents WHERE booking_id = $1 AND kind = 'credit_note'`, [started.bookingId]);
    expect(cn!.total).toBe(50_000);
  });

  it("only allows check-in from the check-in date", async () => {
    const p = await plan("heritage-room");
    const started = await checkout({ checkIn: day(340), checkOut: day(341), rooms: [{ ratePlanId: p.id, rooms: 1, adults: 2, children: 0 }] });
    await pay(started.bookingId, started.amountDueNow);
    await expect(setStayStatus(started.bookingId, "checked_in", admin)).rejects.toThrow(/on or after/);
    await setStayStatus(started.bookingId, "checked_in", admin, new Date(`${day(340)}T09:00:00+05:30`));
    expect((await one<{ status: string }>(`SELECT status FROM bookings WHERE id = $1`, [started.bookingId]))!.status).toBe("checked_in");
  });

  it("exports CSV that a spreadsheet won't run as a formula", async () => {
    expect(toCsv([{ a: "=HYPERLINK(1)", b: 'say "hi", ok' }], ["a", "b"])).toBe(`a,b\r\n'=HYPERLINK(1),"say ""hi"", ok"\r\n`);
    const csv = await exportCsv("documents", day(-1), day(1), admin);
    expect(csv.split("\r\n")[0]).toContain("number");
    expect(await audited("finance_export")).toBeGreaterThan(0);
  });

  it("lets a guest withdraw marketing consent as easily as they gave it, and records it", async () => {
    const p = await plan("heritage-room");
    const started = await checkout({ checkIn: day(350), checkOut: day(351), rooms: [{ ratePlanId: p.id, rooms: 1, adults: 2, children: 0 }] }, { marketing: true });
    const g = (await one<{ guest_id: string }>(`SELECT guest_id FROM bookings WHERE id = $1`, [started.bookingId]))!;
    expect((await one<{ m: boolean }>(`SELECT marketing_opt_in m FROM guests WHERE id = $1`, [g.guest_id]))!.m).toBe(true);
    await setMarketingConsent(started.bookingId, false, { type: "guest", ip: "203.0.113.9" });
    expect((await one<{ m: boolean }>(`SELECT marketing_opt_in m FROM guests WHERE id = $1`, [g.guest_id]))!.m).toBe(false);
    const last = await one<{ granted: boolean; method: string }>(
      `SELECT granted, method FROM consent_records WHERE guest_id = $1 AND purpose = 'marketing' ORDER BY id DESC LIMIT 1`,
      [g.guest_id],
    );
    expect(last).toEqual({ granted: false, method: "manage_booking" });
  });
});
