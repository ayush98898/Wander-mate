import { timingSafeEqual } from "node:crypto";

import { expireAbandonedCheckouts, expireOnRequest, processRefunds } from "@/lib/stays/booking";
import { staysConfig } from "@/lib/stays/config";
import { json } from "@/lib/stays/http";
import { sendAddOnSuggestions } from "@/lib/stays/extras";
import { deliverQueued } from "@/lib/stays/notify";
import { queueReminders } from "@/lib/stays/reminders";

/**
 * Background work: decline on-request bookings past their deadline (and refund),
 * expire abandoned checkouts, send refunds, queue reminders, deliver messages.
 * Call every 5 minutes with "Authorization: Bearer $CRON_SECRET".
 */
export async function GET(req: Request) {
  if (!staysConfig.enabled) return new Response("Not found", { status: 404 });
  const secret = process.env.CRON_SECRET ?? "";
  const given = req.headers.get("authorization") ?? "";
  const want = `Bearer ${secret}`;
  if (!secret || given.length !== want.length || !timingSafeEqual(Buffer.from(given), Buffer.from(want))) {
    return new Response("Unauthorized", { status: 401 });
  }
  const result = {
    onRequestDeclined: await expireOnRequest(),
    checkoutsExpired: await expireAbandonedCheckouts(),
    refundsSent: await processRefunds(),
    remindersQueued: await queueReminders(),
    addOnSuggestions: (await sendAddOnSuggestions()).sent,
    messagesSent: await deliverQueued(100),
  };
  return json(result);
}
