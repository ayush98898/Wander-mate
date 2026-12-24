import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Reveal } from "@/components/site/reveal";
import { SplitHeading } from "@/components/site/split-heading";
import { site, testimonials } from "@/lib/content";
import { getDestination } from "@/lib/destinations";
import { livePosts } from "@/lib/journal";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "WanderMate: Varanasi Tours & Heritage Journeys in India",
  absolute: true,
  description:
    "Private and small-group Varanasi tours led by people from Kashi, from the Ganga Aarti to Dev Deepawali, and heritage journeys across India and the world.",
  path: "/",
});

/** Luxury editorial homepage: few words, large photographs, generous space. */

const journeys = [
  { slug: "banaras-unfiltered", image: "/images/journal/kashi-boatman-sunrise.jpg", alt: "A boatman readies his boat on the Ganga at sunrise", tall: true },
  { slug: "kashi-premium", image: "/images/journal/kashi-traveller-boat.jpg", alt: "A traveller on a wooden boat facing the ghats of Varanasi", tall: false },
  { slug: "kashi-in-four-days", image: "/images/journal/kashi-aarti-priests.jpg", alt: "Priests raise flaming lamps at the evening Ganga Aarti", tall: false },
];
const kashi = getDestination("kashi");
const rows = journeys
  .map((j) => ({ ...j, trip: kashi?.trips.find((t) => t.slug === j.slug) }))
  .filter((r) => r.trip !== undefined);

const beyond = ["braj", "rajputana", "kyoto", "jordan"]
  .map((slug) => getDestination(slug))
  .filter((d) => d !== undefined);

const quote = testimonials[0];
const quoteLine = `${quote.quote.split(". ")[0].replace(/\.$/, "")}.`;

