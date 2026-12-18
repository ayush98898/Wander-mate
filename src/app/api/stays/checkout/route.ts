import { abandonCheckout, attachOrder, startCheckout } from "@/lib/stays/booking";
import {
  body,
  clientIp,
  emailOk,
  fakePaymentsAllowed,
  gstinOk,
  HttpError,
  json,
  managePath,
  mobileOk,
  parseQuoteRequest,
  publicQuote,
  rateLimit,
  route,
  str,
} from "@/lib/stays/http";
import { razorpay, razorpayConfigured } from "@/lib/stays/razorpay";

type Body = {
  quote: unknown;
  guest: Record<string, unknown>;
  acceptTerms: unknown;
  marketingOptIn: unknown;
  expectedTotal: unknown;
  expectedMode: unknown;
  expectedDueNow?: unknown;
  source?: Record<string, unknown>;
};

/**
 * Start paying: lock and hold the rooms, snapshot the price and policy, and
 * open a gateway order for exactly the amount shown.
 */
export const POST = route(async (req: Request) => {
  const ip = clientIp(req);
  await rateLimit(`checkout:${ip}`, 20, 600);
  const b = await body<Body>(req);
  const g = b.guest ?? {};
  const guest = {
    name: str(g.name, "the lead guest's name", 120),
    email: str(g.email, "an email address", 200).toLowerCase(),
    mobile: str(g.mobile, "a mobile number", 20),
    nationality: str(g.nationality, "nationality", 60),
    arrivalTime: str(g.arrivalTime, "arrival time", 40, false),
    specialRequests: str(g.specialRequests, "special requests", 1000, false),
    gstin: str(g.gstin, "GSTIN", 15, false).toUpperCase(),
    businessName: str(g.businessName, "business name", 200, false),
  };
  if (!emailOk(guest.email)) throw new HttpError(400, "Please check the email address.");
  if (!mobileOk(guest.mobile)) throw new HttpError(400, "Please check the mobile number.");
  if (guest.gstin && !gstinOk(guest.gstin)) throw new HttpError(400, "Please check the GSTIN.");
  if (b.acceptTerms !== true) throw new HttpError(400, "Please accept the booking terms to continue.", "consent");
  if (b.expectedMode !== "instant" && b.expectedMode !== "on_request") throw new HttpError(400, "Invalid request.");

  const fake = fakePaymentsAllowed() && !razorpayConfigured();
  if (!fake && !razorpayConfigured()) throw new HttpError(503, "Online payment is not available yet. Please contact us to book.", "payments_off");

  const source = Object.fromEntries(
    Object.entries(b.source ?? {})
      .filter(([k, v]) => /^(utm_(source|medium|campaign|term|content)|referrer|landing)$/.test(k) && typeof v === "string")
      .map(([k, v]) => [k, String(v).slice(0, 200)]),
  );

  const started = await startCheckout({
    quote: parseQuoteRequest(b.quote),
    guest,
    acceptTerms: true,
    marketingOptIn: b.marketingOptIn === true,
    expectedTotal: Number(b.expectedTotal),
    expectedMode: b.expectedMode,
    expectedDueNow: Number.isInteger(b.expectedDueNow) ? Number(b.expectedDueNow) : undefined,
    source,
    ip,
    userAgent: req.headers.get("user-agent"),
  });

  let orderId: string;
  try {
    orderId = fake
      ? `fake_order_${started.code}`
      : (await razorpay.createOrder(started.amountDueNow, started.code, { booking_code: started.code, booking_id: started.bookingId })).id;
    await attachOrder(started.bookingId, orderId, started.amountDueNow, "initial", fake ? "fake" : "razorpay");
  } catch (e) {
    console.error("[stays] order creation failed", e);
    await abandonCheckout(started.bookingId, "Payment gateway unavailable");
    throw new HttpError(502, "We couldn't reach the payment gateway. Nothing was charged; please try again.", "gateway");
  }

  return json({
    code: started.code,
    mode: started.mode,
    amount: started.amountDueNow,
    holdExpiresAt: started.holdExpiresAt,
    orderId,
    keyId: fake ? null : process.env.RAZORPAY_KEY_ID,
    fake,
    managePath: managePath(started.code, started.bookingId),
    prefill: { name: guest.name, email: guest.email, contact: guest.mobile },
    quote: publicQuote(started.quote),
  });
});
