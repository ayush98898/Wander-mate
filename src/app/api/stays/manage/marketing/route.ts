import { setMarketingConsent } from "@/lib/stays/booking";
import { body, bookingFromLink, clientIp, json, rateLimit, route } from "@/lib/stays/http";

/** Guest gives or withdraws marketing consent from their booking page. */
export const POST = route(async (req: Request) => {
  const ip = clientIp(req);
  await rateLimit(`marketing:${ip}`, 20, 900);
  const b = await body<{ code?: string; k?: string; granted?: boolean }>(req);
  const id = await bookingFromLink(b.code, b.k);
  await setMarketingConsent(id, b.granted === true, { type: "guest", ip, userAgent: req.headers.get("user-agent")?.slice(0, 300) ?? null });
  return json({ granted: b.granted === true });
});
