"use client";

import { useMemo } from "react";

import type { AddOnOffer } from "@/lib/stays/addons";
import { formatDate, formatINR } from "@/lib/stays/money";
import { cn } from "@/lib/utils";

const GROUPS = [
  ["essentials", "Essentials"],
  ["premium", "Premium"],
  ["luxury", "Luxury"],
] as const;
const UNIT = { person: "per person", couple: "per couple", booking: "per booking", hour: "per hour", vehicle: "for your party" } as const;
const COUNT = { person: ["guest", "guests"], couple: ["couple", "couples"], booking: ["", ""], hour: ["hour", "hours"], vehicle: ["", ""] } as const;
/** One per booking: a checkbox-like choice with no "how many". */
const single = (u: AddOnOffer["price_unit"]) => u === "booking" || u === "vehicle";

const field = "mt-1.5 block min-h-12 w-full border border-ink/25 bg-paper px-3 text-ink focus:border-ink";

/**
 * Add-ons in their three groups. Nothing is selected until the guest picks a
 * time; the number defaults to the whole party (or one, per booking or hour).
 */
export function AddOnPicker({
  offers,
  value,
  onChange,
  guests,
}: {
  offers: AddOnOffer[];
  value: Record<string, number>;
  onChange: (v: Record<string, number>) => void;
  guests: number;
}) {
  const byGroup = useMemo(
    () =>
      GROUPS.map(([g, label]) => {
        const m = new Map<string, AddOnOffer[]>();
        for (const o of offers.filter((x) => x.group === g)) m.set(o.experience_id, [...(m.get(o.experience_id) ?? []), o]);
        return { g, label, items: [...m.values()] };
      }).filter((x) => x.items.length),
    [offers],
  );
  const defaultUnits = (o: AddOnOffer) => Math.min(o.max, o.price_unit === "hour" || single(o.price_unit) ? 1 : o.price_unit === "couple" ? Math.ceil(guests / 2) : guests);

  return (
    <div className="space-y-8">
      {byGroup.map(({ g, label, items }) => (
        <div key={g}>
          <h3 className="label text-ochre">{label}</h3>
          <ul className="mt-3 space-y-4">
            {items.map((slots) => {
              const first = slots[0];
              const chosen = slots.find((s) => value[s.slot_id]);
              const n = chosen ? value[chosen.slot_id] : 0;
              const set = (slotId: string, units: number) => {
                const next = { ...value };
                for (const s of slots) delete next[s.slot_id];
                if (slotId && units > 0) next[slotId] = units;
                onChange(next);
              };
              return (
                <li key={first.experience_id} className={cn("border p-4", chosen ? "border-ink" : "border-ink/15")}>
                  <p className="font-medium">{first.name}</p>
                  <p className="mt-1 text-sm text-ink-2">{first.description}</p>
                  <p className="mt-1 text-sm">
                    {formatINR(first.priceInclTax)} {first.price_unit === "vehicle" ? `for your party of ${guests}` : UNIT[first.price_unit]}, taxes included
                  </p>
                  {first.fleet ? <p className="mt-1 text-xs text-ink-2">{first.fleet}</p> : null}
                  <p className="mt-1 text-xs text-smoke">{first.terms}</p>
                  <div className={cn("mt-3 grid gap-3", chosen && !single(first.price_unit) && "sm:grid-cols-[2fr_1fr]")}>
                    <label className="block text-sm">
                      <span className="label">When</span>
                      <select className={field} value={chosen?.slot_id ?? ""} onChange={(e) => set(e.target.value, defaultUnits(slots.find((s) => s.slot_id === e.target.value) ?? first))}>
                        <option value="">Not added</option>
                        {slots.map((s) => (
                          <option key={s.slot_id} value={s.slot_id}>
                            {formatDate(s.slot_date, { weekday: "short", day: "numeric", month: "short" })} at {s.start_time.slice(0, 5)}
                            {s.left <= 3 ? ` (${s.left} left)` : ""}
                          </option>
                        ))}
                      </select>
                    </label>
                    {chosen && !single(first.price_unit) ? (
                      <label className="block text-sm">
                        <span className="label">How many</span>
                        <select className={field} value={n} onChange={(e) => set(chosen.slot_id, Number(e.target.value))}>
                          {Array.from({ length: chosen.max }, (_, i) => i + 1).map((k) => (
                            <option key={k} value={k}>
                              {k} {COUNT[first.price_unit][k > 1 ? 1 : 0]}
                            </option>
                          ))}
                        </select>
                      </label>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
