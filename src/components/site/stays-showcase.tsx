import Image from "next/image";
import Link from "next/link";

import { Reveal } from "@/components/site/reveal";
import { Btn, Eyebrow } from "@/components/site/ui";

/*
 * WanderMate Stays on the homepage. Every line here describes what the booking
 * system really does (see docs/curated-stays): keep it that way when editing.
 */

const highlights = ["Palaces", "Havelis", "Ghat-view rooms"];

const features = [
  {
    title: "Chosen, not listed",
    body: "A short list of heritage stays in Varanasi, each one our Kashi team has slept in, with notes on the room to ask for.",
  },
  {
    title: "The price is the price",
    body: "One price, taxes included, shown before you pay. No struck-through prices, no countdowns, no fees added at the end.",
  },
  {
    title: "Instant, or on request",
    body: "Confirmed at once when rooms are free. Otherwise a clear yes or no from the hotel within hours, refunded automatically if it’s no.",
  },
  {
    title: "Pay your way",
    body: "In full, or 30% now and the rest before you arrive or at check-in. UPI, card or netbanking, with a GST invoice for every stay.",
  },
];

export function StaysShowcase() {
  return (
    <section id="stays" aria-labelledby="stays-heading" className="scroll-mt-20 bg-ink py-24 text-bone md:py-36">
      <div className="wrap">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-6">
            <Link href="/stays" className="group relative block aspect-[4/5] overflow-hidden bg-black sm:aspect-[5/4] lg:aspect-[4/5]">
              <Image
                src="/images/ghats-evening.jpg"
                alt="The ghats of Varanasi at dusk, seen from the river"
                fill
                sizes="(min-width:1024px) 48vw, 100vw"
                className="object-cover opacity-90 transition-transform duration-[1.6s] ease-[var(--ease-expo)] group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <ul className="absolute inset-x-5 bottom-5 flex flex-wrap gap-2" aria-label="Kinds of stay">
                {highlights.map((h) => (
                  <li key={h} className="label border border-bone/35 bg-black/30 px-3 py-2 text-bone backdrop-blur-sm">
                    {h}
                  </li>
                ))}
              </ul>
            </Link>
          </Reveal>

          <div className="flex flex-col justify-between gap-12 lg:col-span-6">
            <div>
              <Eyebrow className="text-ochre-lit">WanderMate Stays · Varanasi</Eyebrow>
              <h2 id="stays-heading" className="display mt-6 text-5xl leading-[0.98] md:text-7xl">
                Sleep where the city <em>wakes.</em>
              </h2>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-bone/70">
                Heritage stays on and near the ghats, booked in minutes, at the price you see.
              </p>
            </div>

            <ol className="grid border-t border-bone/15 sm:grid-cols-2">
              {features.map((f, i) => (
                <li key={f.title} className="border-b border-bone/15 py-7 sm:odd:pr-8 sm:even:border-l sm:even:pl-8">
                  <Reveal delay={i * 0.06}>
                    <p className="label text-bone/40">{String(i + 1).padStart(2, "0")}</p>
                    <h3 className="display mt-3 text-3xl">{f.title}</h3>
                    <p className="mt-3 text-[0.95rem] leading-relaxed text-bone/60">{f.body}</p>
                  </Reveal>
                </li>
              ))}
            </ol>

            <div className="flex flex-wrap gap-3">
              <Btn href="/stays">Explore the stays</Btn>
              <Btn href="/stays/varanasi" variant="line-light">
                Stays in Varanasi
              </Btn>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
