import { recordCapturedPayment } from "@/lib/stays/booking";
import { one } from "@/lib/stays/db";
import { body, clientIp, HttpError, json, managePath, rateLimit, route } from "@/lib/stays/http";
import { razorpay, verifyCheckoutSignature } from "@/lib/stays/razorpay";

/**
 * Razorpay Checkout's success callback. The signature proves the browser didn't
 * invent it; the payment is then re-read from Razorpay, and only a captured
 * payment of the right amount confirms the booking. The webhook does the same
 * independently, so a guest who closes the tab is still confirmed.
 */
export const POST = route(async (req: Request) => {
  await rateLimit(`verify:${clientIp(req)}`, 30, 600);
  const b = await body<{ razorpay_order_id?: string; razorpay_payment_id?: string; razorpay_signature?: string }>(req);
  const orderId = b.razorpay_order_id ?? "";
  const paymentId = b.razorpay_payment_id ?? "";
  if (!verifyCheckoutSignature(orderId, paymentId, b.razorpay_signature ?? "")) throw new HttpError(400, "Payment could not be verified.");
  const payment = await razorpay.fetchPayment(paymentId);
  if (payment.order_id !== orderId) throw new HttpError(400, "Payment could not be verified.");
  if (payment.status === "captured") {
    await recordCapturedPayment({ orderId, paymentId, amount: payment.amount, method: payment.method });
  }
  const booking = await one<{ id: string; code: string; status: string }>(
    `SELECT b.id, b.code, b.status FROM payments p JOIN bookings b ON b.id = p.booking_id WHERE p.gateway_order_id = $1`,
    [orderId],
  );
  if (!booking) throw new HttpError(404, "Booking not found.");
  return json({ status: booking.status, paymentStatus: payment.status, managePath: managePath(booking.code, booking.id) });
});
