import { attachOrder } from "@/lib/stays/booking";
import { one } from "@/lib/stays/db";
import { body, bookingFromLink, clientIp, fakePaymentsAllowed, HttpError, json, rateLimit, route } from "@/lib/stays/http";
import { razorpay, razorpayConfigured } from "@/lib/stays/razorpay";

/**
 * Open a payment for the balance still due on an advance booking: before
 * arrival, or at check-in for guests paying the rest on arrival (the concierge
 * sends them this page's link or QR code).
 */
export const POST = route(async (req: Request) => {
  await rateLimit(`balance:${clientIp(req)}`, 10, 900);
  const b = await body<{ code?: string; k?: string }>(req);
  const id = await bookingFromLink(b.code, b.k);
  const bk = await one<{ code: string; status: string; grand_total: number; amount_paid: number; amount_refunded: number; guest_name: string; guest_email: string; guest_mobile: string }>(
    `SELECT b.code, b.status, b.grand_total, b.amount_paid, b.amount_refunded, g.name guest_name, g.email guest_email, g.mobile guest_mobile
       FROM bookings b JOIN guests g ON g.id = b.guest_id WHERE b.id = $1`,
    [id],
  );
  const due = bk!.grand_total - (bk!.amount_paid - bk!.amount_refunded);
  if (!["confirmed", "checked_in"].includes(bk!.status) || due <= 0) throw new HttpError(409, "Nothing is due on this booking.");
  const fake = fakePaymentsAllowed() && !razorpayConfigured();
  if (!fake && !razorpayConfigured()) throw new HttpError(503, "Online payment is not available yet. Please contact us.");
  const orderId = fake ? `fake_order_bal_${bk!.code}_${Date.now()}` : (await razorpay.createOrder(due, `${bk!.code}-BAL`, { booking_code: bk!.code, purpose: "balance" })).id;
  await attachOrder(id, orderId, due, "balance", fake ? "fake" : "razorpay");
  return json({ orderId, amount: due, keyId: fake ? null : process.env.RAZORPAY_KEY_ID, fake, prefill: { name: bk!.guest_name, email: bk!.guest_email, contact: bk!.guest_mobile } });
});
