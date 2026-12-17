import { addOnSlots } from "@/lib/stays/catalog";
import { one } from "@/lib/stays/db";
import { HttpError, json, route } from "@/lib/stays/http";
import { isYmd, taxOn } from "@/lib/stays/money";

/** Experiences with places left during a stay, offered (never pre-selected) at checkout. */
export const GET = route(async (req: Request) => {
  const url = new URL(req.url);
  const city = url.searchParams.get("city") ?? "";
  const from = url.searchParams.get("from");
  const to = url.searchParams.get("to");
  if (!isYmd(from) || !isYmd(to)) throw new HttpError(400, "Invalid dates.");
  const c = await one<{ id: string }>(`SELECT id FROM cities WHERE slug = $1 AND active`, [city]);
  if (!c) throw new HttpError(404, "Not found.");
  const slots = await addOnSlots(c.id, from, to);
  return json({
    slots: slots.map((s) => ({ ...s, priceInclTax: s.price + taxOn(s.price, s.gst_bps) })),
  });
});
