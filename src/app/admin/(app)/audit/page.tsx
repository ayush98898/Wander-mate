import Link from "next/link";

import { btnCls, Field, inputCls, PageTitle, tableCls, When } from "@/components/admin/ui";
import { auditEntries } from "@/lib/stays/admin";
import { requireAdmin } from "@/lib/stays/admin-auth";

type Props = { searchParams: Promise<{ entity?: string; id?: string; action?: string }> };

const brief = (v: unknown) => {
  if (v === null || v === undefined) return "";
  const s = JSON.stringify(v);
  return s.length > 160 ? `${s.slice(0, 160)}…` : s;
};

export default async function Audit({ searchParams }: Props) {
  await requireAdmin(["finance"]);
  const f = await searchParams;
  const rows = await auditEntries({ entity: f.entity, entityId: f.id, action: f.action });
  return (
    <>
      <PageTitle>Audit log</PageTitle>
      <form className="mb-6 grid gap-3 sm:grid-cols-4">
        <Field label="Entity">
          <select name="entity" defaultValue={f.entity ?? ""} className={inputCls}>
            <option value="">Any</option>
            {["booking", "guest", "room_type", "rate_plan", "property", "package", "grievance", "admin_user", "export", "webhook"].map((e) => (
              <option key={e}>{e}</option>
            ))}
          </select>
        </Field>
        <Field label="Entity id">
          <input name="id" defaultValue={f.id} className={inputCls} />
        </Field>
        <Field label="Action">
          <input name="action" defaultValue={f.action} placeholder="e.g. booking_cancelled" className={inputCls} />
        </Field>
        <div className="flex items-end">
          <button className={btnCls}>Filter</button>
        </div>
      </form>
      <div className="overflow-x-auto border border-stone bg-paper">
        <table className={tableCls}>
          <thead>
            <tr>
              <th>When</th>
              <th>Who</th>
              <th>Action</th>
              <th>On</th>
              <th>Change</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>
                  <When at={r.created_at} />
                </td>
                <td>
                  {r.actor_name ?? r.actor_type}
                  {r.ip ? <span className="block text-xs text-smoke">{r.ip}</span> : null}
                </td>
                <td>{r.action.replace(/_/g, " ")}</td>
                <td>
                  {r.entity === "booking" && r.entity_id ? (
                    <Link className="underline" href={`/admin/bookings/${r.entity_id}`}>
                      booking
                    </Link>
                  ) : (
                    r.entity
                  )}
                </td>
                <td className="max-w-md font-mono text-xs break-all text-smoke">
                  {brief(r.before)}
                  {r.before && r.after ? " → " : ""}
                  {brief(r.after)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-smoke">Latest 300 entries. The log is append-only: nothing in the admin can edit or delete it.</p>
    </>
  );
}
