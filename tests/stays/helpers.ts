import pg from "pg";

import { attachOrder, buildQuote, type QuoteRequest, recordCapturedPayment, startCheckout } from "@/lib/stays/booking";
import { one, pool, q, setPool } from "@/lib/stays/db";
import { addDays, todayIST } from "@/lib/stays/money";

export function useTestDb() {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) throw new Error("TEST_DATABASE_URL is not set");
  process.env.STAYS_ALLOW_SAMPLE = "1";
  setPool(new pg.Pool({ connectionString: url, max: 10 }));
  return pool();
}

export const day = (n: number) => addDays(todayIST(), n);

export async function plan(roomSlug: string, meal: "room_only" | "breakfast" = "room_only") {
  const r = await one<{ id: string; room_type_id: string }>(
    `SELECT rp.id, rp.room_type_id FROM rate_plans rp JOIN room_types rt ON rt.id = rp.room_type_id WHERE rt.slug = $1 AND rp.meal_plan = $2`,
    [roomSlug, meal],
  );
  if (!r) throw new Error(`no plan ${roomSlug}/${meal}`);
  return r;
}

export const guest = {
  name: "Asha Verma",
  email: "asha@example.com",
  mobile: "+919800000000",
  nationality: "Indian",
};

/** Quote, then check out exactly what was quoted. */
export async function checkout(req: QuoteRequest, opts: { now?: Date; marketing?: boolean } = {}) {
  const quote = await buildQuote(pool(), req, { now: opts.now });
  return startCheckout(
    {
      quote: req,
      guest,
      acceptTerms: true,
      marketingOptIn: opts.marketing ?? false,
      expectedTotal: quote.totals.total,
      expectedMode: quote.mode,
    },
    opts.now,
  );
}

let n = 0;
/** Simulate the gateway capturing the payment for a started checkout. */
export async function pay(bookingId: string, amount: number) {
  const i = ++n;
  const orderId = `order_test_${i}_${bookingId.slice(0, 6)}`;
  await attachOrder(bookingId, orderId, amount, "initial", "fake");
  const paymentId = `pay_test_${i}_${bookingId.slice(0, 8)}`;
  const res = await recordCapturedPayment({ orderId, paymentId, amount, method: "upi" });
  return { orderId, paymentId, res };
}

export async function inventory(roomTypeId: string, date: string) {
  return one<{ allotment: number; sold: number }>(`SELECT allotment, sold FROM daily_inventory WHERE room_type_id = $1 AND stay_date = $2`, [
    roomTypeId,
    date,
  ]);
}

export const setInventory = (roomTypeId: string, from: string, to: string, set: string, params: unknown[] = []) =>
  q(`UPDATE daily_inventory SET ${set} WHERE room_type_id = $1 AND stay_date >= $2 AND stay_date < $3`, [roomTypeId, from, to, ...params]);
