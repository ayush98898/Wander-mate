import { setAddOnTips } from "@/lib/stays/extras";
import { body, bookingFromLink, clientIp, json, rateLimit, route } from "@/lib/stays/http";

/** Stop (or allow again) the one pre-arrival add-on suggestion. */
export const POST = route(async (req: Request) => {
  const ip = clientIp(req);
  await rateLimit(`addon-tips:${ip}`, 20, 900);
  const b = await body<{ code?: string; k?: string; optOut?: boolean }>(req);
  const id = await bookingFromLink(b.code, b.k);
  await setAddOnTips(id, b.optOut !== false, { type: "guest", ip });
  return json({ optOut: b.optOut !== false });
});
