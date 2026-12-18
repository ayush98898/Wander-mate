"use client";

import { useState } from "react";

/** Withdraw (or give) marketing consent in one click, as easily as it was given at checkout. */
export function MarketingConsent({ code, k, initial }: { code: string; k: string; initial: boolean }) {
  const [granted, setGranted] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <section className="text-sm text-ink-2">
      <h2 className="label text-ink">Offers by email and WhatsApp</h2>
      <p className="mt-2" aria-live="polite">
        {granted ? "You've agreed to hear about offers from WanderMate." : "You won't get offers from WanderMate. Booking messages still arrive."}
      </p>
      <button
        type="button"
        disabled={busy}
        className="ul mt-2 disabled:opacity-50"
        onClick={async () => {
          setBusy(true);
          setError(null);
          const r = await fetch("/api/stays/manage/marketing", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ code, k, granted: !granted }),
          });
          if (r.ok) setGranted(!granted);
          else setError((await r.json().catch(() => null))?.error ?? "That didn't work. Please try again.");
          setBusy(false);
        }}
      >
        {granted ? "Stop sending me offers" : "Send me offers"}
      </button>
      {error ? (
        <p role="alert" className="mt-2 text-red-800">
          {error}
        </p>
      ) : null}
    </section>
  );
}
