import { attachOrder } from "@/lib/stays/booking";
import { one } from "@/lib/stays/db";
import { startExtras } from "@/lib/stays/extras";
import { body, bookingFromLink, clientIp, fakePaymentsAllowed, HttpError, json, parseExtrasRequest, publicExtras, rateLimit, route } from "@/lib/stays/http";
import { razorpay, razorpayConfigured } from "@/lib/stays/razorpay";

/**
 * Add to a booking. With a balance still due, it is added to the balance at
 * once. Otherwise the places are held and a separate payment is opened.
 */
export const POST = route(async (req: Request) => {
  const ip = clientIp(req);
  await rateLimit(`extras:${ip}`, 15, 900);
  const b = await body<{ code?: string; k?: string; expectedTotal?: number }>(req);
  const id = await bookingFromLink(b.code, b.k);
  if (!Number.isInteger(b.expectedTotal)) throw new HttpError(400, "Review the price first.");
  const fake = fakePaymentsAllowed() && !razorpayConfigured();
  const r = await startExtras(id, parseExtrasRequest(b), b.expectedTotal!, { type: "guest", ip });
  if (r.settlement === "balance") return json({ settlement: "balance", quote: publicExtras(r.quote) });

  if (!fake && !razorpayConfigured()) throw new HttpError(503, "Online payment is not available yet. Please contact us.");
  const g = await one<{ code: string; name: string; email: string; mobile: string }>(
    `SELECT b.code, g.name, g.email, g.mobile FROM bookings b JOIN guests g ON g.id = b.guest_id WHERE b.id = $1`,
    [id],
  );
  const orderId = fake
    ? `fake_order_x_${g!.code}_${Date.now()}`
    : (await razorpay.createOrder(r.amount, `${g!.code}-X`, { booking_code: g!.code, purpose: "extras" })).id;
  await attachOrder(id, orderId, r.amount, "modification", fake ? "fake" : "razorpay", r.extraId);
  return json({
    settlement: "pay_now",
    quote: publicExtras(r.quote),
    orderId,
    amount: r.amount,
    keyId: fake ? null : process.env.RAZORPAY_KEY_ID,
    fake,
    prefill: { name: g!.name, email: g!.email, contact: g!.mobile },
  });
});
