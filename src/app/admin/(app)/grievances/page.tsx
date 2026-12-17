import Link from "next/link";

import { btnLineCls, Flash, inputCls, PageTitle, Panel, Status, When } from "@/components/admin/ui";
import { listGrievances } from "@/lib/stays/admin";
import { requireAdmin } from "@/lib/stays/admin-auth";

import { grievanceAction } from "../../actions";

type Props = { searchParams: Promise<{ ok?: string; err?: string }> };

export default async function Grievances({ searchParams }: Props) {
  await requireAdmin(["operations"]);
  const sp = await searchParams;
  const rows = await listGrievances();
  return (
    <>
      <PageTitle>Complaints</PageTitle>
      <Flash ok={sp.ok} err={sp.err} />
      <p className="mb-6 max-w-3xl text-sm text-smoke">
        The Consumer Protection (E-Commerce) Rules require acknowledging a complaint within 48 hours and resolving it within one month. Open complaints and those from the last 90 days are shown.
      </p>
      <div className="space-y-4">
        {rows.map((g) => (
          <Panel key={g.id} className={g.ack_overdue || g.resolve_overdue ? "border-red-300" : ""}>
            <div className="flex flex-wrap items-baseline gap-3 text-sm">
              <span className="font-mono">{g.ticket}</span>
              <Status s={g.status} />
              <span className="text-smoke">
                received <When at={g.received_at} />
              </span>
              {g.ack_overdue ? <span className="text-red-800">Acknowledgement overdue</span> : null}
              {g.resolve_overdue ? <span className="text-red-800">Resolution overdue</span> : null}
              {g.booking_id ? (
                <Link className="underline" href={`/admin/bookings/${g.booking_id}`}>
                  {g.booking_code}
                </Link>
              ) : null}
            </div>
            <p className="mt-2 text-sm">
              {g.name} · {g.email}
              {g.mobile ? ` · ${g.mobile}` : ""}
            </p>
            <p className="mt-2 whitespace-pre-wrap text-sm">{g.description}</p>
            {g.outcome ? <p className="mt-2 border-l-2 border-stone pl-3 text-sm text-smoke">Outcome: {g.outcome}</p> : null}
            {g.status === "received" || g.status === "acknowledged" ? (
              <div className="mt-4 flex flex-wrap items-start gap-3">
                {g.status === "received" ? (
                  <form action={grievanceAction}>
                    <input type="hidden" name="id" value={g.id} />
                    <input type="hidden" name="op" value="acknowledge" />
                    <input type="hidden" name="back" value="/admin/grievances" />
                    <button className={btnLineCls}>Mark acknowledged</button>
                  </form>
                ) : null}
                <form action={grievanceAction} className="flex flex-1 gap-2">
                  <input type="hidden" name="id" value={g.id} />
                  <input type="hidden" name="op" value="resolve" />
                  <input type="hidden" name="back" value="/admin/grievances" />
                  <input name="outcome" required placeholder="What was done, as told to the guest" className={inputCls} aria-label="Outcome" />
                  <button className={btnLineCls}>Resolve</button>
                </form>
              </div>
            ) : null}
          </Panel>
        ))}
        {!rows.length ? <p className="text-sm text-smoke">No complaints.</p> : null}
      </div>
    </>
  );
}
