"use client";

// Adapted from 21st.dev "Scroll Reveal Image" (@unlumen): https://21st.dev/@unlumen/components/scroll-reveal-image
// The frame widens and the photo settles from a zoom as it scrolls into view.

import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import Image from "next/image";
import { useRef } from "react";

export function ScrollRevealImage({
  src,
  alt,
  height = "86vh",
  fromWidth = "46%",
  toWidth = "100%",
  fromScale = 1.45,
  caption,
}: {
  src: string;
  alt: string;
  height?: string;
  fromWidth?: string;
  toWidth?: string;
  fromScale?: number;
  caption?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start start"] });

  const width = useSpring(useTransform(scrollYProgress, [0, 1], [reduce ? toWidth : fromWidth, toWidth]), { stiffness: 120, damping: 80 });
  const scale = useSpring(useTransform(scrollYProgress, [0, 1], [reduce ? 1 : fromScale, 1]), { stiffness: 120, damping: 80 });

  return (
    <figure>
      <motion.div ref={ref} className="relative mx-auto overflow-hidden bg-ink" style={{ width, height }}>
        <motion.div className="absolute inset-0" style={{ scale }}>
          <Image src={src} alt={alt} fill sizes="100vw" className="object-cover" />
        </motion.div>
      </motion.div>
      {caption ? <figcaption className="label wrap mt-4 text-right text-smoke">{caption}</figcaption> : null}
    </figure>
  );
}
