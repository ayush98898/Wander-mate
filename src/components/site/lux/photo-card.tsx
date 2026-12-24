import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Editorial photo card: a tall photograph that slowly enlarges on hover,
 * then a gold kicker, a serif name and an optional line and detail.
 */
export function PhotoCard({
  href,
  image,
  alt = "",
  kicker,
  title,
  line,
  meta,
  badge,
  ratio = "aspect-[4/5]",
  sizes = "(min-width:1024px) 30vw, (min-width:768px) 45vw, 50vw",
  compact = false,
  cursor = "View",
  position,
}: {
  href: string;
  image?: string;
  alt?: string;
  kicker?: ReactNode;
  title: ReactNode;
  line?: ReactNode;
  meta?: ReactNode;
  badge?: string;
  ratio?: string;
  sizes?: string;
  /** Phones in a two-column grid: smaller type, no line. */
  compact?: boolean;
  cursor?: string;
  position?: string;
}) {
  return (
    <Link href={href} data-cursor={cursor} className="group block cursor-pointer">
      <div className={cn("relative overflow-hidden bg-stone/40", ratio)}>
        {image ? (
          <Image
            src={image}
            alt={alt}
            fill
            sizes={sizes}
            style={{ objectPosition: position }}
            className="object-cover transition-transform duration-[1400ms] ease-[var(--ease-expo)] group-hover:scale-[1.06]"
          />
        ) : (
          <div className="absolute inset-0 bg-ink" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
        {badge ? <span className="label absolute top-3 left-3 bg-bone/90 px-2.5 py-1 text-[0.62rem] text-ink">{badge}</span> : null}
      </div>
      <div className={compact ? "mt-3" : "mt-5"}>
        {kicker ? <p className={cn("label text-gold", compact && "text-[0.62rem]")}>{kicker}</p> : null}
        <h3 className={cn("display mt-2 text-ink", compact ? "text-[1.45rem] leading-[1.08] md:text-[2rem]" : "text-[1.9rem] leading-[1.06] md:text-[2.2rem]")}>
          <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 group-hover:bg-[length:100%_1px]">
            {title}
          </span>
        </h3>
        {line ? <p className={cn("mt-3 line-clamp-3 max-w-md text-[0.92rem] leading-relaxed text-smoke", compact && "hidden md:block")}>{line}</p> : null}
        {meta ? <p className={cn("label mt-3 text-smoke", compact && "text-[0.6rem]")}>{meta}</p> : null}
      </div>
    </Link>
  );
}
