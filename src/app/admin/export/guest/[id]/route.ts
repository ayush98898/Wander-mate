import { headers } from "next/headers";

import { AdminError, exportGuest } from "@/lib/stays/admin";
import { requireAdmin } from "@/lib/stays/admin-auth";
import { staysConfig } from "@/lib/stays/config";

/** A guest's data, for a DPDP access request. Operations or Owner only; audited. */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!staysConfig.enabled) return new Response("Not found", { status: 404 });
  const a = await requireAdmin(["operations"]);
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response("Not found", { status: 404 });
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || null;
  try {
    const data = await exportGuest(id, { type: "admin", id: a.id, ip: ip && /^[0-9a-f:.]{3,45}$/i.test(ip) ? ip : null });
    return new Response(JSON.stringify(data, null, 2), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="guest-data-${id.slice(0, 8)}.json"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    if (e instanceof AdminError) return new Response(e.message, { status: 404 });
    throw e;
  }
}
