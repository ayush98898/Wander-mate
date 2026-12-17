import type { PublicQuote } from "@/lib/stays/http";
import type { Totals } from "@/lib/stays/quote";
import { formatDate, formatINR, formatINRExact, pct } from "@/lib/stays/money";

/**
 * The full price, item by item, with GST by rate and the amount due now. Every
 * rupee the guest will pay is on this card before they reach the payment step.
 */
export function PriceBreakdown({ quote, compact = false, rates }: { quote: PublicQuote; compact?: boolean; rates?: CurrencyRates | null }) {
  const t = quote.totals;
  return (
    <div className="text-sm">
      <ul className="divide-y divide-ink/10">
        {quote.items.map((i, n) => (
          <li key={n} className="flex items-start justify-between gap-4 py-3">
            <span>
              <span className="block">{i.description}</span>
              {i.kind === "experience" ? <span className="block text-xs text-smoke">{formatDate(i.startDate)}</span> : null}
            </span>
            <span className="shrink-0 text-right">{formatINR(i.total)}</span>
          </li>
        ))}
      </ul>
      {!compact ? (
        <dl className="mt-2 space-y-1 border-t border-ink/15 pt-3 text-ink-2">
          <div className="flex justify-between">
            <dt>Price before tax</dt>
            <dd>{formatINRExact(t.taxable)}</dd>
          </div>
          {t.taxByRate.map((r) => (
            <div key={r.gst_bps} className="flex justify-between">
              <dt>
                GST at {pct(r.gst_bps)} on {formatINRExact(r.taxable)}
              </dt>
              <dd>{formatINRExact(r.tax)}</dd>
            </div>
          ))}
          <div className="flex justify-between text-xs text-smoke">
            <dt>Booking or convenience fees</dt>
            <dd>None</dd>
          </div>
        </dl>
      ) : null}
      <div className="mt-3 flex items-baseline justify-between border-t border-ink pt-3">
        <span className="label">Total, taxes included</span>
        <strong className="display text-3xl font-normal">{formatINR(t.total)}</strong>
      </div>
      {rates ? <ReferencePrice paise={t.total} rates={rates} /> : null}
      <p className="mt-2 text-ink-2">{paymentLine(t)}</p>
    </div>
  );
}

export function ModeNote({ mode, checkInTime }: { mode: "instant" | "on_request"; checkInTime?: string }) {
  return mode === "instant" ? (
    <p className="text-sm text-emerald-800">
      <strong className="font-medium">Instant confirmation.</strong> Your booking is confirmed as soon as you pay
      {checkInTime ? `; check-in from ${checkInTime.slice(0, 5)}` : ""}.
    </p>
  ) : (
    <p className="text-sm text-amber-900">
      <strong className="font-medium">On request.</strong> These dates need the hotel&apos;s confirmation. We take your payment and the hotel answers within 2 hours
      (counted between 8 am and 10 pm, India time). If they can&apos;t confirm, or don&apos;t answer in time, we refund you in full automatically.
    </p>
  );
}

/** What is paid now and later, in one plain sentence. */
export function paymentLine(t: Pick<Totals, "paymentOption" | "dueNow" | "balance" | "balanceDueDate">) {
  if (t.balance <= 0) return "Paid in full now.";
  if (t.paymentOption === "advance_on_arrival") {
    return `Pay ${formatINR(t.dueNow)} now and ${formatINR(t.balance)} on arrival, at check-in or online any time before.`;
  }
  return `Pay ${formatINR(t.dueNow)} now and ${formatINR(t.balance)} by ${formatDate(t.balanceDueDate!)}. We send a payment link before then.`;
}

export type CurrencyRates = { USD: number; GBP: number; EUR: number; asOf: string };

/** Approximate amounts in other currencies. The guest is always charged in rupees. */
export function ReferencePrice({ paise, rates }: { paise: number; rates: CurrencyRates }) {
  const rupees = paise / 100;
  const fmt = (code: "USD" | "GBP" | "EUR") =>
    new Intl.NumberFormat("en-GB", { style: "currency", currency: code, maximumFractionDigits: 0 }).format(rupees / rates[code]);
  return (
    <p className="mt-1 text-right text-xs text-smoke">
      About {fmt("USD")} · {fmt("GBP")} · {fmt("EUR")}. For reference only; you are charged in INR.
    </p>
  );
}
