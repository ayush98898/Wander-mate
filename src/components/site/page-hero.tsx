import Image from "next/image";
import type { ReactNode } from "react";

import { SplitHeading } from "@/components/site/split-heading";

/**
 * Full-bleed photograph hero for inner pages, in the homepage's manner:
 * centred words, a gold rule, a slow push-in, film grain and a soft veil.
 * Phones get a shorter frame so the first section shows beneath it.
 */
export function PageHero({
  image,
  label,
  title,
  intro,
  position = "50% 50%",
  children,
  tall = false,
}: {
  image: string;
  label: string;
  title: ReactNode;
  intro?: ReactNode;
  position?: string;
  children?: ReactNode;
  tall?: boolean;
}) {
  return (
    <section
      className={`grain relative isolate flex items-center overflow-hidden bg-ink text-bone ${tall ? "min-h-svh" : "min-h-[74svh] md:min-h-[88svh]"}`}
    >
      <Image
        src={image}
        alt=""
        fill
        priority
        sizes="100vw"
        className="animate-kenburns -z-20 object-cover"
        style={{ objectPosition: position }}
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/55 via-black/25 to-black/75" />
      <div className="wrap flex flex-col items-center pt-32 pb-16 text-center md:pb-20">
        <p className="label text-bone/80">{label}</p>
        <span aria-hidden className="mt-5 block h-px w-16 bg-gold" />
        <SplitHeading as="h1" onLoad className="display mt-6 max-w-5xl text-[2.9rem] leading-[1.02] sm:text-6xl md:text-[5.4rem] md:leading-[0.98]">
          {title}
        </SplitHeading>
        {intro ? <p className="mt-7 max-w-xl text-[0.95rem] leading-relaxed text-bone/80 md:text-lg">{intro}</p> : null}
        {children ? <div className="mt-2 flex w-full flex-col items-center">{children}</div> : null}
      </div>
      <span aria-hidden className="absolute bottom-6 left-1/2 hidden h-10 w-px -translate-x-1/2 bg-gradient-to-b from-bone/0 to-bone/60 md:block" />
    </section>
  );
}
