"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

import { PhotoCard } from "@/components/site/lux/photo-card";
import { categories, type Category, type Post, type Region } from "@/lib/journal";
import { cn } from "@/lib/utils";

type Card = Pick<Post, "slug" | "title" | "excerpt" | "category" | "region" | "place" | "image" | "imageAlt" | "imagePosition"> & {
  read: string;
};

const regions: ("All" | Region)[] = ["All", "India", "World"];
const PAGE = 12;

/** Story grid with category and region filters. */
export function JournalBrowser({ cards }: { cards: Card[] }) {
  const [cat, setCat] = useState<"All" | Category>("All");
  const [region, setRegion] = useState<"All" | Region>("All");

  const shown = useMemo(
    () => cards.filter((c) => (cat === "All" || c.category === cat) && (region === "All" || c.region === region)),
    [cards, cat, region],
  );
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const c of cards) m.set(c.category, (m.get(c.category) ?? 0) + 1);
    return m;
  }, [cards]);

  const [lead, ...rest] = shown;
  const [limit, setLimit] = useState(PAGE);

  return (
    <div>
      <div className="flex flex-col items-center gap-5 border-b border-ink/12 pb-6">
        <div role="group" aria-label="Filter by theme" className="no-scrollbar -mx-5 flex max-w-full gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:justify-center md:px-0">
          {(["All", ...categories] as const).map((c) => {
            const on = cat === c;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setCat(c);
                  setLimit(PAGE);
                }}
                className={cn(
                  "label inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 border px-4 transition-colors",
                  on ? "border-ink bg-ink text-bone" : "border-ink/15 text-ink hover:border-gold",
                )}
              >
                {c}
                <span className={on ? "text-bone/60" : "text-smoke"}>{c === "All" ? cards.length : (counts.get(c) ?? 0)}</span>
              </button>
            );
          })}
        </div>
        <div role="group" aria-label="Filter by region" className="flex shrink-0 border border-ink/15">
          {regions.map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={region === r}
              onClick={() => {
                setRegion(r);
                setLimit(PAGE);
              }}
              className={cn(
                "label min-h-11 cursor-pointer px-4 transition-colors",
                region === r ? "bg-gold text-bone" : "text-ink hover:bg-ink/5",
              )}
            >
              {r === "World" ? "The world" : r}
            </button>
          ))}
        </div>
      </div>

      <p aria-live="polite" className="sr-only">
        {shown.length} stories
      </p>

      {lead ? (
        <>
          <Link
            href={`/journal/${lead.slug}`}
            data-category={lead.category}
            data-region={lead.region}
            data-cursor="Read"
            className="group mt-12 grid gap-6 md:grid-cols-12 md:items-center md:gap-12">
            <div className="relative aspect-[4/3] overflow-hidden bg-ink md:col-span-7">
              <Image
                src={lead.image}
                alt={lead.imageAlt}
                fill
                sizes="(min-width:768px) 55vw, 100vw"
                style={{ objectPosition: lead.imagePosition }}
                className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-expo)] group-hover:scale-[1.04]"
              />
            </div>
            <div className="md:col-span-5">
              <Meta c={lead} />
              <h3 className="display mt-5 text-[2.2rem] leading-[1.05] text-ink md:text-5xl">
                <span className="ul">{lead.title}</span>
              </h3>
              <p className="mt-5 text-[0.98rem] leading-relaxed text-smoke md:text-lg">{lead.excerpt}</p>
              <p className="label mt-6 text-gold">Read the story · {lead.read}</p>
            </div>
          </Link>

          {rest.length ? (
            <>
              <ul className="mt-14 grid grid-cols-2 gap-x-3 gap-y-10 border-t border-ink/12 pt-12 md:gap-x-6 md:gap-y-16 lg:grid-cols-3">
                {rest.slice(0, limit).map((c) => (
                  <li key={c.slug} data-category={c.category} data-region={c.region}>
                    <PhotoCard
                      href={`/journal/${c.slug}`}
                      image={c.image}
                      alt={c.imageAlt}
                      position={c.imagePosition}
                      kicker={`${c.category} · ${c.place}`}
                      title={c.title}
                      line={c.excerpt}
                      meta={c.read}
                      ratio="aspect-[4/5]"
                      sizes="(min-width:1024px) 30vw, 50vw"
                      cursor="Read"
                      compact
                    />
                  </li>
                ))}
              </ul>
              {rest.length > limit ? (
                <div className="mt-14 text-center">
                  <button
                    type="button"
                    onClick={() => setLimit((n) => n + PAGE)}
                    className="label inline-flex h-12 cursor-pointer items-center justify-center border border-ink/70 px-8 text-ink transition-colors hover:bg-ink hover:text-bone"
                  >
                    Show more stories · {rest.length - limit} more
                  </button>
                </div>
              ) : null}
            </>
          ) : null}
        </>
      ) : (
        <div className="py-24 text-center">
          <p className="display text-3xl">No stories here yet.</p>
          <button
            type="button"
            onClick={() => {
              setCat("All");
              setRegion("All");
            }}
            className="label ul mt-6 text-ochre"
          >
            Show every story
          </button>
        </div>
      )}
    </div>
  );
}

function Meta({ c }: { c: Card }) {
  return (
    <p className="label flex flex-wrap items-center gap-x-3 gap-y-1 text-smoke">
      <span className="text-gold">{c.category}</span>
      <span aria-hidden>·</span>
      <span>{c.place}</span>
      <span aria-hidden>·</span>
      <span>{c.read}</span>
    </p>
  );
}
