"use client";

// Desktop list adapted from 21st.dev "Hover Image Reveal — Editorial List With Cursor Preview"
// (@systra-tools): https://21st.dev/@systra-tools/components/hover-image-reveal
// Each name rolls up on hover while a photograph of the place follows the cursor.

import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useId, useRef, useState, type MouseEvent } from "react";

import { cn } from "@/lib/utils";

export type Place = { slug: string; name: string; country: string; photo: string; line?: string };

const follow = { stiffness: 140, damping: 22, mass: 0.6 } as const;
const roll = { type: "spring", stiffness: 380, damping: 38, mass: 1 } as const;

export function DestinationTabs({ india, world }: { india: Place[]; world: Place[] }) {
  const uid = useId();
  const [tab, setTab] = useState<"india" | "world">("india");
  const list = tab === "india" ? india : world;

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
            type="button"
            role="tab"
            id={`${uid}-${id}`}
            aria-selected={tab === id}
            aria-controls={`${uid}-panel`}
            onClick={() => setTab(id)}
            className={cn(
              "label -mb-px min-h-11 cursor-pointer border-b pb-3 transition-colors duration-300",
              tab === id ? "border-gold text-ink" : "border-transparent text-smoke hover:text-ink",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-${tab}`} className="mt-8 md:mt-12">
        <EditorialList key={tab} places={list} />

        {/* Phone: swipe through tall cards */}
        <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 md:hidden">
          {list.map((p) => (
            <li key={p.slug} className="w-[74%] shrink-0 snap-start">
              <Link href={`/destinations/${p.slug}`} className="group relative block aspect-[3/4] overflow-hidden bg-stone">
                <Image src={p.photo} alt={p.name} fill sizes="74vw" className="object-cover" />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-5 pt-20 text-bone">
                  <span className="label block text-bone/75">{p.country}</span>
                  <span className="display mt-1 block text-3xl leading-tight">{p.name}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Desktop: large serif names; the photograph travels beside the pointer. */
function EditorialList({ places }: { places: Place[] }) {
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, follow);
  const y = useSpring(rawY, follow);

  const onMove = (e: MouseEvent) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    rawX.set(e.clientX - r.left + 40);
    rawY.set(e.clientY - r.top);
  };

  return (
    <div ref={box} onMouseMove={onMove} onMouseLeave={() => setActive(null)} className="relative hidden md:block">
      {!reduce ? (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 z-10 overflow-hidden"
          style={{ x, y, translateY: "-50%", width: 300, height: 380 }}
          animate={{ opacity: active === null ? 0 : 1, scale: active === null ? 0.92 : 1 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          {places.map((p, i) => (
            <motion.div
              key={p.slug}
              initial={false}
              animate={{ y: active === null ? "100%" : i < active ? "-100%" : i > active ? "100%" : "0%" }}
              transition={roll}
              className="absolute inset-0"
            >
              <Image src={p.photo} alt="" fill sizes="300px" className="object-cover" />
            </motion.div>
          ))}
        </motion.div>
      ) : null}

      <ol className="border-t border-ink/10">
        {places.map((p, i) => (
          <li key={p.slug} className="border-b border-ink/10">
            <Link
              href={`/destinations/${p.slug}`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              className="group grid cursor-pointer grid-cols-[4rem_1fr_auto] items-center gap-6 py-6 lg:py-7"
            >
              <span className="label text-gold">{String(i + 1).padStart(2, "0")}</span>
              <span className="block overflow-hidden">
                <motion.span className="relative block" animate={{ y: active === i && !reduce ? "-100%" : "0%" }} transition={roll}>
                  <span
                    className="display block text-6xl leading-[1] transition-colors duration-300 lg:text-7xl"
                    style={{ color: active === null || active === i ? "var(--color-ink)" : "color-mix(in srgb, var(--color-ink) 28%, transparent)" }}
                  >
                    {p.name}
                  </span>
                  <span aria-hidden className="display absolute top-full left-0 block text-6xl leading-[1] text-gold italic lg:text-7xl">
                    {p.name}
                  </span>
                </motion.span>
              </span>
              <span className="label text-right text-smoke">{p.country}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
