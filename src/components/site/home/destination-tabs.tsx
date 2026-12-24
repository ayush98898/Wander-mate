"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";

import { cn } from "@/lib/utils";

export type Place = { slug: string; name: string; country: string; photo: string };

/**
 * Signature destinations, India or the world.
 * Desktop: one large photograph beside four. Phone: a swipeable row of tall cards.
 */
export function DestinationTabs({ india, world }: { india: Place[]; world: Place[] }) {
  const uid = useId();
  const [tab, setTab] = useState<"india" | "world">("india");
  const list = tab === "india" ? india : world;
  const [lead, ...rest] = list;

  return (
    <div>
      <div role="tablist" aria-label="Destinations" className="flex justify-center gap-10 border-b border-ink/10">
        {(
          [
            ["india", "India"],
            ["world", "The world"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            role="tab"
            id={`${uid}-${id}`}
            aria-selected={tab === id}
            aria-controls={`${uid}-panel`}
            onClick={() => setTab(id)}
            className={cn(
              "label -mb-px min-h-11 border-b pb-3 transition-colors",
              tab === id ? "border-gold text-ink" : "border-transparent text-smoke hover:text-ink",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-${tab}`} className="mt-10 md:mt-14">
        {/* Desktop: one large, four small */}
        <div className="hidden gap-5 md:grid md:grid-cols-4 md:grid-rows-2">
          {lead ? <Tile p={lead} className="col-span-2 row-span-2" sizes="50vw" big /> : null}
          {rest.slice(0, 4).map((p) => (
            <Tile key={p.slug} p={p} sizes="25vw" />
          ))}
        </div>

        {/* Phone: swipe */}
        <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 md:scroll-px-0 gap-3 overflow-x-auto px-5 md:hidden">
          {list.map((p) => (
            <li key={p.slug} className="w-[72%] shrink-0 snap-start">
              <Tile p={p} sizes="72vw" className="aspect-[3/4]" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Tile({ p, className, sizes, big }: { p: Place; className?: string; sizes: string; big?: boolean }) {
  return (
    <Link
      href={`/destinations/${p.slug}`}
      className={cn("group relative block overflow-hidden bg-stone", big ? "min-h-[34rem]" : "aspect-[4/5] md:aspect-auto md:min-h-[16.5rem]", className)}
    >
      <Image src={p.photo} alt={p.name} fill sizes={sizes} className="object-cover transition-transform duration-[1.4s] group-hover:scale-[1.04]" />
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-5 pt-20 text-bone md:p-6">
        <span className="label block text-bone/75">{p.country}</span>
        <span className={cn("display mt-1 block leading-tight", big ? "text-5xl" : "text-3xl")}>{p.name}</span>
      </span>
    </Link>
  );
}
