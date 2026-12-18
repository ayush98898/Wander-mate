"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { AddOnPicker } from "@/components/stays/addon-picker";
import { payWithRazorpay } from "@/components/stays/razorpay-checkout";
import type { AddOnOffer } from "@/lib/stays/addons";
import type { UpgradeOffer } from "@/lib/stays/extras";
import type { PublicExtras } from "@/lib/stays/http";
import { formatDate, formatINR, formatINRExact } from "@/lib/stays/money";
import { cn } from "@/lib/utils";

/**
 * Upgrade & add-ons, on the booking page until each cut-off. The price is
 * shown in full before anything is charged; with a balance still due it is
 * added to the balance, otherwise it is paid separately.
 */
export function ExtrasPanel({
  code,
  k,
  guests,
  upgrades,
  addons,
  settlement,
  optedOut,
  currentTier,
}: {
  code: string;
  k: string;
  guests: number;
  upgrades: UpgradeOffer[];
  addons: AddOnOffer[];
  settlement: "pay_now" | "balance";
  optedOut: boolean;
  currentTier: string | null;
}) {
  const router = useRouter();
  const [tierId, setTierId] = useState<string | null>(null);
  const [picks, setPicks] = useState<Record<string, number>>({});
  const [quote, setQuote] = useState<PublicExtras | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [stop, setStop] = useState(optedOut);

  const request = { tierId, addons: Object.entries(picks).map(([slotId, quantity]) => ({ slotId, quantity })) };
  const post = (url: string, extra: object = {}) =>
    fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code, k, ...request, ...extra }) }).then(async (r) => ({
      ok: r.ok,
      status: r.status,
      d: await r.json(),
    }));
  const changed = () => setQuote(null);

  async function review() {
    setBusy(true);
    setMsg(null);
    const { ok, d } = await post("/api/stays/manage/extras/quote");
    setBusy(false);
    if (ok) setQuote(d.quote);
    else setMsg({ ok: false, text: d.error });
  }

  async function confirm() {
    if (!quote) return;
    setBusy(true);
    setMsg(null);
    const { ok, status, d } = await post("/api/stays/manage/extras", { expectedTotal: quote.total });
    if (!ok) {
      setBusy(false);
      if (status === 409 && d.quote) setQuote(d.quote);
      return setMsg({ ok: false, text: d.error });
    }
    if (d.settlement === "pay_now") {
      if (d.fake) {
        await fetch("/api/stays/payments/fake", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId: d.orderId }) });
      } else {
        const paid = await payWithRazorpay({ keyId: d.keyId, orderId: d.orderId, amount: d.amount, description: `Additions to ${code}`, prefill: d.prefill });
        if (!paid) {
          setBusy(false);
          return setMsg({ ok: false, text: "Payment not completed. Nothing was added. Your places are held for a few minutes if you'd like to try again." });
        }
        await fetch("/api/stays/payments/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(paid) });
      }
    }
    setBusy(false);
    setQuote(null);
    setPicks({});
    setTierId(null);
    setMsg({ ok: true, text: d.settlement === "balance" ? "Added to your booking and your balance. Your updated invoice and voucher are below." : "Added to your booking. Your invoice is below." });
    router.refresh();
  }

  const nothing = !upgrades.length && !addons.length;

  return (
    <section id="extras" className="scroll-mt-24">
      <h2 className="display text-4xl">Upgrade &amp; add-ons</h2>
      {nothing ? (
        <p className="mt-3 text-sm text-ink-2">Nothing more can be added online for your dates now. Our concierge can still help.</p>
      ) : (
        <p className="mt-3 text-sm text-ink-2">
          Open until each one&apos;s cut-off.{" "}
          {settlement === "balance" ? "What you add goes on your balance; nothing is charged now." : "What you add is paid separately, with its own GST invoice."}
        </p>
      )}

      {upgrades.length ? (
        <fieldset className="mt-6">
          <legend className="label text-ochre">Upgrade your stay{currentTier ? ` from ${currentTier}` : ""}</legend>
          <div className="mt-3 space-y-2">
            {upgrades.map((u) => (
              <label key={u.tierId} className={cn("flex cursor-pointer items-start gap-3 border p-4 text-sm", tierId === u.tierId ? "border-ink" : "border-ink/15")}>
                <input
                  type="checkbox"
                  className="mt-1 accent-ink"
                  checked={tierId === u.tierId}
                  onChange={() => {
                    setTierId(tierId === u.tierId ? null : u.tierId);
                    changed();
                  }}
                />
                <span className="flex-1">
                  <span className="block font-medium">{u.name}</span>
                  <span className="block text-ink-2">Adds {u.adds.join(", ")}</span>
                </span>
                <span className="shrink-0">+{formatINR(u.total)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      {addons.length ? (
        <div className="mt-8">
          <AddOnPicker
            offers={addons}
            value={picks}
            guests={guests}
            onChange={(v) => {
              setPicks(v);
              changed();
            }}
          />
        </div>
      ) : null}

      {!nothing ? (
        <div className="mt-6 border-t border-ink/15 pt-5" aria-live="polite">
          {quote ? (
            <div className="text-sm">
              <ul className="divide-y divide-ink/10">
                {quote.items.map((i, n) => (
                  <li key={n} className="flex justify-between gap-4 py-2">
                    <span>
                      {i.description}
                      <span className="block text-xs text-smoke">{formatDate(i.startDate)}</span>
                    </span>
                    <span>{formatINR(i.total)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 flex justify-between font-medium">
                <span>Total, taxes included</span>
                <span>{formatINRExact(quote.total)}</span>
              </p>
              <button type="button" disabled={busy} onClick={confirm} className="label mt-4 min-h-12 w-full bg-ochre px-6 text-bone hover:bg-ink disabled:opacity-50">
                {quote.settlement === "balance" ? `Add ${formatINR(quote.total)} to my balance` : `Pay ${formatINR(quote.total)} securely`}
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={busy || (!tierId && !Object.keys(picks).length)}
              onClick={review}
              className="label min-h-12 w-full border border-ink px-6 hover:bg-ink hover:text-bone disabled:opacity-40"
            >
              See the price
            </button>
          )}
        </div>
      ) : null}
      {msg ? <p className={cn("mt-3 text-sm", msg.ok ? "text-emerald-800" : "text-red-800")}>{msg.text}</p> : null}

      <label id="addon-tips" className="mt-6 flex items-start gap-2 text-xs text-smoke">
        <input
          type="checkbox"
          className="mt-0.5 accent-ink"
          checked={stop}
          onChange={async (e) => {
            setStop(e.target.checked);
            await post("/api/stays/manage/addon-tips", { optOut: e.target.checked });
          }}
        />
        No more suggestions: don&apos;t email me ideas for this stay before I arrive.
      </label>
    </section>
  );
}
