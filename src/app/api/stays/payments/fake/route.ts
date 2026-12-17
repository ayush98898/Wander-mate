import { recordCapturedPayment } from "@/lib/stays/booking";
import { one } from "@/lib/stays/db";
import { body, fakePaymentsAllowed, HttpError, json, managePath, route } from "@/lib/stays/http";

/** Development only (STAYS_FAKE_PAYMENTS=1, never in production): pretend the gateway captured the payment. */
export const POST = route(async (req: Request) => {
  if (!fakePaymentsAllowed()) throw new HttpError(404, "Not found.");
  const { orderId } = await body<{ orderId?: string }>(req);
  const p = await one<{ amount: number; gateway: string }>(`SELECT amount, gateway FROM payments WHERE gateway_order_id = $1`, [orderId]);
  if (!p || p.gateway !== "fake") throw new HttpError(404, "Not found.");
  await recordCapturedPayment({ orderId: orderId!, paymentId: `fake_pay_${orderId!.slice(-10)}`, amount: p.amount, method: "upi" });
  const b = await one<{ id: string; code: string; status: string }>(
    `SELECT b.id, b.code, b.status FROM payments p JOIN bookings b ON b.id = p.booking_id WHERE p.gateway_order_id = $1`,
    [orderId],
  );
  return json({ status: b!.status, managePath: managePath(b!.code, b!.id) });
});
