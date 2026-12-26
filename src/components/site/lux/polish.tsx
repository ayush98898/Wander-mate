"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";

gsap.registerPlugin(ScrollTrigger);

/**
 * Weighted, smooth scrolling on desktop (Lenis), kept in step with GSAP's pinned
 * sections. Off on touch screens and for reduced motion, where native scroll is better.
 */
export function SmoothScroll() {
  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || still) return;
    const lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), anchors: true });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
  return null;
}

/**
 * Desktop only: a small gold ring that trails the pointer and opens into a
 * labelled circle over anything marked data-cursor="View".
 */
const finePointer = {
  subscribe: (cb: () => void) => {
    const mq = window.matchMedia("(pointer: fine)");
    mq.addEventListener("change", cb);
    return () => mq.removeEventListener("change", cb);
  },
  get: () => window.matchMedia("(pointer: fine)").matches,
  server: () => false,
};

export function LuxCursor() {
  const reduce = useReducedMotion();
  const fine = useSyncExternalStore(finePointer.subscribe, finePointer.get, finePointer.server);
  const on = fine && !reduce;
  const [label, setLabel] = useState<string | null>(null);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.4 });

  useEffect(() => {
    if (!on) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const t = (e.target as Element | null)?.closest?.("[data-cursor]");
      setLabel(t ? t.getAttribute("data-cursor") : null);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [on, x, y]);

  if (!on) return null;
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-[60] hidden items-center justify-center rounded-full border md:flex"
      style={{ x: sx, y: sy, translateX: "-50%", translateY: "-50%" }}
      animate={
        label
          ? { width: 84, height: 84, backgroundColor: "rgba(168,135,79,0.92)", borderColor: "rgba(168,135,79,0)" }
          : { width: 18, height: 18, backgroundColor: "rgba(168,135,79,0)", borderColor: "rgba(168,135,79,0.9)" }
      }
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.span className="label text-[0.65rem] text-bone" animate={{ opacity: label ? 1 : 0 }}>
        {label}
      </motion.span>
    </motion.div>
  );
}

/** A brief wordmark intro over the homepage on first paint; pure CSS, so it never blocks reading. */
export function Intro() {
  if (usePathname() !== "/") return null;
  return (
    <div aria-hidden className="intro pointer-events-none fixed inset-0 z-[70] flex items-center justify-center bg-ink">
      <span className="intro-mark text-[1.1rem] font-medium tracking-[0.5em] text-bone uppercase md:text-[1.4rem]">WanderMate</span>
    </div>
  );
}
