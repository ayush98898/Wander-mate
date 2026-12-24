"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useRef, type ReactNode } from "react";

/**
 * A horizontal row of cards. Phones swipe; larger screens also get quiet
 * previous / next buttons, since a mouse cannot easily scroll sideways.
 */
export function Rail({ children, label }: { children: ReactNode; label: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const go = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };
  return (
    <div className="relative">
      <ul
        ref={ref}
        aria-label={label}
        className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 md:mx-0 md:scroll-px-0 md:gap-6 md:px-0"
      >
        {children}
      </ul>
      <div className="mt-6 hidden justify-end gap-2 md:flex">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label={`Previous in ${label}`}
          className="flex size-11 cursor-pointer items-center justify-center border border-ink/20 text-ink transition-colors hover:border-gold hover:text-gold"
        >
          <ArrowLeft aria-hidden className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label={`Next in ${label}`}
          className="flex size-11 cursor-pointer items-center justify-center border border-ink/20 text-ink transition-colors hover:border-gold hover:text-gold"
        >
          <ArrowRight aria-hidden className="size-4" />
        </button>
      </div>
    </div>
  );
}
