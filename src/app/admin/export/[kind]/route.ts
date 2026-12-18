import { headers } from "next/headers";

import { AdminError, EXPORTS, type ExportKind, exportCsv } from "@/lib/stays/admin";
import { requireAdmin } from "@/lib/stays/admin-auth";
import { staysConfig } from "@/lib/stays/config";

/** Finance CSV downloads. Signed-in Finance or Owner only; each one is audited. */
export async function GET(req: Request, ctx: { params: Promise<{ kind: string }> }) {
  if (!staysConfig.enabled) return new Response("Not found", { status: 404 });
  const a = await requireAdmin(["finance"]);
  const { kind } = await ctx.params;
  if (!(kind in EXPORTS)) return new Response("Not found", { status: 404 });
  const url = new URL(req.url);
  const from = url.searchParams.get("from") ?? "";
  const to = url.searchParams.get("to") ?? "";
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || null;
  try {
    const csv = await exportCsv(kind as ExportKind, from, to, { type: "admin", id: a.id, ip: ip && /^[0-9a-f:.]{3,45}$/i.test(ip) ? ip : null });
    return new Response(`\uFEFF${csv}`, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="wandermate-${kind}-${from}-to-${to}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    if (e instanceof AdminError) return new Response(e.message, { status: 400 });
    throw e;
  }
}
