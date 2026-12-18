"use client";

import { useState } from "react";

const field = "mt-1.5 block min-h-12 w-full border border-ink/25 bg-paper px-3 focus:border-ink";

export function GrievanceForm() {
  const [f, setF] = useState({ name: "", email: "", mobile: "", bookingCode: "", description: "" });
  const [res, setRes] = useState<{ ticket?: string; description?: string; error?: string }>({});
  const [busy, setBusy] = useState(false);
  if (res.ticket) {
    return (
      <div role="status" className="border border-ink/15 bg-paper p-5">
        <p className="text-lg">
          Your ticket number is <strong className="font-medium">{res.ticket}</strong>.
        </p>
        <p className="mt-2 text-sm text-ink-2">We&apos;ve emailed you a copy. This is your complaint as we recorded it:</p>
        <blockquote className="mt-3 border-l-2 border-ink/20 pl-4 text-sm whitespace-pre-wrap">{res.description}</blockquote>
      </div>
    );
  }
  return (
    <form
      className="grid max-w-2xl gap-4 sm:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const r = await fetch("/api/stays/grievances", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
        const d = await r.json();
        setBusy(false);
        setRes(r.ok ? d : { error: d.error });
      }}
    >
      <label className="block text-sm">
        <span className="label">Name</span>
        <input required autoComplete="name" className={field} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      </label>
      <label className="block text-sm">
        <span className="label">Email</span>
        <input required type="email" autoComplete="email" className={field} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
      </label>
      <label className="block text-sm">
        <span className="label">Mobile (optional)</span>
        <input type="tel" autoComplete="tel" className={field} value={f.mobile} onChange={(e) => setF({ ...f, mobile: e.target.value })} />
      </label>
      <label className="block text-sm">
        <span className="label">Booking ID (optional)</span>
        <input className={field} value={f.bookingCode} onChange={(e) => setF({ ...f, bookingCode: e.target.value.toUpperCase() })} />
      </label>
      <label className="block text-sm sm:col-span-2">
        <span className="label">Your complaint</span>
        <textarea required rows={6} className={`${field} py-2`} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
      </label>
      <div className="sm:col-span-2">
        <button type="submit" disabled={busy} className="label min-h-12 bg-ochre px-6 text-bone hover:bg-ink disabled:opacity-50">
          {busy ? "Sending…" : "Submit complaint"}
        </button>
        {res.error ? <p role="alert" className="mt-3 text-sm text-red-800">{res.error}</p> : null}
      </div>
    </form>
  );
}
