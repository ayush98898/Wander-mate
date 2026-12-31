"use client";

import { ChevronDown } from "lucide-react";
import Image from "next/image";
import { useRef, useState, type ReactNode } from "react";

import type { Day, Moment as MomentT } from "@/lib/premium";
import { cn } from "@/lib/utils";

/**
 * The itinerary, one day at a time. Phones get a segmented day switch, a
 * full-bleed photo and a dotted timeline; larger screens get titled tabs and
 * an itinerary sheet with the time of day in its own column. Every day stays
 * in the page for search engines; each moment opens to its full detail.
 */
export function DayTabs({ days, extra }: { days: Day[]; extra?: Record<string, ReactNode> }) {
  const [active, setActive] = useState(days[0]?.n ?? 1);
  const top = useRef<HTMLDivElement>(null);
  const choose = (n: number) => {
    setActive(n);
    document.getElementById(`tab-day-${n}`)?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
    // When the switch is stuck to the top, bring the new day's start into view.
    const el = top.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <div ref={top} className="scroll-mt-20 md:scroll-mt-36">
      <div
        role="tablist"
        aria-label="Choose a day"
        className="under-head-2 no-scrollbar sticky z-30 flex overflow-x-auto border border-ink/15 bg-bone md:border-0 md:border-b md:border-ink/15 md:pt-4"
      >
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
              onClick={() => choose(d.n)}
              className={cn(
                "relative min-h-12 min-w-[5.25rem] flex-1 shrink-0 cursor-pointer transition-colors md:flex md:min-h-0 md:min-w-[12rem] md:flex-col md:justify-start md:px-2 md:pb-4 md:text-left",
                on ? "bg-ink text-bone md:bg-transparent md:text-ink" : "text-smoke hover:text-ink",
              )}
            >
              <span className={cn("label block", on && "md:text-gold")}>Day {d.n}</span>
              <span className="mt-1.5 hidden font-display text-[1.15rem] leading-snug md:line-clamp-2 lg:text-[1.25rem]">{d.title}</span>
              <span
                aria-hidden
                className={cn(
                  "absolute inset-x-0 -bottom-px hidden h-0.5 bg-gold transition-transform duration-300 md:block",
                  on ? "scale-x-100" : "scale-x-0",
                )}
              />
            </button>
          );
        })}
      </div>

      {days.map((d) => (
        <div key={d.n} id={`day-${d.n}`} role="tabpanel" aria-labelledby={`tab-day-${d.n}`} hidden={d.n !== active} className="pt-6 md:pt-10">
          {d.image ? (
            <div className="relative -mx-5 aspect-[4/3] overflow-hidden bg-stone/40 md:mx-0 md:aspect-[16/10]">
              <Image src={d.image} alt={d.alt} fill sizes="(min-width:1024px) 60vw, 100vw" style={{ objectPosition: d.position }} className="object-cover" />
            </div>
          ) : null}
          <h3 className="display mt-6 text-[1.9rem] leading-[1.08] text-ink md:hidden">{d.title}</h3>
          <p className="mt-3 max-w-2xl text-[0.98rem] leading-relaxed text-smoke md:mt-8 md:text-[1.05rem]">{d.summary}</p>
          {d.travel || d.overnight ? (
            <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-[0.9rem]">
              {d.travel ? (
                <div className="flex gap-2">
                  <dt className="label pt-0.5 text-gold">Travel</dt>
                  <dd className="text-ink">{d.travel}</dd>
                </div>
              ) : null}
              {d.overnight ? (
                <div className="flex gap-2">
                  <dt className="label pt-0.5 text-gold">Overnight</dt>
                  <dd className="text-ink">{d.overnight}</dd>
                </div>
              ) : null}
            </dl>
          ) : null}

          <ol className="relative mt-5 md:mt-8 md:border-t md:border-gold/40">
            {/* the phone timeline's thread */}
            <span aria-hidden className="absolute top-3 bottom-3 left-[5px] w-px bg-gold/40 md:hidden" />
            {d.moments.map((m) => (
              <li key={m.title} className="relative pl-7 md:border-b md:border-ink/10 md:pl-0">
                <span aria-hidden className="absolute top-[1.45rem] left-0 size-[11px] rounded-full border border-gold bg-bone md:hidden" />
                <Moment m={m} extra={extra?.[`${d.n}:${m.title}`]} />
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}

/** One moment of a day: its time, title and first line in view; the rest opens on a tap. */
function Moment({ m, extra }: { m: MomentT; extra?: ReactNode }) {
  const more = m.points.slice(1);
  const hasMore = more.length > 0 || Boolean(m.image) || Boolean(extra);
  const head = (
    <span className="min-w-0 md:contents">
      <span className={cn("label block text-gold md:pt-1.5", !m.time && "max-md:hidden")}>{m.time}</span>
      <span className="block min-w-0">
        <span className="mt-0.5 block font-display text-[1.3rem] leading-snug text-ink md:mt-0 md:text-[1.5rem]">
          {m.title}
          {m.optional ? <span className="label ml-3 align-middle text-smoke">Optional</span> : null}
        </span>
        {m.points[0] ? <span className="mt-1 block text-[0.93rem] leading-relaxed text-smoke">{m.points[0]}</span> : null}
      </span>
    </span>
  );
  const row = "flex items-start justify-between gap-4 py-4 md:grid md:grid-cols-[8rem_1fr_auto] md:py-5";
  if (!hasMore) return <div className={cn(row, "pr-9")}>{head}</div>;
  return (
    <details className="group">
      <summary className={cn(row, "cursor-pointer list-none")}>
        {head}
        <ChevronDown aria-hidden className="mt-1.5 size-5 shrink-0 text-gold transition-transform duration-300 group-open:rotate-180" />
      </summary>
      <div className="pb-6 md:pl-[8rem]">
        {more.length ? (
          <ul className="space-y-2 text-[0.93rem] text-smoke">
            {more.map((pt) => (
              <li key={pt} className="grid grid-cols-[1rem_1fr] gap-2 leading-relaxed">
                <span aria-hidden className="mt-[0.7em] h-px w-2.5 bg-gold" />
                {pt}
              </li>
            ))}
          </ul>
        ) : null}
        {extra}
        {m.image ? (
          <div className="relative mt-5 aspect-[3/2] max-w-sm overflow-hidden bg-stone/40">
            <Image src={m.image.src} alt={m.image.alt} fill sizes="24rem" style={{ objectPosition: m.image.position }} className="object-cover" />
          </div>
        ) : null}
      </div>
    </details>
  );
}
