"use client";

import { useState } from "react";

export function HotelRespond({ token }: { token: string }) {
  const [state, setState] = useState<{ done?: string; error?: string; busy?: boolean }>({});
  const send = async (accept: boolean) => {
    setState({ busy: true });
    const r = await fetch("/api/stays/hotel/respond", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, accept }) });
    const d = await r.json();
    if (!r.ok) return setState({ error: d.error });
    setState({
      done:
        d.outcome === "confirmed"
          ? "Accepted. The guest has been told their stay is confirmed."
          : d.outcome === "declined"
            ? "Declined. The guest is being refunded in full."
            : "This booking was already answered.",
    });
  };
  if (state.done) return <p role="status" className="mt-8 text-lg">{state.done}</p>;
  return (
    <div className="mt-8">
      <div className="flex flex-wrap gap-3">
        <button type="button" disabled={state.busy} onClick={() => send(true)} className="label min-h-12 bg-ochre px-8 text-bone hover:bg-ink disabled:opacity-50">
          Accept booking
        </button>
        <button type="button" disabled={state.busy} onClick={() => send(false)} className="label min-h-12 border border-ink px-8 hover:bg-ink hover:text-bone disabled:opacity-50">
          Decline
        </button>
      </div>
      {state.error ? <p role="alert" className="mt-4 text-red-800">{state.error}</p> : null}
    </div>
  );
}
