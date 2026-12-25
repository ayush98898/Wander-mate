"use client";

import { ChevronDown } from "lucide-react";
import Image from "next/image";
import { useState, type ReactNode } from "react";

import type { Day } from "@/lib/premium";
import { cn } from "@/lib/utils";

/**
 * The itinerary, one day at a time. Every day stays in the page for search
 * engines; only the chosen one is shown. Each moment opens to its full detail.
 */
export function DayTabs({ days, extra }: { days: Day[]; extra?: Record<string, ReactNode> }) {
  const [active, setActive] = useState(days[0]?.n ?? 1);
  return (
    <div>
      <div role="tablist" aria-label="Choose a day" className="grid grid-cols-3 border-b border-ink/15">
        {days.map((d) => {
          const on = d.n === active;
          return (
            <button
              key={d.n}
              role="tab"
              type="button"
              id={`tab-day-${d.n}`}
              aria-selected={on}
              aria-controls={`day-${d.n}`}
              onClick={() => setActive(d.n)}
              className={cn(
                "relative min-h-14 cursor-pointer pb-3 text-center transition-colors",
                on ? "text-ink" : "text-smoke hover:text-ink",
              )}
            >
              <span className="label block">Day {d.n}</span>
              <span className={cn("absolute inset-x-0 -bottom-px h-0.5 bg-gold transition-transform duration-300", on ? "scale-x-100" : "scale-x-0")} />
            </button>
          );
        })}
      </div>

      {days.map((d) => (
        <div
          key={d.n}
          id={`day-${d.n}`}
          role="tabpanel"
          aria-labelledby={`tab-day-${d.n}`}
          hidden={d.n !== active}
          className="grid gap-8 pt-8 md:grid-cols-12 md:gap-12 md:pt-12"
        >
          <div className="md:col-span-5">
            <div className="relative aspect-[3/2] overflow-hidden bg-stone/40 md:aspect-[4/5]">
              <Image src={d.image} alt={d.alt} fill sizes="(min-width:768px) 40vw, 100vw" style={{ objectPosition: d.position }} className="object-cover" />
            </div>
          </div>
          <div className="min-w-0 md:col-span-7">
            <h3 className="display text-[2rem] leading-[1.06] text-ink md:text-[2.8rem]">{d.title}</h3>
            <ol className="mt-6 border-t border-gold/40">
              {d.moments.map((m) => (
                <li key={m.title} className="border-b border-ink/10">
                  <details className="group">
                    <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4">
                      <span className="min-w-0">
                        {m.time ? <span className="label block text-gold">{m.time}</span> : null}
                        <span className="mt-1 block font-display text-[1.35rem] leading-snug text-ink md:text-[1.55rem]">
                          {m.title}
                          {m.optional ? <span className="label ml-3 align-middle text-smoke">Optional</span> : null}
                        </span>
                      </span>
                      <ChevronDown aria-hidden className="size-5 shrink-0 text-gold transition-transform duration-300 group-open:rotate-180" />
                    </summary>
                    <div className="pb-6">
                      <ul className="space-y-2 text-[0.95rem] text-smoke">
                        {m.points.map((pt) => (
                          <li key={pt} className="grid grid-cols-[1rem_1fr] gap-2 leading-relaxed">
                            <span aria-hidden className="mt-[0.7em] h-px w-2.5 bg-gold" />
                            {pt}
                          </li>
                        ))}
                      </ul>
                      {extra?.[`${d.n}:${m.title}`]}
                      {m.image ? (
                        <div className="relative mt-5 aspect-[3/2] max-w-sm overflow-hidden bg-stone/40">
                          <Image src={m.image.src} alt={m.image.alt} fill sizes="24rem" style={{ objectPosition: m.image.position }} className="object-cover" />
                        </div>
                      ) : null}
                    </div>
                  </details>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-[0.85rem] text-smoke">Tap any moment for the full detail.</p>
          </div>
        </div>
      ))}
    </div>
  );
}
