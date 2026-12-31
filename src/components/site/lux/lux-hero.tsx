"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";

import { cn } from "@/lib/utils";

export type LuxSlide = { src: string; alt: string; place: string; position?: string };

const SLIDE_MS = 7000;

/** `src`/`poster` are landscape for desktop; `mobileSrc`/`mobilePoster` are a lighter portrait cut for phones. */
export type LuxFilm = { src: string; poster: string; mobileSrc?: string; mobilePoster?: string; place: string; alt: string };

// Which cut of the film to load. Null on the server, so the video only mounts in the browser.
const wide = {
  subscribe: (cb: () => void) => {
    const mq = window.matchMedia("(min-width: 768px)");
    mq.addEventListener("change", cb);
    return () => mq.removeEventListener("change", cb);
  },
  get: () => window.matchMedia("(min-width: 768px)").matches,
  server: (): boolean | null => null,
};

// iOS only autoplays a video that is muted as a property, which React does not always set.
function startMuted(el: HTMLVideoElement | null) {
  if (!el) return;
  el.muted = true;
  if (el.autoplay) el.play().catch(() => {});
}

/**
 * Full-screen hero: photographs crossfade with a slow push-in, numbered progress
 * bars show where you are, and on scroll the photo drifts down while the words fade.
 * Reduced motion: one still photograph, no drift, no fade.
 */
export function LuxHero({ slides, film, children }: { slides: LuxSlide[]; film?: LuxFilm; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const isWide = useSyncExternalStore(wide.subscribe, wide.get, wide.server);
  const showFilm = Boolean(film) && isWide !== null;
  const filmSrc = film ? (isWide || !film.mobileSrc ? film.src : film.mobileSrc) : "";
  const filmPoster = film ? (isWide || !film.mobilePoster ? film.poster : film.mobilePoster) : "";
  const [i, setI] = useState(0);

  useEffect(() => {
    if (reduce || showFilm) return;
    const t = setInterval(() => setI((n) => (n + 1) % slides.length), SLIDE_MS);
    return () => clearInterval(t);
  }, [reduce, showFilm, slides.length]);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const photoY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "16%"]);
  const wordsY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "-12%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, reduce ? 1 : 0]);

  return (
    <section ref={ref} className="relative isolate overflow-hidden bg-ink text-bone">
      <motion.div className="grain absolute inset-0 -z-20" style={{ y: photoY }}>
        {slides.map((s, n) => (
          <div
            key={s.src}
            className={cn("absolute inset-0 transition-opacity duration-[1800ms] ease-[var(--ease-expo)]", n === i ? "opacity-100" : "opacity-0")}
          >
            <Image
              src={s.src}
              alt={n === i ? s.alt : ""}
              aria-hidden={n !== i}
              fill
              priority={n === 0}
              sizes="100vw"
              style={{ objectPosition: s.position }}
              // Restart the push-in each time a slide comes back
              key={n === i ? `on-${i}` : "off"}
              className={cn("object-cover", n === i && !reduce && "animate-drift")}
            />
          </div>
        ))}
        {showFilm && film ? (
          <video
            key={filmSrc}
            ref={startMuted}
            className="absolute inset-0 h-full w-full object-cover"
            src={filmSrc}
            poster={filmPoster}
            autoPlay={!reduce}
            muted
            loop
            playsInline
            preload="auto"
            aria-label={film.alt}
          />
        ) : null}
      </motion.div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/55 via-black/15 to-black/70" />

      <motion.div style={{ y: wordsY, opacity: fade }}>{children}</motion.div>

      {showFilm && film ? (
        <p className="label absolute right-10 bottom-8 z-10 hidden text-bone/75 md:block">{film.place}</p>
      ) : null}

      {/* Slide index and progress: desktop only, when there is no film */}
      <div className={cn("wrap absolute inset-x-0 bottom-8 z-10 hidden items-end justify-between", !showFilm && "md:flex")}>
        <ol className="flex gap-3" aria-label="Photographs">
          {slides.map((s, n) => (
            <li key={s.src}>
              <button
                type="button"
                onClick={() => setI(n)}
                aria-label={`Show ${s.place}`}
                aria-current={n === i}
                className="group flex min-h-11 w-16 flex-col justify-end gap-2 text-left"
              >
                <span className={cn("label text-[0.65rem] transition-colors", n === i ? "text-bone" : "text-bone/45 group-hover:text-bone/80")}>
                  {String(n + 1).padStart(2, "0")}
                </span>
                <span className="block h-px w-full bg-bone/25">
                  {n === i ? (
                    <span
                      key={`bar-${i}`}
                      className={cn("block h-px origin-left bg-gold", reduce ? "scale-x-100" : "animate-fillbar")}
                      style={{ "--slide-ms": `${SLIDE_MS}ms` } as CSSProperties}
                    />
                  ) : null}
                </span>
              </button>
            </li>
          ))}
        </ol>
        <p aria-live="polite" className="label text-bone/75">
          {slides[i].place}
        </p>
      </div>
    </section>
  );
}

/**
 * A heading whose lines rise out of a mask, one after another.
 * `onLoad` plays at once (for the hero); otherwise it plays when scrolled into view.
 */
export function MaskLines({
  lines,
  as = "h2",
  className,
  onLoad = false,
  delay = 0,
}: {
  lines: ReactNode[];
  as?: "h1" | "h2" | "p";
  className?: string;
  onLoad?: boolean;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  const Tag = as === "h1" ? motion.h1 : as === "p" ? motion.p : motion.h2;
  // The trigger is the whole heading (always on screen), not the hidden lines:
  // a line that starts below its mask never "enters" the viewport by itself.
  const play = onLoad ? { animate: "show" } : { whileInView: "show", viewport: { once: true, amount: 0.2 } };
  return (
    <Tag className={className} initial={reduce ? false : "hidden"} {...play}>
      {lines.map((line, n) => (
        <span key={n} className="block overflow-hidden pb-[0.08em]">
          <motion.span
            className="block"
            variants={{ hidden: { y: "105%" }, show: { y: "0%" } }}
            transition={{ duration: 1.1, delay: delay + n * 0.12, ease: [0.16, 1, 0.3, 1] }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
