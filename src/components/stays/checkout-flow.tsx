"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import { type CurrencyRates, ModeNote, PriceBreakdown } from "@/components/stays/price-breakdown";
import { payWithRazorpay } from "@/components/stays/razorpay-checkout";
import { readSource } from "@/components/stays/utm";
import type { PublicQuote } from "@/lib/stays/http";
import { formatDate, formatINR, nightsBetween } from "@/lib/stays/money";
import { describePolicy, type PaymentOption } from "@/lib/stays/quote";

type BaseRequest = {
  checkIn: string;
  checkOut: string;
  citySlug: string;
  packageSlug?: string;
  tierId?: string;
  rooms: { ratePlanId: string; rooms: number; adults: number; children: number }[];
};

type Slot = {
  slot_id: string;
  experience_id: string;
  name: string;
  description: string;
  slot_date: string;
  start_time: string;
  price_unit: "person" | "group";
  priceInclTax: number;
  left: number;
};

const OPTION_TITLE: Record<PaymentOption, string> = {
  full: "Pay in full now",
  advance_online: "Pay part now, the rest online before arrival",
  advance_on_arrival: "Pay part now, the rest on arrival",
};

const field = "mt-1.5 block min-h-12 w-full border border-ink/25 bg-paper px-3 text-ink focus:border-ink";

/**
 * Checkout on one page, in the brief's order: the stay, optional add-ons (none
 * pre-selected), guest details, the exact policy and consent, then payment.
 */
