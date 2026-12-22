"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { payWithRazorpay } from "@/components/stays/razorpay-checkout";
import { formatINR } from "@/lib/stays/money";

type Preview = { refund: number; retained: number; creditValue: number };

export function ManageActions({
  code,
  k,
  canCancel,
  balanceDue,
  canChange,
}: {
  code: string;
  k: string;
  canCancel: boolean;
  balanceDue: number;
  canChange: boolean;
}) {
  const router = useRouter();
  const [preview, setPreview] = useState<Preview | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [change, setChange] = useState("");
  const post = (url: string, body: object) =>
    fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code, k, ...body }) }).then(async (r) => ({ ok: r.ok, d: await r.json() }));

  return (
    <div className="space-y-10">
      {balanceDue > 0 ? (
        <section>
          <h2 className="display text-3xl">Balance</h2>
          <p className="mt-2 text-ink-2">{formatINR(balanceDue)} is still due on this booking.</p>
          <button
            type="button"
            disabled={busy}
            className="label mt-4 min-h-12 bg-ochre px-6 text-bone hover:bg-ink disabled:opacity-50"
            onClick={async () => {
              setBusy(true);
              setMsg(null);
              const { ok, d } = await post("/api/stays/manage/balance", {});
              if (!ok) {
                setBusy(false);
                return setMsg(d.error);
              }
              if (d.fake) {
                await fetch("/api/stays/payments/fake", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId: d.orderId }) });
              } else {
                const paid = await payWithRazorpay({ keyId: d.keyId, orderId: d.orderId, amount: d.amount, description: `Balance for ${code}`, prefill: d.prefill });
                if (paid) await fetch("/api/stays/payments/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(paid) });
              }
              setBusy(false);
              router.refresh();
            }}
          >
            Pay {formatINR(balanceDue)}
          </button>
        </section>
      ) : null}

      {canChange ? (
        <section>
          <h2 className="display text-3xl">Change dates or rooms</h2>
          <p className="mt-2 text-sm text-ink-2">Tell us what you&apos;d like. We check availability, and any difference in price is charged or refunded.</p>
          <form
            className="mt-4"
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              const { ok, d } = await post("/api/stays/manage/change", { message: change });
              setBusy(false);
              setMsg(ok ? "Thanks. We'll reply by email within a working day." : d.error);
              if (ok) setChange("");
            }}
          >
            <label className="block text-sm">
              <span className="sr-only">What would you like to change?</span>
              <textarea required rows={3} className="block w-full border border-ink/25 bg-paper p-3" value={change} onChange={(e) => setChange(e.target.value)} />
            </label>
            <button type="submit" disabled={busy} className="label mt-3 min-h-12 border border-ink px-6 hover:bg-ink hover:text-bone disabled:opacity-50">
              Send request
            </button>
          </form>
        </section>
      ) : null}

      {canCancel ? (
        <section>
          <h2 className="display text-3xl">Cancel</h2>
          {!preview ? (
            <button
              type="button"
              disabled={busy}
              className="label mt-4 min-h-12 border border-ink px-6 hover:bg-ink hover:text-bone disabled:opacity-50"
              onClick={async () => {
                setBusy(true);
                const { ok, d } = await post("/api/stays/manage/cancel", { preview: true });
                setBusy(false);
                if (ok) setPreview(d.preview);
                else setMsg(d.error);
              }}
            >
              See my refund
            </button>
          ) : (
            <div className="mt-4 border border-ink/15 bg-paper p-4">
              <p>
                If you cancel now you get <strong className="font-medium">{formatINR(preview.refund)}</strong> back to your original payment method
                {preview.retained > 0 ? `; ${formatINR(preview.retained)} is kept under the cancellation policy` : ""}.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={busy}
                  className="label min-h-12 bg-ink px-6 text-bone disabled:opacity-50"
                  onClick={async () => {
                    setBusy(true);
                    const { ok, d } = await post("/api/stays/manage/cancel", {});
                    setBusy(false);
                    if (ok) router.refresh();
                    else setMsg(d.error);
                  }}
                >
                  Cancel booking
                </button>
                <button type="button" className="label min-h-12 border border-ink px-6" onClick={() => setPreview(null)}>
                  Keep booking
                </button>
              </div>
            </div>
          )}
        </section>
      ) : null}

      {msg ? (
        <p role="status" className="text-sm">
          {msg}
        </p>
      ) : null}
    </div>
  );
}
