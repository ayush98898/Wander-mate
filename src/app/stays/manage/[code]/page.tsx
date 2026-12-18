import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { AutoRefresh } from "@/components/stays/auto-refresh";
import { ExtrasPanel } from "@/components/stays/extras-panel";
import { ManageActions } from "@/components/stays/manage-actions";
import { MarketingConsent } from "@/components/stays/marketing-consent";
import { StaysBand } from "@/components/stays/ui";
import { bookingDetail } from "@/lib/stays/booking";
import { getSettings } from "@/lib/stays/settings";
import { one } from "@/lib/stays/db";
import { checkManageKey } from "@/lib/stays/http";
import { formatDate, formatINR, formatINRExact, todayIST } from "@/lib/stays/money";
import { extrasOffer } from "@/lib/stays/extras";
import { describePolicy } from "@/lib/stays/quote";

export const metadata: Metadata = { title: "Your booking", robots: { index: false, follow: false } };

type Props = { params: Promise<{ code: string }>; searchParams: Promise<Record<string, string | undefined>> };

const STATUS: Record<string, { title: string; body: string }> = {
  pending_payment: { title: "Confirming your payment", body: "This usually takes a few seconds. This page updates by itself." },
  on_request: { title: "Waiting for the hotel", body: "We've received your payment. The hotel is confirming your dates." },
  confirmed: { title: "Your stay is confirmed", body: "Your voucher and GST invoice are below and on their way by email." },
  checked_in: { title: "Enjoy your stay", body: "Our concierge is a call or message away." },
  completed: { title: "Thank you for staying", body: "We hope Kashi stays with you." },
  declined: { title: "The hotel couldn't confirm", body: "Your full payment is being refunded to the original payment method." },
  expired: { title: "Payment not completed", body: "This checkout expired before payment, and nothing was charged. If money left your account, it is refunded automatically." },
  cancelled_by_guest: { title: "Booking cancelled", body: "Your refund, if any, is shown below." },
  cancelled_by_wandermate: { title: "Booking cancelled by WanderMate", body: "We've refunded you in full. We're sorry, and will be in touch." },
  cancelled_by_hotel: { title: "Booking cancelled by the hotel", body: "We've refunded you in full and will help you find another stay." },
  no_show: { title: "Marked as no-show", body: "Please contact us if this is wrong." },
};

