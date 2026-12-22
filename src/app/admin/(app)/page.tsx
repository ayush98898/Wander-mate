import Link from "next/link";

import { Flash, Money, PageTitle, Panel, Stat, tableCls, When } from "@/components/admin/ui";
import { dashboard } from "@/lib/stays/admin";
import { can, requireAdmin } from "@/lib/stays/admin-auth";
import { formatDate, formatINR } from "@/lib/stays/money";

type Props = { searchParams: Promise<{ denied?: string; ok?: string; err?: string }> };

export default async function Dashboard({ searchParams }: Props) {
  const a = await requireAdmin();
  const sp = await searchParams;
  const denied = sp.denied ? "Your role doesn't include that page." : undefined;
  if (!can(a, ["operations", "finance"])) {
    return (
      <>
        <PageTitle>Welcome, {a.name}</PageTitle>
        <Flash err={denied ?? sp.err} ok={sp.ok} />
        <p className="text-sm">
          Your role is <strong>{a.role}</strong>. Go to <Link href="/admin/listings" className="underline">Listings</Link> to publish or pause stays and packages.
        </p>
      </>
    );
  }
  const d = await dashboard();
  const att = d.attention;
  return (
    <>
      <PageTitle aside={<p className="text-sm text-smoke">Today: {formatDate(d.today, { weekday: "long", day: "numeric", month: "long" })}</p>}>Dashboard</PageTitle>
      <Flash err={denied ?? sp.err} ok={sp.ok} />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <Stat label="Bookings this month" value={d.month.bookings} />
        <Stat label="Booked value" value={formatINR(d.month.value)} hint="Confirmed, incl. GST" />
        <Stat label="Collected (net of refunds)" value={formatINR(d.month.collected)} />
        <Stat label="Margin" value={formatINR(d.month.margin)} hint="Taxable value less hotel cost" />
        <Stat label="Cancelled or declined" value={d.month.cancellations} />
      </div>

      {att.failed_refunds + att.failed_messages + att.webhook_errors + att.overdue_grievances > 0 ? (
        <Panel title="Needs attention" className="mt-6 border-amber-300 bg-amber-50">
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {att.failed_refunds ? <li>{att.failed_refunds} refund(s) failed at the gateway. Open the booking to retry.</li> : null}
            {att.failed_messages ? <li>{att.failed_messages} message(s) could not be sent.</li> : null}
            {att.webhook_errors ? <li>{att.webhook_errors} payment notification(s) in the last 7 days failed checks or errored. See the audit log.</li> : null}
            {att.overdue_grievances ? (
              <li>
                {att.overdue_grievances} complaint(s) past the 48-hour acknowledgement or one-month resolution deadline. <Link className="underline" href="/admin/grievances">Open complaints</Link>
              </li>
            ) : null}
          </ul>
        </Panel>
      ) : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title={`Waiting for the hotel (${d.pending.length})`}>
          {d.pending.length ? (
            <table className={tableCls}>
              <thead>
                <tr>
                  <th>Booking</th>
                  <th>Stay</th>
                  <th>Answer by</th>
                </tr>
              </thead>
              <tbody>
                {d.pending.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <Link className="underline" href={`/admin/bookings/${b.id}`}>{b.code}</Link>
                      <br />
                      <span className="text-smoke">{b.guest}</span>
                    </td>
                    <td>{b.property}, {formatDate(b.check_in)}</td>
                    <td className={b.urgent ? "text-red-800" : ""}>
                      <When at={b.respond_by} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-sm text-smoke">None.</p>
          )}
        </Panel>

        <Panel title={`Arriving today (${d.arrivals.length})`}>
          {d.arrivals.length ? (
            <ul className="space-y-2 text-sm">
              {d.arrivals.map((b) => (
                <li key={b.id}>
                  <Link className="underline" href={`/admin/bookings/${b.id}`}>{b.code}</Link> · {b.guest} · {b.property} · {b.nights} night{b.nights === 1 ? "" : "s"} · {b.status.replace("_", " ")}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-smoke">No arrivals today.</p>
          )}
        </Panel>

        <Panel title="Balances due in the next 14 days" className="lg:col-span-2">
          {d.balances.length ? (
            <table className={tableCls}>
              <thead>
                <tr>
                  <th>Booking</th>
                  <th>Guest</th>
                  <th>Due by</th>
                  <th className="text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {d.balances.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <Link className="underline" href={`/admin/bookings/${b.id}`}>{b.code}</Link>
                    </td>
                    <td>{b.guest}</td>
                    <td className={b.balance_due_date < d.today ? "text-red-800" : ""}>
                      {formatDate(b.balance_due_date)}
                      {b.payment_option === "advance_on_arrival" ? <span className="block text-xs text-smoke">on arrival: concierge sends the payment link</span> : null}
                    </td>
                    <td className="text-right">
                      <Money p={b.due} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-sm text-smoke">None.</p>
          )}
        </Panel>
      </div>
    </>
  );
}
