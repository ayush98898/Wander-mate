import type { ReactNode } from "react";

import { formatINRExact } from "@/lib/stays/money";

export function Flash({ ok, err }: { ok?: string; err?: string }) {
  if (!ok && !err) return null;
  return (
    <p role={err ? "alert" : "status"} className={`mb-6 border px-4 py-3 text-sm ${err ? "border-red-300 bg-red-50 text-red-900" : "border-emerald-300 bg-emerald-50 text-emerald-900"}`}>
      {err ?? ok}
    </p>
  );
}

export function PageTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <h1 className="display text-3xl md:text-4xl">{children}</h1>
      {aside}
    </div>
  );
}

export function Panel({ title, children, className = "" }: { title?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`border border-stone bg-paper p-5 ${className}`}>
      {title ? <h2 className="label mb-4 text-smoke">{title}</h2> : null}
      {children}
    </section>
  );
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: ReactNode }) {
  return (
    <div className="border border-stone bg-paper p-4">
      <p className="label text-[0.65rem] text-smoke">{label}</p>
      <p className="mt-2 text-2xl tabular-nums">{value}</p>
      {hint ? <p className="mt-1 text-xs text-smoke">{hint}</p> : null}
    </div>
  );
}

export const Money = ({ p }: { p: number }) => <span className="tabular-nums">{formatINRExact(p)}</span>;

const TONE: Record<string, string> = {
  confirmed: "bg-emerald-100 text-emerald-900",
  checked_in: "bg-emerald-100 text-emerald-900",
  completed: "bg-stone text-ink",
  on_request: "bg-amber-100 text-amber-900",
  pending_payment: "bg-sky-100 text-sky-900",
  received: "bg-amber-100 text-amber-900",
  acknowledged: "bg-sky-100 text-sky-900",
  resolved: "bg-emerald-100 text-emerald-900",
  active: "bg-emerald-100 text-emerald-900",
  draft: "bg-stone text-ink",
  paused: "bg-amber-100 text-amber-900",
  failed: "bg-red-100 text-red-900",
  pending: "bg-sky-100 text-sky-900",
  processed: "bg-emerald-100 text-emerald-900",
  captured: "bg-emerald-100 text-emerald-900",
  sent: "bg-emerald-100 text-emerald-900",
  queued: "bg-sky-100 text-sky-900",
  skipped: "bg-stone text-ink",
};

export function Status({ s }: { s: string }) {
  return <span className={`inline-block whitespace-nowrap px-2 py-0.5 text-xs ${TONE[s] ?? "bg-red-100 text-red-900"}`}>{s.replace(/_/g, " ")}</span>;
}

export const inputCls = "w-full border border-stone bg-white px-3 py-2 text-sm focus:outline-2 focus:outline-ochre";
export const btnCls = "inline-flex items-center justify-center bg-ink px-4 py-2 text-sm text-bone hover:bg-ink-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre disabled:opacity-50";
export const btnLineCls = "inline-flex items-center justify-center border border-ink px-4 py-2 text-sm text-ink hover:bg-ink hover:text-bone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre";
export const btnDangerCls = "inline-flex items-center justify-center bg-red-800 px-4 py-2 text-sm text-white hover:bg-red-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800";

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-smoke">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-smoke">{hint}</span> : null}
    </label>
  );
}

export const tableCls = "w-full border-collapse text-sm [&_td]:border-t [&_td]:border-stone [&_td]:px-3 [&_td]:py-2 [&_td]:align-top [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-normal [&_th]:text-smoke";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export function DateRange({ from, to }: { from: string; to: string }) {
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <Field label="From">
          <input type="date" name="from" required defaultValue={from} className={inputCls} />
        </Field>
        <Field label="To (included)">
          <input type="date" name="to" required defaultValue={to} className={inputCls} />
        </Field>
      </div>
      <fieldset className="mt-3">
        <legend className="mb-1 text-sm text-smoke">Days of the week (none ticked means every day)</legend>
        <div className="flex flex-wrap gap-3">
          {DAYS.map((d, i) => (
            <label key={d} className="flex items-center gap-1.5 text-sm">
              <input type="checkbox" name="weekday" value={i} /> {d}
            </label>
          ))}
        </div>
      </fieldset>
    </>
  );
}

export function When({ at }: { at: string | null | undefined }) {
  if (!at) return <span className="text-smoke">—</span>;
  return (
    <time dateTime={at} className="whitespace-nowrap tabular-nums">
      {new Date(at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
    </time>
  );
}
