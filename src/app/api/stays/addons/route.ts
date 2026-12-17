import { addOnOffers } from "@/lib/stays/addons";
import { one, pool } from "@/lib/stays/db";
import { HttpError, json, route } from "@/lib/stays/http";
import { isYmd } from "@/lib/stays/money";
import { propertyTiers } from "@/lib/stays/tiers";

/**
 * Add-ons open for a stay's dates (before each cut-off, with places left),
 * offered at checkout and never pre-selected. With `tier`, those already
 * included in that tier are left out.
 */
export const GET = route(async (req: Request) => {
  const url = new URL(req.url);
  const city = url.searchParams.get("city") ?? "";
  const from = url.searchParams.get("from");
  const to = url.searchParams.get("to");
  const guests = Math.min(16, Math.max(1, Number(url.searchParams.get("guests")) || 2));
  const tier = url.searchParams.get("tier");
  if (!isYmd(from) || !isYmd(to)) throw new HttpError(400, "Invalid dates.");
  const c = await one<{ id: string }>(`SELECT id FROM cities WHERE slug = $1 AND active`, [city]);
  if (!c) throw new HttpError(404, "Not found.");
  let included: string[] = [];
  if (tier && /^[0-9a-f-]{36}$/i.test(tier)) {
    const t = await one<{ property_id: string }>(`SELECT property_id FROM tiers WHERE id = $1`, [tier]);
    if (t) included = (await propertyTiers(pool(), t.property_id)).tiers.find((x) => x.id === tier)?.components.map((x) => x.component_id) ?? [];
  }
  const offers = await addOnOffers(pool(), c.id, { checkIn: from, checkOut: to, guests, now: new Date(), includedComponentIds: included });
  return json({ offers });
});
