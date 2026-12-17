"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const field = "mt-1.5 block min-h-12 w-full border border-ink/25 bg-paper px-3 focus:border-ink";

export function LookupForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="max-w-md space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError(null);
        const r = await fetch("/api/stays/manage/lookup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code, email }) });
        const d = await r.json();
        setBusy(false);
        if (r.ok) router.push(d.managePath);
        else setError(d.error);
      }}
    >
      <label className="block text-sm">
        <span className="label">Booking ID</span>
        <input required className={field} placeholder="WMS-XXXXXX" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} autoComplete="off" />
      </label>
      <label className="block text-sm">
        <span className="label">Email used to book</span>
        <input required type="email" autoComplete="email" className={field} value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <button type="submit" disabled={busy} className="label min-h-12 bg-ochre px-6 text-bone hover:bg-ink disabled:opacity-50">
        {busy ? "Finding…" : "Find my booking"}
      </button>
      {error ? (
        <p role="alert" className="text-sm text-red-800">
          {error}
        </p>
      ) : null}
    </form>
  );
}
