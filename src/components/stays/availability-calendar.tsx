"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { addDays, formatDate, formatINR, todayIST } from "@/lib/stays/money";
import { cn } from "@/lib/utils";

type Day = { date: string; price: number | null; status: "available" | "on_request" | "closed"; minStay: number; noArrival: boolean };

const monthStart = (ymd: string) => `${ymd.slice(0, 7)}-01`;
const addMonths = (ymd: string, n: number) => {
  const d = new Date(`${ymd}T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + n, 1);
  return d.toISOString().slice(0, 10);
};

/**
 * Month grid with the price of each night and whether it is instant, on
 * request or closed. Days are buttons with full spoken labels; arrow keys
 * are not hijacked, so it works with any screen reader's normal navigation.
 */
export function AvailabilityCalendar({
  ratePlanId,
  checkIn,
  checkOut,
  fixedNights,
  onChange,
}: {
  ratePlanId: string;
  checkIn: string;
  checkOut: string;
  /** Packages: picking a day picks the whole stay. */
  fixedNights?: number;
  onChange: (checkIn: string, checkOut: string) => void;
}) {
  const today = todayIST();
  const [month, setMonth] = useState(monthStart(checkIn || today));
  const [days, setDays] = useState<Record<string, Day>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let live = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading flag for the fetch below
    setLoading(true);
    fetch(`/api/stays/calendar?ratePlan=${ratePlanId}&from=${month}`)
      .then((r) => (r.ok ? r.json() : { days: [] }))
      .then((d: { days: Day[] }) => {
        if (!live) return;
        setDays((prev) => ({ ...prev, ...Object.fromEntries(d.days.map((x) => [x.date, x])) }));
        setLoading(false);
      })
      .catch(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [ratePlanId, month]);

  const cells = useMemo(() => {
    const first = new Date(`${month}T00:00:00Z`);
    const lead = (first.getUTCDay() + 6) % 7; // Monday first
    const next = addMonths(month, 1);
    const out: (string | null)[] = Array.from({ length: lead }, () => null);
    for (let d = month; d < next; d = addDays(d, 1)) out.push(d);
    return out;
  }, [month]);

  const pick = (d: string) => {
    if (fixedNights) return onChange(d, addDays(d, fixedNights));
    if (!checkIn || checkOut || d <= checkIn) return onChange(d, "");
    onChange(checkIn, d);
  };

  const label = new Date(`${month}T00:00:00Z`).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
  const choosingOut = Boolean(checkIn && !checkOut && !fixedNights);

  return (
    <div>
      <div className="flex items-center justify-between">
        <button
          type="button"
          className="grid size-11 place-items-center border border-ink/15 disabled:opacity-30"
          onClick={() => setMonth(addMonths(month, -1))}
          disabled={month <= monthStart(today)}
          aria-label="Previous month"
        >
          <ChevronLeft className="size-4" aria-hidden />
        </button>
        <p className="label" aria-live="polite">
          {label}
          {loading ? <span className="sr-only"> loading prices</span> : null}
        </p>
        <button type="button" className="grid size-11 place-items-center border border-ink/15" onClick={() => setMonth(addMonths(month, 1))} aria-label="Next month">
          <ChevronRight className="size-4" aria-hidden />
        </button>
      </div>
      <p className="mt-3 text-xs text-smoke">{choosingOut ? "Now choose your check-out day." : fixedNights ? "Choose your arrival day." : "Choose your check-in day."}</p>
      <div className="mt-3 grid grid-cols-7 gap-px text-center text-[0.65rem] text-smoke" aria-hidden>
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-px">
        {cells.map((d, i) => {
          if (!d) return <span key={`x${i}`} />;
          const info = days[d];
          const past = d < today;
          // A check-out day only needs the night before it to be open; a check-in day needs its own night.
          const closed = past || (!choosingOut && (!info || info.status === "closed" || info.noArrival));
          const inRange = checkIn && checkOut && d > checkIn && d < checkOut;
          const selected = d === checkIn || d === checkOut;
          const status = info?.status === "available" ? "instant" : info?.status === "on_request" ? "on request" : "closed";
          return (
            <button
              key={d}
              type="button"
              disabled={closed}
              onClick={() => pick(d)}
              aria-pressed={selected}
              aria-label={`${formatDate(d, { weekday: "long", day: "numeric", month: "long" })}${info?.price ? `, ${formatINR(info.price)} a night` : ""}, ${past ? "past" : status}${info && info.minStay > 1 ? `, minimum ${info.minStay} nights` : ""}`}
              className={cn(
                "flex min-h-12 flex-col items-center justify-center border border-transparent py-1 text-xs transition-colors",
                closed ? "cursor-not-allowed text-ink/25 line-through" : "hover:border-ink",
                inRange && "bg-ink/8",
                selected && "bg-ink text-bone",
                !closed && !selected && info?.status === "on_request" && "text-amber-900",
              )}
            >
              <span className="text-sm">{Number(d.slice(8))}</span>
              {info?.price && !past ? <span className={cn("text-[0.6rem]", selected ? "text-bone/80" : "text-smoke")}>{Math.round(info.price / 100_000)}k</span> : null}
            </button>
          );
        })}
      </div>
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[0.7rem] text-smoke">
        <span>Prices per night incl. taxes, in thousands of rupees</span>
        <span className="text-amber-900">Amber: on request</span>
        <span className="line-through">Struck: closed</span>
      </p>
    </div>
  );
}
