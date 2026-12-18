import { respondOnRequest, useHotelToken } from "@/lib/stays/booking";
import { body, clientIp, HttpError, json, rateLimit, route } from "@/lib/stays/http";

/** The hotel accepts or declines an on-request booking from the link it was sent. */
export const POST = route(async (req: Request) => {
  const ip = clientIp(req);
  await rateLimit(`hotel:${ip}`, 20, 900);
  const b = await body<{ token?: string; accept?: boolean }>(req);
  if (typeof b.token !== "string" || typeof b.accept !== "boolean") throw new HttpError(400, "Invalid request.");
  const used = await useHotelToken(b.token);
  if (!used) throw new HttpError(410, "This link has expired or was already used. Please contact WanderMate.");
  const res = await respondOnRequest(used.booking_id, b.accept, { type: "hotel", ip });
  return json(res);
});
