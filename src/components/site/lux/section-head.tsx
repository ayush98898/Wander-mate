import Link from "next/link";
import type { ReactNode } from "react";

import { GoldRule } from "@/components/site/lux/effects";
import { MaskLines } from "@/components/site/lux/lux-hero";
import { cn } from "@/lib/utils";

/** The homepage's section heading: a gold kicker, a drawn gold rule and lines that rise out of a mask. */
export function SectionHead({
  kicker,
  lines,
  sub,
  light = false,
  align = "center",
  className,
}: {
  kicker: string;
  lines: ReactNode[];
  sub?: ReactNode;
  light?: boolean;
  align?: "center" | "left";
  className?: string;
}) {
  const left = align === "left";
  return (
    <div className={cn("mb-10 flex max-w-3xl flex-col md:mb-16", left ? "items-start text-left" : "mx-auto items-center text-center", className)}>
      <p className="label text-gold">{kicker}</p>
      <GoldRule className={cn("mt-4", left && "origin-left")} />
      <MaskLines lines={lines} className={`display mt-5 text-[2.5rem] leading-[1.02] md:text-[4.2rem] ${light ? "text-bone" : "text-ink"}`} />
      {sub ? <p className={`mt-5 max-w-xl text-[0.95rem] leading-relaxed md:text-base ${light ? "text-bone/70" : "text-smoke"}`}>{sub}</p> : null}
    </div>
  );
}

/** A centred "see all" link with a gold underline that draws in on hover. */
export function MoreLink({ href, children, light = false }: { href: string; children: ReactNode; light?: boolean }) {
  return (
    <div className="mt-10 text-center md:mt-14">
      <Link href={href} className={`label group relative inline-flex min-h-11 cursor-pointer items-center pb-1 ${light ? "text-bone" : "text-ink"}`}>
        {children}
        <span aria-hidden className="absolute inset-x-0 bottom-1 h-px origin-left bg-gold transition-transform duration-500 group-hover:scale-x-50" />
      </Link>
    </div>
  );
}

/** A centred statement in large serif type, used between sections. */
export function Statement({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section className={cn("bg-bone py-20 md:py-32", className)}>
      <div className="wrap flex flex-col items-center text-center">
        <GoldRule />
        <p className="display mt-8 max-w-4xl text-[1.9rem] leading-[1.18] text-ink md:text-[3.2rem]">{children}</p>
      </div>
    </section>
  );
}
