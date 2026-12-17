import { staysConfig } from "@/lib/stays/config";
import { handleRazorpayWebhook } from "@/lib/stays/webhooks";

/** Razorpay webhooks: payment.captured, order.paid, payment.failed, refund.processed, refund.failed. */
export async function POST(req: Request) {
  if (!staysConfig.enabled) return new Response("Not found", { status: 404 });
  const raw = await req.text();
  const res = await handleRazorpayWebhook(raw, req.headers.get("x-razorpay-signature"), req.headers.get("x-razorpay-event-id"));
  return new Response(res.body, { status: res.status });
}
