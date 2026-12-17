import Link from "next/link";

import { btnCls, Field, Money, PageTitle, Status, inputCls, tableCls } from "@/components/admin/ui";
import { BOOKING_STATUSES, listBookings } from "@/lib/stays/admin";
import { requireAdmin } from "@/lib/stays/admin-auth";
import { formatDate } from "@/lib/stays/money";

type Props = { searchParams: Promise<{ status?: string; q?: string; from?: string; to?: string }> };

export default async function Bookings({ searchParams }: Props) {
  await requireAdmin(["operations", "finance"]);
  const f = await searchParams;
  const rows = await listBookings(f);
  return (
    <>
      <PageTitle>Bookings</PageTitle>
      <form className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Field label="Search">
          <input name="q" defaultValue={f.q} placeholder="Code, name or email" className={inputCls} />
        </Field>
        <Field label="Status">
          <select name="status" defaultValue={f.status ?? ""} className={inputCls}>
            <option value="">Any</option>
            {BOOKING_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Check-in from">
          <input type="date" name="from" defaultValue={f.from} className={inputCls} />
        </Field>
        <Field label="Check-in to">
          <input type="date" name="to" defaultValue={f.to} className={inputCls} />
        </Field>
        <div className="flex items-end">
          <button className={btnCls}>Filter</button>
        </div>
      </form>
      <div className="overflow-x-auto border border-stone bg-paper">
        <table className={tableCls}>
          <thead>
            <tr>
              <th>Code</th>
              <th>Status</th>
              <th>Guest</th>
              <th>Stay</th>
              <th className="text-right">Total</th>
              <th className="text-right">Paid</th>
              <th className="text-right">Refunded</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((b) => (
              <tr key={b.id}>
                <td>
                  <Link href={`/admin/bookings/${b.id}`} className="font-mono underline">
                    {b.code}
                  </Link>
                </td>
                <td>
                  <Status s={b.status} />
                </td>
                <td>{b.guest}</td>
                <td>
                  {b.property}
                  <br />
                  <span className="text-smoke">
                    {formatDate(b.check_in)} → {formatDate(b.check_out)}
                  </span>
                </td>
                <td className="text-right">
                  <Money p={b.grand_total} />
                </td>
                <td className="text-right">
                  <Money p={b.amount_paid} />
                </td>
                <td className="text-right">{b.amount_refunded ? <Money p={b.amount_refunded} /> : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length ? <p className="p-5 text-sm text-smoke">No bookings match.</p> : null}
      </div>
      {rows.length === 200 ? <p className="mt-3 text-xs text-smoke">Showing the latest 200. Narrow the filter to see others.</p> : null}
    </>
  );
}