export function CheckoutFlow({
  base,
  propertyName,
  guests,
  rates,
}: {
  base: BaseRequest;
  propertyName: string;
  guests: { adults: number; children: number };
  rates: CurrencyRates | null;
}) {
  const router = useRouter();
  const [quote, setQuote] = useState<PublicQuote | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [addons, setAddons] = useState<Record<string, number>>({});
  const [g, setG] = useState({ name: "", email: "", mobile: "", nationality: "Indian", otherNationality: "", arrivalTime: "", specialRequests: "", gstin: "", businessName: "" });
  const [wantsGst, setWantsGst] = useState(false);
  const [terms, setTerms] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [changed, setChanged] = useState(false);
  const [paymentOption, setPaymentOption] = useState<PaymentOption | null>(null);

  const request = useMemo(
    () => ({
      ...base,
      experiences: Object.entries(addons).filter(([, n]) => n > 0).map(([slotId, quantity]) => ({ slotId, quantity })),
      ...(paymentOption ? { paymentOption } : {}),
    }),
    [base, addons, paymentOption],
  );

  const refresh = useCallback(async () => {
    const r = await fetch("/api/stays/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(request) });
    const d = await r.json();
    if (r.ok) {
      setQuote(d.quote);
      setQuoteError(null);
    } else setQuoteError(d.error ?? "These dates are no longer available.");
  }, [request]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch the live quote
    refresh().catch(() => setQuoteError("Couldn't load prices. Please refresh."));
  }, [refresh]);

  useEffect(() => {
    fetch(`/api/stays/addons?city=${base.citySlug}&from=${base.checkIn}&to=${base.checkOut}`)
      .then((r) => (r.ok ? r.json() : { slots: [] }))
      .then((d: { slots: Slot[] }) => setSlots(d.slots))
      .catch(() => {});
  }, [base.citySlug, base.checkIn, base.checkOut]);

  const partySize = guests.adults + guests.children;
  const byExperience = useMemo(() => {
    const m = new Map<string, Slot[]>();
    for (const s of slots) m.set(s.experience_id, [...(m.get(s.experience_id) ?? []), s]);
    return [...m.values()];
  }, [slots]);

  const nationality = g.nationality === "Other" ? g.otherNationality : g.nationality;
  const policies = quote ? [...new Map(quote.items.filter((i) => i.kind === "room").map((i) => [i.policy.summary, i.policy])).values()] : [];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!quote) return;
    setError(null);
    setBusy("Holding your room…");
    try {
      const res = await fetch("/api/stays/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quote: request,
          guest: { ...g, nationality, gstin: wantsGst ? g.gstin : "", businessName: wantsGst ? g.businessName : "" },
          acceptTerms: terms,
          marketingOptIn: marketing,
          expectedTotal: quote.totals.total,
          expectedMode: quote.mode,
          expectedDueNow: quote.totals.dueNow,
          source: readSource(),
        }),
      });
      const d = await res.json();
      if (res.status === 409 && d.code === "changed") {
        setQuote(d.quote);
        setChanged(true);
        setBusy(null);
        return;
      }
      if (!res.ok) throw new Error(d.error ?? "Something went wrong.");

      let verify: Response;
      if (d.fake) {
        setBusy("Test mode: simulating payment…");
        verify = await fetch("/api/stays/payments/fake", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId: d.orderId }) });
      } else {
        setBusy("Waiting for payment…");
        const paid = await payWithRazorpay({
          keyId: d.keyId,
          orderId: d.orderId,
          amount: d.amount,
          description: `${propertyName}, ${formatDate(base.checkIn)}`,
          prefill: d.prefill,
        });
        if (!paid) {
          setBusy(null);
          setError("Payment was not completed. Your room stays held for a few minutes if you'd like to try again.");
          return;
        }
        setBusy("Confirming your payment…");
        verify = await fetch("/api/stays/payments/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(paid) });
      }
      const v = await verify.json();
      // Even if this check fails, the gateway's webhook confirms the booking: send the guest to it.
      router.push(`${v.managePath ?? d.managePath}&new=1`);
    } catch (err) {
      setBusy(null);
      setError((err as Error).message);
    }
  }

  const nights = nightsBetween(base.checkIn, base.checkOut);

  return (
    <form onSubmit={submit} className="grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:gap-16" noValidate={false}>
      <div className="space-y-12">
        <section aria-labelledby="s1">
          <h2 id="s1" className="display text-4xl">
            1. Your stay
          </h2>
          <p className="mt-3 text-ink-2">
            {propertyName}
            {quote?.tier ? ` · ${quote.tier.name}` : ""} · {formatDate(base.checkIn)} to {formatDate(base.checkOut)} · {nights} night{nights > 1 ? "s" : ""} · {guests.adults} adult
            {guests.adults > 1 ? "s" : ""}
            {guests.children ? `, ${guests.children} child${guests.children > 1 ? "ren" : ""}` : ""}
          </p>
          {quote ? <div className="mt-4"><ModeNote mode={quote.mode} checkInTime={quote.checkInTime} /></div> : null}
        </section>

        {byExperience.length ? (
          <section aria-labelledby="s2">
            <h2 id="s2" className="display text-4xl">
              2. Add experiences <span className="text-2xl text-smoke">(optional)</span>
            </h2>
            <p className="mt-3 text-sm text-ink-2">Nothing here is selected unless you choose it.</p>
            <ul className="mt-6 space-y-6">
              {byExperience.map((group) => {
                const first = group[0];
                const chosen = group.find((s) => addons[s.slot_id]);
                return (
                  <li key={first.experience_id} className="border border-ink/15 p-4">
                    <p className="font-medium">{first.name}</p>
                    <p className="mt-1 text-sm text-ink-2">{first.description}</p>
                    <p className="mt-1 text-sm">
                      {formatINR(first.priceInclTax)} {first.price_unit === "person" ? "per person" : "per group"}, taxes included
                    </p>
                    <label className="mt-3 block text-sm">
                      <span className="label">When</span>
                      <select
                        className={field}
                        value={chosen?.slot_id ?? ""}
                        onChange={(e) => {
                          const next = { ...addons };
                          for (const s of group) delete next[s.slot_id];
                          if (e.target.value) next[e.target.value] = first.price_unit === "group" ? 1 : partySize;
                          setAddons(next);
                        }}
                      >
                        <option value="">Not added</option>
                        {group.map((s) => (
                          <option key={s.slot_id} value={s.slot_id} disabled={s.left < (s.price_unit === "group" ? 1 : partySize)}>
                            {formatDate(s.slot_date, { weekday: "short", day: "numeric", month: "short" })} at {s.start_time.slice(0, 5)}
                            {s.left < (s.price_unit === "group" ? 1 : partySize) ? " (full)" : ""}
                          </option>
                        ))}
                      </select>
                    </label>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        <section aria-labelledby="s3">
          <h2 id="s3" className="display text-4xl">
            {byExperience.length ? "3" : "2"}. Lead guest
          </h2>
          <p className="mt-3 text-sm text-ink-2">We ask only for what the hotel needs for your booking. No account needed.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm sm:col-span-2">
              <span className="label">Full name (as on ID)</span>
              <input required autoComplete="name" className={field} value={g.name} onChange={(e) => setG({ ...g, name: e.target.value })} />
            </label>
            <label className="block text-sm">
              <span className="label">Mobile</span>
              <input required type="tel" autoComplete="tel" inputMode="tel" placeholder="+91" className={field} value={g.mobile} onChange={(e) => setG({ ...g, mobile: e.target.value })} />
            </label>
            <label className="block text-sm">
              <span className="label">Email</span>
              <input required type="email" autoComplete="email" className={field} value={g.email} onChange={(e) => setG({ ...g, email: e.target.value })} />
            </label>
            <label className="block text-sm">
              <span className="label">Nationality</span>
              <select className={field} value={g.nationality} onChange={(e) => setG({ ...g, nationality: e.target.value })}>
                <option>Indian</option>
                <option>Other</option>
              </select>
            </label>
            {g.nationality === "Other" ? (
              <label className="block text-sm">
                <span className="label">Which country?</span>
                <input required autoComplete="country-name" className={field} value={g.otherNationality} onChange={(e) => setG({ ...g, otherNationality: e.target.value })} />
              </label>
            ) : (
              <span className="hidden sm:block" />
            )}
            {g.nationality === "Other" ? (
              <p className="text-xs text-smoke sm:col-span-2">
                Hotels register foreign guests with the authorities (Form C) at check-in from your passport. We don&apos;t ask you to upload it.
              </p>
            ) : null}
            <label className="block text-sm">
              <span className="label">Arrival time (optional)</span>
              <input className={field} placeholder="e.g. 3 pm, by train" value={g.arrivalTime} onChange={(e) => setG({ ...g, arrivalTime: e.target.value })} />
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="label">Special requests (optional)</span>
              <textarea rows={3} className={`${field} py-2`} value={g.specialRequests} onChange={(e) => setG({ ...g, specialRequests: e.target.value })} />
            </label>
            <label className="flex items-center gap-3 text-sm sm:col-span-2">
              <input type="checkbox" className="size-5 accent-ink" checked={wantsGst} onChange={(e) => setWantsGst(e.target.checked)} />
              Add business GST details to the invoice
            </label>
            {wantsGst ? (
              <>
                <label className="block text-sm">
                  <span className="label">GSTIN</span>
                  <input className={field} value={g.gstin} onChange={(e) => setG({ ...g, gstin: e.target.value.toUpperCase() })} maxLength={15} />
                </label>
                <label className="block text-sm">
                  <span className="label">Business name</span>
                  <input className={field} value={g.businessName} onChange={(e) => setG({ ...g, businessName: e.target.value })} />
                </label>
              </>
            ) : null}
          </div>
        </section>

        {quote ? (
          <section aria-labelledby="s-pay">
            <h2 id="s-pay" className="display text-4xl">
              {byExperience.length ? "4" : "3"}. How you&apos;d like to pay
            </h2>
            {quote.totals.options.length > 1 ? (
              <fieldset className="mt-6 space-y-3">
                <legend className="sr-only">Payment option</legend>
                {quote.totals.options.map((o) => (
                  <label
                    key={o.option}
                    className={`flex cursor-pointer items-start gap-3 border p-4 text-sm ${quote.totals.paymentOption === o.option ? "border-ink" : "border-ink/15"}`}
                  >
                    <input
                      type="radio"
                      name="paymentOption"
                      className="mt-0.5 size-5 shrink-0 accent-ink"
                      checked={quote.totals.paymentOption === o.option}
                      onChange={() => setPaymentOption(o.option)}
                    />
                    <span>
                      <span className="block font-medium">{OPTION_TITLE[o.option]}</span>
                      <span className="mt-1 block text-ink-2">
                        {o.option === "full"
                          ? `${formatINR(o.dueNow)} now. Nothing more to pay.`
                          : o.option === "advance_online"
                            ? `${formatINR(o.dueNow)} now, ${formatINR(o.balance)} online by ${formatDate(o.balanceDueDate!)}. We send a payment link before then.`
                            : `${formatINR(o.dueNow)} now, ${formatINR(o.balance)} when you arrive: pay at check-in through our concierge's link or QR code, or online from Manage booking any time before.`}
                      </span>
                    </span>
                  </label>
                ))}
              </fieldset>
            ) : (
              <p className="mt-3 text-sm text-ink-2">
                {quote.totals.fullOnlyReason === "festival"
                  ? `These dates fall on ${quote.festivals.join(", ")}: festival stays are paid in full when you book.`
                  : quote.totals.fullOnlyReason === "close_to_arrival"
                    ? "Your stay is close enough that it is paid in full when you book."
                    : "This rate is paid in full when you book."}
              </p>
            )}
          </section>
        ) : null}

        <section aria-labelledby="s4">
          <h2 id="s4" className="display text-4xl">
            {(byExperience.length ? 4 : 3) + (quote ? 1 : 0)}. Cancellation and consent
          </h2>
          {policies.map((p) => (
            <div key={p.summary} className="mt-4 border-l-2 border-ochre bg-paper p-4 text-sm">
              <p className="font-medium">{p.name} policy for this booking</p>
              <ul className="mt-2 space-y-1 text-ink-2">
                {describePolicy(p, base.checkIn).map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-smoke">Times are the hotel&apos;s check-in time, India time. If the hotel or we cancel, you get a full refund.</p>
            </div>
          ))}
          <label className="mt-6 flex items-start gap-3 text-sm">
            <input type="checkbox" required className="mt-0.5 size-5 shrink-0 accent-ink" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
            <span>
              I accept the{" "}
              <Link href="/stays/legal/terms" target="_blank" className="ul">
                booking terms
              </Link>{" "}
              and the cancellation policy above.
            </span>
          </label>
          <label className="mt-4 flex items-start gap-3 text-sm">
            <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-ink" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} />
            <span>Send me WanderMate offers and festival dates by email or WhatsApp. Optional; you can stop at any time.</span>
          </label>
        </section>
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="border border-ink/15 bg-paper p-5 md:p-6">
          <p className="label">Price</p>
          <div className="mt-3" aria-live="polite">
            {quoteError ? (
              <p className="text-sm text-red-800">
                {quoteError} <Link href={`/stays/${base.citySlug}`} className="ul">Choose other dates</Link>
              </p>
            ) : quote ? (
              <PriceBreakdown quote={quote} rates={rates} />
            ) : (
              <p className="text-sm text-smoke">Checking live price…</p>
            )}
          </div>
          {changed ? (
            <p role="alert" className="mt-4 bg-amber-50 p-3 text-sm text-amber-950">
              The price or availability changed since you started. Please check the new total above, then pay again.
            </p>
          ) : null}
          {quote ? (
            <>
              <button
                type="submit"
                disabled={!!busy || !terms || !!quoteError}
                className="label mt-6 min-h-14 w-full bg-ochre px-6 text-bone transition-colors hover:bg-ink disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busy ?? `Pay ${formatINR(quote.totals.dueNow)} securely`}
              </button>
              <p className="mt-3 text-xs leading-relaxed text-smoke">
                {policies[0]?.summary}{" "}
                <Link href="/stays/legal/terms" target="_blank" className="ul">
                  Terms
                </Link>{" "}
                ·{" "}
                <Link href="/stays/legal/privacy" target="_blank" className="ul">
                  Privacy
                </Link>
                . Payments by Razorpay: UPI, cards, net banking and wallets. We never see or store your card details.
              </p>
              {!terms ? <p className="mt-2 text-xs text-smoke">Tick the booking terms to continue.</p> : null}
            </>
          ) : null}
          {error ? (
            <p role="alert" className="mt-4 text-sm text-red-800">
              {error}
            </p>
          ) : null}
        </div>
      </aside>
    </form>
  );
}
