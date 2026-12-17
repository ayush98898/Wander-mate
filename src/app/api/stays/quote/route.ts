import { buildQuote } from "@/lib/stays/booking";
import { pool } from "@/lib/stays/db";
import { body, clientIp, json, parseQuoteRequest, publicQuote, rateLimit, route } from "@/lib/stays/http";

/** Live price and availability for a stay. Read-only: nothing is held. */
export const POST = route(async (req: Request) => {
  await rateLimit(`quote:${clientIp(req)}`, 120, 60);
  const quote = await buildQuote(pool(), parseQuoteRequest(await body(req)));
  return json({ quote: publicQuote(quote) });
});
