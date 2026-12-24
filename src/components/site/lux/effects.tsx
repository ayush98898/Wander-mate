"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useRef } from "react";

import { Marquee, MarqueeContent, MarqueeItem } from "@/components/ui/marquee";
import { cn } from "@/lib/utils";

/** A photograph that moves a little slower than the page inside its frame. */
export function ParallaxImage({
  src,
  alt,
  sizes,
  className,
  amount = 10,
  position,
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  amount?: number;
  position?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : [`-${amount}%`, `${amount}%`]);
  return (
    <div ref={ref} className={cn("relative overflow-hidden bg-stone", className)}>
      <motion.div className="absolute inset-x-0 -inset-y-[12%]" style={{ y }}>
        <Image src={src} alt={alt} fill sizes={sizes} style={{ objectPosition: position }} className="object-cover" />
      </motion.div>
    </div>
  );
}

/** A thin gold rule that draws itself in when it comes into view. */
export function GoldRule({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      aria-hidden
      className={cn("block h-px w-16 origin-center bg-gold", className)}
      initial={reduce ? false : { scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
    />
  );
}

/** Content that rises gently into place. */
export function Rise({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{ duration: 1, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** A slow band of place names in large serif, alternating solid and outlined. */
export function PlaceBand({ names }: { names: string[] }) {
  return (
    <div className="overflow-hidden border-y border-ink/10 py-6 md:py-9">
      <Marquee aria-label="Destinations" pauseOnHover speed={28} gap="0rem">
        <MarqueeContent>
          {names.map((n, i) => (
            <MarqueeItem key={n} asChild>
              <span className="flex items-center gap-8 pr-8 md:gap-12 md:pr-12">
                <span
                  className={cn(
                    "display text-5xl leading-none whitespace-nowrap md:text-8xl",
                    i % 2 ? "text-transparent [-webkit-text-stroke:1px_var(--color-ink)]" : "text-ink",
                  )}
                >
                  {n}
                </span>
                <span aria-hidden className="size-2 rotate-45 bg-gold" />
              </span>
            </MarqueeItem>
          ))}
        </MarqueeContent>
      </Marquee>
    </div>
  );
}
