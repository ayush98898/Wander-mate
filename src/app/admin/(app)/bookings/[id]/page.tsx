import Link from "next/link";
import { notFound } from "next/navigation";

import { btnCls, btnDangerCls, btnLineCls, Field, Flash, inputCls, Money, PageTitle, Panel, Status, tableCls, When } from "@/components/admin/ui";
import { bookingAdmin } from "@/lib/stays/admin";
import { can, requireAdmin } from "@/lib/stays/admin-auth";
import { manageKey, managePath } from "@/lib/stays/http";
import { formatDate, todayIST } from "@/lib/stays/money";

import { cancelAction, freeDateChangeAction, manualRefundAction, noteAction, resendAction, respondAction, retryRefundsAction, stayStatusAction } from "../../../actions";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; err?: string }> };

type Row = Record<string, unknown>;
const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));
const num = (v: unknown) => Number(v ?? 0);

const PAYMENT_LABEL: Record<string, string> = {
  full: "Paid in full at booking",
  advance_online: "Advance now, balance online before arrival",
  advance_on_arrival: "Advance now, balance on arrival",
};

export default async function BookingDetail({ params, searchParams }: Props) {
  const a = await requireAdmin(["operations", "finance"]);
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const data = await bookingAdmin(id);
  if (!data) notFound();
  const { b, items, payments, refunds, documents, notifications, history } = data;
  const sp = await searchParams;
  const back = `/admin/bookings/${id}`;
  const status = b.status;
  const ops = can(a, ["operations"]);
  const fin = can(a, ["finance"]);
  const refundable = b.amount_paid - b.amount_refunded;
  const today = todayIST();
  const checkIn = str(b.check_in);
  const hidden = (
    <>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="back" value={back} />
    </>
  );

  return (
    <>
      <PageTitle aside={<Status s={status} />}>
        <span className="font-mono">{str(b.code)}</span>
      </PageTitle>
      <Flash ok={sp.ok} err={sp.err} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Panel title="Stay">
            <dl className="grid grid-cols-[9rem_1fr] gap-y-1.5 text-sm">
              <dt className="text-smoke">Property</dt>
              <dd>
                {str(b.property_name)}, {str(b.city_name)} <span className="text-smoke">({str(b.contract_model)}, invoice flow {str(b.invoice_flow)})</span>
              </dd>
              {b.package_name ? (
                <>
                  <dt className="text-smoke">Package</dt>
                  <dd>{str(b.package_name)}</dd>
                </>
              ) : null}
              <dt className="text-smoke">Dates</dt>
              <dd>
                {formatDate(checkIn)} → {formatDate(str(b.check_out))}
              </dd>
              <dt className="text-smoke">Guests</dt>
              <dd>
                {num(b.adults)} adult(s), {num(b.children)} child(ren)
              </dd>
              <dt className="text-smoke">Mode</dt>
              <dd>{str(b.mode).replace("_", " ")}</dd>
              <dt className="text-smoke">Payment</dt>
              <dd>
                {PAYMENT_LABEL[str(b.payment_option)] ?? str(b.payment_option)}
                {b.balance_due_date && num(b.amount_paid) < num(b.grand_total) ? (
                  <span className="text-smoke">
                    {" "}
                    · balance {b.payment_option === "advance_on_arrival" ? "at check-in" : `due ${formatDate(str(b.balance_due_date))}`}
                  </span>
                ) : null}
              </dd>
              {b.festival ? (
                <>
                  <dt className="text-smoke">Festival</dt>
                  <dd>
                    Non-refundable · free date changes used {num(b.date_changes_used)} of {num(b.free_date_changes)}
                    {ops && num(b.date_changes_used) < num(b.free_date_changes) && ["confirmed", "on_request"].includes(status) ? (
                      <form action={freeDateChangeAction} className="mt-2 flex flex-wrap items-center gap-2">
                        {hidden}
                        <span className="text-xs text-smoke">After moving the stay to new dates the hotel has confirmed:</span>
                        <button className={btnLineCls}>Record the free date change</button>
                      </form>
                    ) : null}
                  </dd>
                </>
              ) : null}
              {b.respond_by && status === "on_request" ? (
                <>
                  <dt className="text-smoke">Hotel answers by</dt>
                  <dd>
                    <When at={str(b.respond_by)} />
                  </dd>
                </>
              ) : null}
              {b.arrival_time ? (
                <>
                  <dt className="text-smoke">Arrival</dt>
                  <dd>{str(b.arrival_time)}</dd>
                </>
              ) : null}
              {b.special_requests ? (
                <>
                  <dt className="text-smoke">Requests</dt>
                  <dd className="whitespace-pre-wrap">{str(b.special_requests)}</dd>
                </>
              ) : null}
              {b.cancel_reason ? (
                <>
                  <dt className="text-smoke">Cancel reason</dt>
                  <dd>{str(b.cancel_reason)}</dd>
                </>
              ) : null}
              <dt className="text-smoke">Booked</dt>
              <dd>
                <When at={str(b.created_at)} />
              </dd>
            </dl>
          </Panel>

          <Panel title="Guest">
            <p className="text-sm">
              {str(b.guest_name)} · {str(b.guest_email)} · {str(b.guest_mobile)} · {str(b.nationality)}
              {b.customer_gstin ? (
                <>
                  <br />
                  GSTIN {str(b.customer_gstin)} ({str(b.customer_business)})
                </>
              ) : null}
            </p>
            {!b.erased_at ? (
              <p className="mt-2 text-sm">
                <Link className="underline" href={managePath(str(b.code), id)} target="_blank">
                  Open the guest&apos;s manage-booking page
                </Link>
              </p>
            ) : null}
          </Panel>

          <Panel title="Items (internal: includes hotel cost)">
            <div className="overflow-x-auto">
              <table className={tableCls}>
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Mode</th>
                    <th className="text-right">Taxable</th>
                    <th className="text-right">GST</th>
                    <th className="text-right">Total</th>
                    <th className="text-right">Hotel cost</th>
                  </tr>
                </thead>
                <tbody>
                  {(items as Row[]).map((i, n) => (
                    <tr key={n}>
                      <td>
                        {str(i.description)}
                        <br />
                        <span className="text-smoke">
                          {formatDate(str(i.start_date))} · ×{num(i.quantity)}
                        </span>
                      </td>
                      <td>{str(i.mode).replace("_", " ")}</td>
                      <td className="text-right">
                        <Money p={num(i.taxable)} />
                      </td>
                      <td className="text-right">
                        <Money p={num(i.tax)} />
                      </td>
                      <td className="text-right">
                        <Money p={num(i.total)} />
                      </td>
                      <td className="text-right text-smoke">
                        <Money p={num(i.net_cost)} />
                      </td>
                    </tr>
                  ))}
                  <tr>
                    <td colSpan={4}>Total · paid · refunded</td>
                    <td className="text-right">
                      <Money p={b.grand_total} />
                    </td>
                    <td className="text-right">
                      <Money p={b.amount_paid} /> · <Money p={b.amount_refunded} />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Panel>

          <Panel title="Payments, refunds and tax documents">
            <ul className="space-y-1.5 text-sm">
              {(payments as Row[]).map((p, n) => (
                <li key={`p${n}`}>
                  <Status s={str(p.status)} /> Payment ({str(p.purpose)}) <Money p={num(p.amount)} /> {p.method ? `by ${str(p.method)}` : ""}{" "}
                  <span className="font-mono text-xs text-smoke">{str(p.gateway_payment_id || p.gateway_order_id)}</span> <When at={str(p.captured_at || p.created_at)} />
                </li>
              ))}
              {(refunds as Row[]).map((r, n) => (
                <li key={`r${n}`}>
                  <Status s={str(r.status)} /> Refund <Money p={num(r.amount)} /> · {str(r.reason)} {r.error ? <span className="text-red-800">({str(r.error)})</span> : null} <When at={str(r.processed_at || r.created_at)} />
                </li>
              ))}
              {(documents as Row[]).map((d) => (
                <li key={str(d.id)}>
                  {str(d.kind).replace("_", " ")}{" "}
                  <Link className="font-mono underline" target="_blank" href={`/stays/documents/${str(d.id)}?k=${manageKey(id)}`}>
                    {str(d.number)}
                  </Link>{" "}
                  <Money p={num(d.total)} />
                </li>
              ))}
              {!payments.length && !refunds.length && !documents.length ? <li className="text-smoke">None yet.</li> : null}
            </ul>
          </Panel>

          <Panel title="Messages">
            <ul className="space-y-1 text-sm">
              {(notifications as Row[]).map((m) => (
                <li key={str(m.id)}>
                  <Status s={str(m.status)} /> {str(m.template).replace(/_/g, " ")} · {str(m.channel)} to {str(m.audience)} <When at={str(m.sent_at || m.created_at)} />
                  {m.last_error ? <span className="text-red-800"> ({str(m.last_error).slice(0, 120)})</span> : null}
                </li>
              ))}
              {!notifications.length ? <li className="text-smoke">None.</li> : null}
            </ul>
          </Panel>

          <Panel title="History">
            <ol className="space-y-1.5 text-sm">
              {history.map((h, n) => (
                <li key={n}>
                  <When at={h.created_at} /> · {h.action.replace(/_/g, " ")} · <span className="text-smoke">{h.actor_name ?? h.actor_type}</span>
                </li>
              ))}
            </ol>
          </Panel>
        </div>

        <div className="space-y-6">
          {ops && status === "on_request" ? (
            <Panel title="Hotel's answer" className="border-amber-300">
              <p className="mb-3 text-sm">Record the hotel&apos;s answer if they replied by phone or WhatsApp instead of using their link.</p>
              <div className="flex gap-3">
                <form action={respondAction}>
                  {hidden}
                  <input type="hidden" name="decision" value="accept" />
                  <button className={btnCls}>Confirm</button>
                </form>
                <form action={respondAction}>
                  {hidden}
                  <input type="hidden" name="decision" value="decline" />
                  <button className={btnLineCls}>Decline and refund</button>
                </form>
              </div>
            </Panel>
          ) : null}

          {ops && (status === "confirmed" || status === "checked_in") ? (
            <Panel title="Front desk">
              <div className="flex flex-wrap gap-3">
                {(status === "confirmed" && today >= checkIn
                  ? [
                      ["checked_in", "Checked in"],
                      ["no_show", "No-show"],
                    ]
                  : status === "checked_in"
                    ? [["completed", "Checked out"]]
                    : []
                ).map(([s, label]) => (
                  <form key={s} action={stayStatusAction}>
                    {hidden}
                    <input type="hidden" name="status" value={s} />
                    <button className={btnLineCls}>{label}</button>
                  </form>
                ))}
                {status === "confirmed" && today < checkIn ? <p className="text-sm text-smoke">Available from {formatDate(checkIn)}.</p> : null}
              </div>
            </Panel>
          ) : null}

          {ops && ["confirmed", "on_request", "pending_payment"].includes(status) ? (
            <Panel title="Cancel">
              <form action={cancelAction} className="space-y-3">
                {hidden}
                <Field label="Who is cancelling" hint="Guest: their policy decides the refund. Hotel or WanderMate: full refund.">
                  <select name="by" className={inputCls} defaultValue="wandermate">
                    <option value="guest">The guest (asked us)</option>
                    <option value="hotel">The hotel</option>
                    <option value="wandermate">WanderMate</option>
                  </select>
                </Field>
                <Field label="Reason (the guest sees this)">
                  <input name="reason" required minLength={3} className={inputCls} />
                </Field>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="confirm" value="yes" required /> I&apos;ve checked this is the right booking
                </label>
                <button className={btnDangerCls}>Cancel booking</button>
              </form>
            </Panel>
          ) : null}

          {fin && refundable > 0 ? (
            <Panel title="Refund">
              {refunds.some((r) => (r as Row).status === "failed") ? (
                <form action={retryRefundsAction} className="mb-4">
                  {hidden}
                  <button className={btnLineCls}>Retry failed refunds</button>
                </form>
              ) : null}
              <form action={manualRefundAction} className="space-y-3">
                {hidden}
                <Field label="Amount (₹)" hint={<>Up to <Money p={refundable} />. A credit note is issued against the invoice.</>}>
                  <input name="amount" inputMode="decimal" required className={inputCls} />
                </Field>
                <Field label="Reason">
                  <input name="reason" required minLength={5} className={inputCls} />
                </Field>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="confirm" value="yes" required /> Send this refund
                </label>
                <button className={btnLineCls}>Refund</button>
              </form>
            </Panel>
          ) : null}

          {ops && !b.erased_at ? (
            <Panel title="Resend to guest">
              <form action={resendAction} className="flex gap-2">
                {hidden}
                <select name="template" className={inputCls} defaultValue="booking_confirmed" aria-label="Message">
                  <option value="booking_confirmed">Confirmation</option>
                  <option value="on_request_pending">Request received</option>
                  <option value="balance_due">Balance reminder</option>
                  <option value="booking_cancelled">Cancellation</option>
                  <option value="booking_declined">Declined</option>
                </select>
                <button className={btnLineCls}>Resend</button>
              </form>
            </Panel>
          ) : null}

          <Panel title="Internal notes">
            {b.internal_notes ? <pre className="mb-3 whitespace-pre-wrap font-sans text-sm">{b.internal_notes}</pre> : <p className="mb-3 text-sm text-smoke">None.</p>}
            <form action={noteAction} className="space-y-2">
              {hidden}
              <textarea name="note" rows={3} required className={inputCls} aria-label="New note" />
              <button className={btnLineCls}>Add note</button>
            </form>
          </Panel>
        </div>
      </div>
    </>
  );
}
