import type { PublicQuote } from "@/lib/stays/http";
import { formatDate, formatINR, formatINRExact, pct } from "@/lib/stays/money";

/**
 * The full price, item by item, with GST by rate and the amount due now. Every
 * rupee the guest will pay is on this card before they reach the payment step.
 */
export function PriceBreakdown({ quote, compact = false }: { quote: PublicQuote; compact?: boolean }) {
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
            <span className="shrink-0 text-right">
              {i.wasTotal ? (
                <span className="block text-xs text-smoke">
                  <s aria-label={`was ${formatINR(i.wasTotal)}`}>{formatINR(i.wasTotal)}</s>{" "}
                  <span className="sr-only">lowest price in the previous 30 days</span>
                </span>
              ) : null}
              {formatINR(i.total)}
            </span>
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
      {t.balance > 0 ? (
        <p className="mt-2 text-ink-2">
          Pay <strong className="font-medium">{formatINR(t.dueNow)}</strong> now and {formatINR(t.balance)} by {formatDate(t.balanceDueDate!)}. We send a
          payment link before then.
        </p>
      ) : (
        <p className="mt-2 text-ink-2">Paid in full now.</p>
      )}
      {quote.items.some((i) => i.wasTotal) ? (
        <p className="mt-2 text-xs text-smoke">Struck-through prices are the lowest price for the same stay in the 30 days before today&apos;s price.</p>
      ) : null}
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
      <strong className="font-medium">On request.</strong> These dates need the hotel&apos;s confirmation. We take your payment, the hotel answers within a few hours,
      and if they can&apos;t confirm we refund you in full automatically.
    </p>
  );
}
