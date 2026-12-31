"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";

import { cn } from "@/lib/utils";

export type EditPlace = { slug: string; name: string; why: string; image: string };
export type Season = { id: string; label: string; months: string; places: EditPlace[] };

/** "The Winter Edit" and friends: where to go now, chosen by season. Opens on the current season. */
export function SeasonalEdit({ seasons, initial }: { seasons: Season[]; initial: string }) {
  const uid = useId();
  const reduce = useReducedMotion();
  const [active, setActive] = useState(initial);
  const season = seasons.find((s) => s.id === active) ?? seasons[0];

  return (
    <div>
      <div role="tablist" aria-label="Seasons" className="no-scrollbar -mx-5 flex justify-start gap-8 overflow-x-auto border-b border-ink/10 px-5 md:mx-0 md:justify-center md:gap-12 md:px-0">
        {seasons.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            id={`${uid}-${s.id}`}
            aria-selected={s.id === active}
            aria-controls={`${uid}-panel`}
            onClick={() => setActive(s.id)}
            className={cn(
              "-mb-px shrink-0 cursor-pointer border-b pb-3 text-left transition-colors duration-300",
              s.id === active ? "border-gold text-ink" : "border-transparent text-smoke hover:text-ink",
            )}
          >
            <span className="display block text-2xl md:text-3xl">{s.label}</span>
            <span className="label block text-[0.65rem] text-gold">{s.months}</span>
          </button>
        ))}
      </div>

      <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-${active}`} className="mt-10 md:mt-14">
        <AnimatePresence mode="wait" initial={false}>
          <motion.ul
            key={season.id}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-4 md:gap-6 md:overflow-visible md:px-0"
          >
            {season.places.map((p, i) => (
              <motion.li
                key={p.slug + p.name}
                className="w-[72%] shrink-0 snap-start md:w-auto"
                initial={reduce ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }}
              >
                <Link href={`/destinations/${p.slug}`} data-cursor="View" className="group block">
                  <div className="relative aspect-[4/5] overflow-hidden bg-stone">
                    <Image
                      src={p.image}
                      alt={p.name}
                      fill
                      sizes="(min-width:768px) 24vw, 72vw"
                      className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-expo)] group-hover:scale-[1.05]"
                    />
                  </div>
                  <h3 className="display mt-4 text-[1.75rem] leading-tight text-ink transition-colors duration-300 group-hover:text-gold">{p.name}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-smoke">{p.why}</p>
                </Link>
              </motion.li>
            ))}
          </motion.ul>
        </AnimatePresence>
      </div>
    </div>
  );
}
