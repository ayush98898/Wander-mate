import { calendar } from "@/lib/stays/availability";
import { one, pool } from "@/lib/stays/db";
import { HttpError, json, route } from "@/lib/stays/http";
import { accommodationGstBps, isYmd, taxOn, todayIST } from "@/lib/stays/money";

/** Per-night prices (tax-inclusive) and availability for a room and rate plan, for the date picker. */
export const GET = route(async (req: Request) => {
  const url = new URL(req.url);
  const ratePlanId = url.searchParams.get("ratePlan") ?? "";
  const from = url.searchParams.get("from") ?? todayIST();
  if (!/^[0-9a-f-]{36}$/i.test(ratePlanId) || !isYmd(from)) throw new HttpError(400, "Invalid request.");
  const plan = await one<{ room_type_id: string; gst_mode: string; gst_bps: number | null }>(
    `SELECT rp.room_type_id, rp.gst_mode, rp.gst_bps FROM rate_plans rp WHERE rp.id = $1 AND rp.active`,
    [ratePlanId],
  );
  if (!plan) throw new HttpError(404, "Not found.");
  const start = from < todayIST() ? todayIST() : from;
  const days = await calendar(pool(), plan.room_type_id, ratePlanId, start, 62);
  return json({
    days: days.map((d) => ({
      date: d.stay_date,
      price:
        d.selling_price === null
          ? null
          : d.selling_price + taxOn(d.selling_price, plan.gst_mode === "fixed" ? (plan.gst_bps ?? 0) : accommodationGstBps(d.selling_price)),
      status: d.closed ? "closed" : d.free > 0 && !d.on_request ? "available" : "on_request",
      minStay: d.min_stay,
      noArrival: d.closed_to_arrival,
    })),
  });
});
