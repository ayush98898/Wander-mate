/*
 * Razorpay webhook handling. Every delivery is logged; only signed ones act.
 * The event id (X-Razorpay-Event-Id) is unique in webhook_events, so a repeated
 * delivery is acknowledged and ignored, and payment handling is idempotent on
 * top of that.
 */

import { recordCapturedPayment } from "./booking";
import { one, q } from "./db";
import { verifyWebhookSignature } from "./razorpay";

type RzpEvent = {
  event: string;
  payload?: {
    payment?: { entity?: { id: string; order_id: string; amount: number; method?: string; status?: string } };
    refund?: { entity?: { id: string; payment_id: string; amount: number; status?: string; notes?: Record<string, string> } };
  };
};

export async function handleRazorpayWebhook(rawBody: string, signature: string | null, eventId: string | null) {
  const valid = verifyWebhookSignature(rawBody, signature);
  let event: RzpEvent;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return { status: 400, body: "bad json" };
  }
  const id = eventId ?? `nohdr:${event.event}:${event.payload?.payment?.entity?.id ?? event.payload?.refund?.entity?.id ?? "?"}`;
  const logged = await one<{ id: number }>(
    `INSERT INTO webhook_events (gateway, event_id, event_type, signature_valid, payload) VALUES ('razorpay', $1, $2, $3, $4)
     ON CONFLICT (gateway, event_id) DO UPDATE
       SET received_at = now(), signature_valid = EXCLUDED.signature_valid, payload = EXCLUDED.payload, error = NULL
       WHERE webhook_events.processed_at IS NULL
         AND (webhook_events.signature_valid = false OR webhook_events.error IS NOT NULL)
     RETURNING id`,
    [id, event.event ?? "unknown", valid, rawBody],
  );
  if (!valid) return { status: 401, body: "invalid signature" };
  if (!logged) return { status: 200, body: "duplicate" };

  try {
    let result: unknown = "ignored";
    const pay = event.payload?.payment?.entity;
    if ((event.event === "payment.captured" || event.event === "order.paid") && pay?.order_id) {
      result = await recordCapturedPayment({ orderId: pay.order_id, paymentId: pay.id, amount: pay.amount, method: pay.method });
    } else if (event.event === "payment.failed" && pay?.order_id) {
      await q(`UPDATE payments SET status = 'failed' WHERE gateway_order_id = $1 AND status = 'created'`, [pay.order_id]);
      result = "payment_failed";
    } else if (event.event === "refund.processed" || event.event === "refund.failed") {
      const r = event.payload?.refund?.entity;
      if (r?.notes?.refund_id) {
        await q(`UPDATE refunds SET status = $2, gateway_refund_id = coalesce(gateway_refund_id, $3), processed_at = now() WHERE id = $1`, [
          r.notes.refund_id,
          event.event === "refund.processed" ? "processed" : "failed",
          r.id,
        ]);
      }
      result = event.event;
    }
    await q(`UPDATE webhook_events SET processed_at = now() WHERE id = $1`, [logged.id]);
    return { status: 200, body: JSON.stringify(result) };
  } catch (e) {
    await q(`UPDATE webhook_events SET error = $2 WHERE id = $1`, [logged.id, (e as Error).message]);
    // 500 makes Razorpay retry. The retry has the same event id; because this row has an
    // error and no processed_at, it is let through again (see the upsert above).
    return { status: 500, body: "error" };
  }
}
