"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import Link from "next/link";
import { useRef, type ReactNode } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export type JourneyItem = { href: string; image: string; name: string; place: string; length: string };

/**
 * Desktop: the section pins and vertical scroll carries the journeys sideways,
 * each photograph drifting a little inside its frame. Phone (or reduced motion):
 * a native swipe row.
 */
export function PinnedJourneys({ items, intro }: { items: JourneyItem[]; intro: ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const el = track.current!;
        const distance = () => el.scrollWidth - window.innerWidth;
        const tween = gsap.to(el, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: section.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => gsap.set(bar.current, { scaleX: self.progress }),
          },
        });
        // Each photo slides gently against the scroll for depth.
        gsap.utils.toArray<HTMLElement>("[data-drift]").forEach((img) => {
          gsap.fromTo(
            img,
            { xPercent: -6 },
            {
              xPercent: 6,
              ease: "none",
              scrollTrigger: { trigger: img, containerAnimation: tween, start: "left right", end: "right left", scrub: true },
            },
          );
        });
        return () => tween.kill();
      });
      return () => mm.revert();
    },
    { scope: section },
  );

  return (
    <section ref={section} className="relative overflow-hidden bg-ivory py-16 lg:flex lg:h-svh lg:flex-col lg:justify-center lg:py-0">
      <div className="wrap mb-10 lg:hidden">{intro}</div>
      <div
        ref={track}
        className="no-scrollbar flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 will-change-transform md:px-10 lg:snap-none lg:gap-10 lg:overflow-visible"
      >
        <div className="hidden shrink-0 flex-col justify-center lg:flex lg:w-[36vw] lg:pr-12">{intro}</div>
        {items.map((j) => (
          <Link key={j.href + j.name} href={j.href} data-cursor="View" className="group block w-[78vw] shrink-0 snap-start sm:w-[46vw] lg:w-[26vw]">
            <div className="relative aspect-[4/5] overflow-hidden bg-stone">
              <div data-drift className="absolute inset-y-0 -left-[8%] w-[116%]">
                <Image
                  src={j.image}
                  alt={j.name}
                  fill
                  sizes="(min-width:1024px) 30vw, 80vw"
                  className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-expo)] group-hover:scale-[1.04]"
                />
              </div>
            </div>
            <p className="label mt-5 text-gold">{j.place}</p>
            <h3 className="display mt-2 text-[1.9rem] leading-tight text-ink lg:text-[2.2rem]">{j.name}</h3>
            <p className="mt-1 text-sm text-smoke">{j.length}</p>
          </Link>
        ))}
        <div aria-hidden className="w-1 shrink-0 lg:w-[8vw]" />
      </div>
      <div className="wrap mt-10 hidden lg:block">
        <div className="h-px w-full bg-ink/12">
          <div ref={bar} className="h-px origin-left scale-x-0 bg-gold" />
        </div>
      </div>
    </section>
  );
}