export default function Home() {
  const stories = livePosts()
    .filter((p) => p.index !== false)
    .slice(0, 3);

  return (
    <>
      {/* ---------- Hero: one photograph, one line ---------- */}
      <section className="relative isolate flex min-h-svh flex-col items-center justify-end overflow-hidden bg-ink text-bone">
        <Image
          src="/images/journal/kashi-golden-hour-ghats.jpg"
          alt="The ghats of Varanasi at golden hour, boats resting on the Ganga"
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover"
          style={{ objectPosition: "50% 60%" }}
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/20 to-black/35" />
        <div className="wrap flex flex-col items-center pb-20 text-center md:pb-28">
          <p className="label text-bone/75">Varanasi · India</p>
          <SplitHeading as="h1" onLoad delay={0.2} className="display mt-6 text-[clamp(3.4rem,9vw,9.5rem)] leading-[0.9]">
            Feel the <em>centuries.</em>
          </SplitHeading>
          <Link href="#journeys" className="label mt-12 inline-flex min-h-11 items-center gap-3 text-bone/80 hover:text-bone">
            <span aria-hidden className="block h-8 w-px bg-bone/50" />
            Discover
          </Link>
        </div>
      </section>

      {/* ---------- A single statement ---------- */}
      <section className="py-32 md:py-48">
        <Reveal className="wrap mx-auto max-w-4xl text-center">
          <p className="display text-[clamp(2rem,4.2vw,3.6rem)] leading-[1.15] text-balance">
            Private journeys in the world&rsquo;s oldest living city, with the people who keep it <em>alive.</em>
          </p>
          <Link href="/about" className="label ul mt-12 inline-block text-smoke">
            Our story
          </Link>
        </Reveal>
      </section>

      {/* ---------- Full-bleed: the river at dawn ---------- */}
      <Reveal>
        <div className="relative h-[62vh] min-h-[22rem] w-full overflow-hidden bg-ink md:h-[88vh]">
          <Image
            src="/images/journal/kashi-mist-boat.jpg"
            alt="A wooden boat resting on the Ganga in the morning mist"
            fill
            sizes="100vw"
            className="object-cover"
          />
        </div>
      </Reveal>

      {/* ---------- Journeys: alternating editorial rows ---------- */}
      <section id="journeys" className="scroll-mt-20 py-32 md:py-48">
        <div className="wrap">
          <div className="mb-20 text-center md:mb-28">
            <p className="label text-smoke">Journeys in Kashi</p>
            <SplitHeading className="display mt-5 text-5xl md:text-7xl">
              Begin by the <em>river</em>
            </SplitHeading>
          </div>
          <ol className="grid gap-24 md:gap-40">
            {rows.map((r, i) => {
              const flip = i % 2 === 1;
              return (
                <li key={r.slug}>
                  <Link href={r.trip!.href ?? "/destinations/kashi"} className="group grid items-center gap-10 md:grid-cols-12 md:gap-16">
                    <Reveal className={flip ? "md:order-2 md:col-span-7 md:col-start-6" : "md:col-span-7"}>
                      <div className={`relative overflow-hidden bg-stone/40 ${r.tall ? "aspect-[4/5] md:mx-auto md:w-4/5" : "aspect-[3/2]"}`}>
                        <Image
                          src={r.image}
                          alt={r.alt}
                          fill
                          sizes="(min-width:768px) 55vw, 100vw"
                          className="object-cover transition-transform duration-[1.6s] ease-[var(--ease-expo)] group-hover:scale-[1.03]"
                        />
                      </div>
                    </Reveal>
                    <Reveal delay={0.1} className={flip ? "md:order-1 md:col-span-4 md:col-start-1" : "md:col-span-4 md:col-start-9"}>
                      <p className="label text-smoke">{r.trip!.duration}</p>
                      <h3 className="display mt-4 text-4xl leading-[1.05] md:text-5xl">{r.trip!.name}</h3>
                      <p className="label mt-6 text-ochre">{r.trip!.price ? `From ${r.trip!.price}` : "Priced on request"}</p>
                      <span className="label ul mt-10 inline-block">Discover</span>
                    </Reveal>
                  </Link>
                </li>
              );
            })}
          </ol>
          <div className="mt-24 text-center md:mt-32">
            <Link href="/destinations/kashi" className="label ul text-smoke">
              Every journey in Kashi
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- One voice ---------- */}
      <section className="bg-paper py-32 md:py-44">
        <Reveal className="wrap mx-auto max-w-3xl text-center">
          <p className="label text-smoke">
            {site.rating.score} ★ · {site.rating.count} reviews
          </p>
          <blockquote className="display mt-10 text-[clamp(1.9rem,3.6vw,3.1rem)] leading-[1.18] text-balance">
            &ldquo;{quoteLine}&rdquo;
          </blockquote>
          <p className="label mt-10 text-smoke">
            {quote.name}, {quote.place}
          </p>
        </Reveal>
      </section>

      {/* ---------- Beyond Kashi ---------- */}
      <section className="py-32 md:py-48">
        <div className="wrap">
          <div className="mb-16 text-center md:mb-24">
            <p className="label text-smoke">On request</p>
            <SplitHeading className="display mt-5 text-5xl md:text-7xl">
              Beyond <em>Kashi</em>
            </SplitHeading>
          </div>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-8 lg:grid-cols-4">
            {beyond.map((d, i) => (
              <Reveal key={d!.slug} delay={i * 0.06}>
                <li>
                  <Link href={`/destinations/${d!.slug}`} className="group block">
                    <div className="relative aspect-[3/4] overflow-hidden bg-stone/40">
                      <Image
                        src={d!.image ?? "/images/hero-ghats.jpg"}
                        alt={d!.name}
                        fill
                        sizes="(min-width:1024px) 24vw, 48vw"
                        className="object-cover transition-transform duration-[1.6s] ease-[var(--ease-expo)] group-hover:scale-[1.04]"
                      />
                    </div>
                    <p className="label mt-5 text-center">{d!.name}</p>
                  </Link>
                </li>
              </Reveal>
            ))}
          </ul>
          <div className="mt-20 text-center">
            <Link href="/destinations" className="label ul text-smoke">
              All destinations
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- Journal ---------- */}
      <section className="border-t border-ink/10 py-32 md:py-48">
        <div className="wrap">
          <div className="mb-16 text-center md:mb-24">
            <p className="label text-smoke">The Journal</p>
            <SplitHeading className="display mt-5 text-5xl md:text-7xl">
              Notes from the <em>road</em>
            </SplitHeading>
          </div>
          <ul className="grid gap-x-8 gap-y-16 md:grid-cols-3">
            {stories.map((p, i) => (
              <Reveal key={p.slug} delay={i * 0.08}>
                <li>
                  <Link href={`/journal/${p.slug}`} className="group block text-center">
                    <div className="relative aspect-[4/5] overflow-hidden bg-stone/40">
                      <Image
                        src={p.image}
                        alt={p.imageAlt}
                        fill
                        sizes="(min-width:768px) 31vw, 100vw"
                        style={{ objectPosition: p.imagePosition }}
                        className="object-cover transition-transform duration-[1.6s] ease-[var(--ease-expo)] group-hover:scale-[1.03]"
                      />
                    </div>
                    <h3 className="display mt-6 text-[1.9rem] leading-[1.1]">{p.title}</h3>
                  </Link>
                </li>
              </Reveal>
            ))}
          </ul>
          <div className="mt-20 flex flex-wrap justify-center gap-x-10 gap-y-4 text-center">
            <Link href="/journal" className="label ul text-smoke">
              All stories
            </Link>
            <Link href="/travel-guides" className="label ul text-smoke">
              India travel guides
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- Close: a last photograph before the footer's invitation ---------- */}
      <Reveal>
        <div className="relative h-[60vh] min-h-[20rem] w-full overflow-hidden bg-ink md:h-[80vh]">
          <Image
            src="/images/journal/kashi-sage-steps.jpg"
            alt="A sage sits on the ghat steps of Varanasi at sunrise"
            fill
            sizes="100vw"
            className="object-cover"
            style={{ objectPosition: "60% 50%" }}
          />
        </div>
      </Reveal>
    </>
  );
}