export default async function ManageBooking({ params, searchParams }: Props) {
  await connection();
  const support = (await getSettings()).contacts;
  const { code } = await params;
  const { k, new: fresh } = await searchParams;
  const row = await one<{ id: string }>(`SELECT id FROM bookings WHERE code = upper($1)`, [decodeURIComponent(code)]);
  if (!row || !checkManageKey(row.id, k)) notFound();
  const b = (await bookingDetail(row.id))!;
  const s = STATUS[b.status];
  const paid = b.amount_paid - b.amount_refunded;
  const balance = ["confirmed", "checked_in"].includes(b.status) ? Math.max(0, b.grand_total - paid) : 0;
  const roomPolicy = b.items.find((i) => i.kind === "room")?.cancellation_policy;
  const linkQs = `code=${encodeURIComponent(b.code)}&k=${k}`;
  const extras = await extrasOffer(b.id);
  const respondBy = b.respond_by ? new Date(b.respond_by).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }) : null;

  return (
    <>
      {b.status === "pending_payment" || b.status === "on_request" ? <AutoRefresh seconds={b.status === "pending_payment" ? 4 : 60} /> : null}
      <StaysBand label={`Booking ${b.code}`} title={s.title} intro={b.status === "on_request" && respondBy ? `${s.body} You'll hear from us by ${respondBy}.` : s.body}>
        {fresh && b.status === "confirmed" ? <p className="mt-6 text-bone/80">Booking ID {b.code}. Keep it handy for check-in.</p> : null}
      </StaysBand>

      <div className="wrap grid gap-14 py-14 md:py-20 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-12">
          <section>
            <h2 className="display text-4xl">
              <Link href={`/stays/${b.city_slug}/${b.property_slug}`} className="ul">
                {b.property_name}
              </Link>
            </h2>
            <p className="mt-2 text-ink-2">{b.address}</p>
            <dl className="mt-6 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
              <div>
                <dt className="label text-smoke">Check-in</dt>
                <dd className="mt-1">
                  {formatDate(b.check_in)}, from {b.check_in_time.slice(0, 5)}
                </dd>
              </div>
              <div>
                <dt className="label text-smoke">Check-out</dt>
                <dd className="mt-1">
                  {formatDate(b.check_out)}, by {b.check_out_time.slice(0, 5)}
                </dd>
              </div>
              <div>
                <dt className="label text-smoke">Guests</dt>
                <dd className="mt-1">
                  {b.adults} adult{b.adults > 1 ? "s" : ""}
                  {b.children ? `, ${b.children} child${b.children > 1 ? "ren" : ""}` : ""}
                </dd>
              </div>
              <div>
                <dt className="label text-smoke">Lead guest</dt>
                <dd className="mt-1">{b.guest_name}</dd>
              </div>
            </dl>
          </section>

          <section>
            <h2 className="label">What you booked{b.tier_name ? `: ${b.tier_name}` : ""}</h2>
            <ul className="mt-3 divide-y divide-ink/10 border-y border-ink/10 text-sm">
              {b.items.map((i, n) => (
                <li key={n} className="flex justify-between gap-4 py-3">
                  <span>
                    {i.description}
                    {i.kind !== "room" ? <span className="block text-xs text-smoke">{formatDate(i.start_date)}</span> : null}
                  </span>
                  <span>{formatINR(i.total)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-3 space-y-1 text-sm">
              <div className="flex justify-between">
                <dt>Total, taxes included</dt>
                <dd>{formatINRExact(b.grand_total)}</dd>
              </div>
              <div className="flex justify-between text-ink-2">
                <dt>Of which GST</dt>
                <dd>{formatINRExact(b.tax_total)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Paid</dt>
                <dd>{formatINRExact(b.amount_paid)}</dd>
              </div>
              {b.amount_refunded ? (
                <div className="flex justify-between">
                  <dt>Refunded</dt>
                  <dd>{formatINRExact(b.amount_refunded)}</dd>
                </div>
              ) : null}
              {balance ? (
                <div className="flex justify-between font-medium">
                  <dt>
                    {b.payment_option === "advance_on_arrival"
                      ? "Balance due on arrival (or pay online now)"
                      : `Balance due${b.balance_due_date ? ` by ${formatDate(b.balance_due_date)}` : ""}`}
                  </dt>
                  <dd>{formatINRExact(balance)}</dd>
                </div>
              ) : null}
            </dl>
          </section>

          {b.refunds.length ? (
            <section>
              <h2 className="label">Refunds</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {b.refunds.map((r, n) => (
                  <li key={n}>
                    {formatINRExact(r.amount)} ·{" "}
                    {r.status === "processed"
                      ? `sent ${formatDate(r.processed_at!.slice(0, 10))}; banks take 5–7 working days`
                      : r.status === "failed"
                        ? "failed; our team has been alerted"
                        : "being processed"}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {extras.open ? (
            <ExtrasPanel
              code={b.code}
              k={k!}
              guests={b.adults + b.children}
              upgrades={extras.upgrades}
              addons={extras.addons}
              settlement={extras.settlement}
              optedOut={extras.optedOut}
              currentTier={b.tier_name}
            />
          ) : null}

          {roomPolicy ? (
            <section>
              <h2 className="label">Cancellation policy for this booking</h2>
              <ul className="mt-3 space-y-1 text-sm text-ink-2">
                {describePolicy(roomPolicy, b.check_in).map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <aside className="space-y-10">
          {["confirmed", "checked_in", "completed", "cancelled_by_guest", "cancelled_by_hotel", "cancelled_by_wandermate"].includes(b.status) ? (
            <section className="border border-ink/15 bg-paper p-5">
              <h2 className="label">Documents</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {b.status !== "cancelled_by_guest" && b.status.startsWith("cancelled") === false ? (
                  <li>
                    <Link href={`/stays/manage/${encodeURIComponent(b.code)}/voucher?k=${k}`} className="ul">
                      Booking voucher
                    </Link>
                  </li>
                ) : null}
                {b.documents.map((d) => (
                  <li key={d.id}>
                    <Link href={`/stays/documents/${d.id}?${linkQs}`} className="ul">
                      {d.kind === "credit_note" ? "Credit note" : "GST invoice"} {d.number}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          <ManageActions
            code={b.code}
            k={k!}
            balanceDue={balance}
            canCancel={["confirmed", "on_request"].includes(b.status) && b.check_in >= todayIST()}
            canChange={b.status === "confirmed" && b.check_in > todayIST()}
          />
          <MarketingConsent code={b.code} k={k!} initial={b.marketing_opt_in} />
          <section className="text-sm text-ink-2">
            <h2 className="label text-ink">Help</h2>
            <p className="mt-2">
              WanderMate concierge: {support.supportPhone} · {support.supportEmail}
            </p>
            <p className="mt-2">
              Something wrong? <Link href="/stays/legal/grievance" className="ul">Raise a complaint</Link> and get a ticket number.
            </p>
          </section>
        </aside>
      </div>
    </>
  );
}
