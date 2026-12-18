import { audit } from "@/lib/stays/audit";
import { one, pool } from "@/lib/stays/db";
import { body, bookingFromLink, clientIp, json, rateLimit, route, str } from "@/lib/stays/http";
import { enqueue } from "@/lib/stays/notify";
import { getSettings } from "@/lib/stays/settings";

/**
 * A guest asks to change dates or rooms. WanderMate re-checks availability and
 * re-prices in the admin panel; the difference is charged or refunded there.
 */
export const POST = route(async (req: Request) => {
  const ip = clientIp(req);
  await rateLimit(`change:${ip}`, 5, 900);
  const b = await body<{ code?: string; k?: string; message?: string }>(req);
  const id = await bookingFromLink(b.code, b.k);
  const message = str(b.message, "what you'd like to change", 1000);
  const bk = await one<{ code: string }>(`SELECT code FROM bookings WHERE id = $1`, [id]);
  await enqueue(pool(), {
    bookingId: id,
    audience: "wandermate",
    channel: "email",
    template: "change_request",
    recipient: (await getSettings()).contacts.opsEmail,
    data: { code: bk!.code, message },
  });
  await audit(pool(), { type: "guest", ip }, "change_requested", "booking", id, undefined, { message });
  return json({ ok: true });
});
