import { findBookingForGuest } from "@/lib/stays/booking";
import { one } from "@/lib/stays/db";
import { body, clientIp, HttpError, json, managePath, rateLimit, route, str } from "@/lib/stays/http";

/** Find a booking by its ID and the email used to book it. */
export const POST = route(async (req: Request) => {
  await rateLimit(`lookup:${clientIp(req)}`, 10, 900);
  const b = await body<{ code?: string; email?: string }>(req);
  const code = str(b.code, "your booking ID", 20);
  const email = str(b.email, "your email", 200);
  const found = await findBookingForGuest(code, email);
  if (!found) throw new HttpError(404, "We couldn't find a booking with that ID and email.");
  const row = await one<{ code: string }>(`SELECT code FROM bookings WHERE id = $1`, [found.id]);
  return json({ managePath: managePath(row!.code, found.id) });
});
