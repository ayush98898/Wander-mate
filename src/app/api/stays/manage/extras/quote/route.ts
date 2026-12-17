import { previewExtras } from "@/lib/stays/extras";
import { body, bookingFromLink, clientIp, json, parseExtrasRequest, publicExtras, rateLimit, route } from "@/lib/stays/http";

/** Price add-ons and an upgrade for a booking, before paying. Nothing is held. */
export const POST = route(async (req: Request) => {
  await rateLimit(`extras-quote:${clientIp(req)}`, 60, 900);
  const b = await body<{ code?: string; k?: string }>(req);
  const id = await bookingFromLink(b.code, b.k);
  return json({ quote: publicExtras(await previewExtras(id, parseExtrasRequest(b))) });
});
