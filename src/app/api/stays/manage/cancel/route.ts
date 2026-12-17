import { cancelBooking, cancellationPreview } from "@/lib/stays/booking";
import { body, bookingFromLink, clientIp, HttpError, json, rateLimit, route } from "@/lib/stays/http";

/** Guest cancellation. `preview: true` returns the refund without cancelling. */
export const POST = route(async (req: Request) => {
  const ip = clientIp(req);
  await rateLimit(`cancel:${ip}`, 20, 900);
  const b = await body<{ code?: string; k?: string; preview?: boolean; reason?: string }>(req);
  const id = await bookingFromLink(b.code, b.k);
  if (b.preview) return json({ preview: await cancellationPreview(id) });
  const res = await cancelBooking(id, "guest", (b.reason ?? "Cancelled by guest online").slice(0, 300), { type: "guest", ip });
  if (res.outcome !== "cancelled") throw new HttpError(409, "This booking can no longer be cancelled online. Please contact us.");
  return json(res);
});
