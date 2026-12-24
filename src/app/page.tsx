import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { HeroSlides, type Slide } from "@/components/site/hero-slides";
import { Reveal } from "@/components/site/reveal";
import { SplitHeading } from "@/components/site/split-heading";
import { Btn } from "@/components/site/ui";
import { site, team, testimonials } from "@/lib/content";
import { getDestination } from "@/lib/destinations";
import { livePosts } from "@/lib/journal";
import { pageMeta } from "@/lib/seo";
import { liveTravelGuides } from "@/lib/travel-guides";

export const metadata: Metadata = pageMeta({
  title: "WanderMate: Varanasi Tours & Heritage Journeys in India",
  absolute: true,
  description:
    "Private and small-group Varanasi tours led by people from Kashi, from the Ganga Aarti to Dev Deepawali, and heritage journeys across India and the world.",
  path: "/",
});

const slides: Slide[] = [
  { src: "/images/journal/aarti-torches-dashashwamedh.jpg", alt: "Priests raise flaming lamps at the Ganga Aarti on Dashashwamedh Ghat", place: "The Ganga Aarti, Kashi", position: "50% 35%" },
  { src: "/images/journal/darbhanga-ghat.jpg", alt: "The sandstone palace above Darbhanga Ghat, Varanasi, with boats below", place: "Darbhanga Ghat, Kashi", position: "50% 40%" },
  { src: "/images/golden-boats.jpg", alt: "Wooden boats on the Ganga in golden morning light", place: "Morning on the Ganga, Kashi" },
  { src: "/images/hero-ghats.jpg", alt: "The ghats of Varanasi from above, boats gathered on the Ganga", place: "The ghats of Kashi" },
];

/** Three Kashi journeys, shown as photographs: the ones most people book. */
const kashiPicks: { slug: string; image: string; alt: string; position?: string }[] = [
  { slug: "banaras-unfiltered", image: "/images/sunrise-boats.jpg", alt: "Boats on the Ganga at sunrise" },
  { slug: "kashi-premium", image: "/images/golden-boats.jpg", alt: "Wooden boats on the Ganga in golden light" },
  { slug: "kashi-in-four-days", image: "/images/premium/stock/day1-aarti-priest.jpg", alt: "A priest at the Ganga Aarti", position: "50% 30%" },
];
const kashi = getDestination("kashi");
const kashiCards = kashiPicks
  .map((p) => ({ ...p, trip: kashi?.trips.find((t) => t.slug === p.slug) }))
  .filter((c) => c.trip !== undefined);

/** Beyond Kashi: four places, photograph and name only. */
const beyond = ["braj", "rajputana", "kyoto", "jordan"]
  .map((slug) => getDestination(slug))
  .filter((d) => d !== undefined);

const quote = testimonials[0];

export default function Home() {
  const stories = livePosts()
    .filter((p) => p.index !== false)
    .slice(0, 3);
  const guides = liveTravelGuides().slice(0, 3);
  const reads = [
    { href: "/varanasi-travel-guide", image: "/images/hero-ghats.jpg", alt: "The ghats of Varanasi from above", title: "Varanasi travel guide", position: undefined as string | undefined },
    ...stories.map((p) => ({ href: `/journal/${p.slug}`, image: p.image, alt: p.imageAlt, title: p.title, position: p.imagePosition })),
    ...guides.map((g) => ({ href: `/travel-guides/${g.slug}`, image: g.image, alt: g.imageAlt, title: `${g.name} travel guide`, position: g.imagePosition })),
  ].slice(0, 4);

  return (
    <>
      {/* ---------- 1 · Hero: the photograph does the talking ---------- */}
      <section className="relative isolate flex min-h-svh flex-col justify-end overflow-hidden bg-ink text-bone">
        <HeroSlides slides={slides} />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/20 to-black/40" />
        <div className="wrap pt-36 pb-16 md:pb-20">
          <SplitHeading as="h1" onLoad delay={0.2} className="display text-[clamp(4rem,13.5vw,15rem)] leading-[0.82]">
            Feel the <em>centuries.</em>
          </SplitHeading>
          <p className="mt-6 text-lg text-bone/85 md:text-xl">Varanasi, with the people who keep it alive.</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Btn href="#kashi" variant="light">
              Explore Kashi
            </Btn>
            <Btn href="/plan" variant="line-light">
              Plan a journey
            </Btn>
          </div>
        </div>
      </section>

      {/* ---------- 2 · Begin in Kashi: three journeys as photographs ---------- */}
      <section id="kashi" className="scroll-mt-20 py-24 md:py-32">
        <div className="wrap">
          <div className="mb-12 flex items-end justify-between gap-6">
            <SplitHeading className="display text-5xl md:text-7xl">
              Begin in <em>Kashi</em>
            </SplitHeading>
            <Link href="/destinations/kashi" className="label ul shrink-0 text-smoke">
              All Kashi journeys
            </Link>
          </div>
          <ul className="grid gap-6 md:grid-cols-3">
            {kashiCards.map((c, i) => (
              <Reveal key={c.slug} delay={i * 0.08}>
                <li>
                  <Link href={c.trip!.href ?? "/destinations/kashi"} className="group block">
                    <div className="relative aspect-[4/5] overflow-hidden bg-ink">
                      <Image
                        src={c.image}
                        alt={c.alt}
                        fill
                        sizes="(min-width:768px) 31vw, 100vw"
                        style={{ objectPosition: c.position }}
                        className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-expo)] group-hover:scale-[1.04]"
                      />
                    </div>
                    <div className="mt-5 flex items-baseline justify-between gap-4">
                      <h3 className="display text-3xl">
                        <span className="ul">{c.trip!.name}</span>
                      </h3>
                      <span className="label shrink-0 text-ochre">{c.trip!.price ? `From ${c.trip!.price}` : "On request"}</span>
                    </div>
                    <p className="label mt-2 text-smoke">{c.trip!.duration}</p>
                  </Link>
                </li>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- 3 · One voice, over the river ---------- */}
      <section className="relative isolate overflow-hidden bg-ink py-32 text-bone md:py-48">
        <Image
          src="/images/fog-boats.jpg"
          alt=""
          fill
          sizes="100vw"
          className="-z-20 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-black/45" />
        <figure className="wrap max-w-4xl text-center">
          <p className="display text-5xl md:text-6xl">
            {site.rating.score} <span className="text-ochre-lit">★</span>
          </p>
          <p className="label mt-3 text-bone/60">{site.rating.count} traveller reviews</p>
          <blockquote className="display mt-12 text-3xl leading-[1.15] text-balance md:text-5xl">
            &ldquo;{quote.quote.split(". ")[0].replace(/\.$/, "")}.&rdquo;
          </blockquote>
          <figcaption className="label mt-8 text-bone/60">
            {quote.name} · {quote.place}
          </figcaption>
        </figure>
      </section>

      {/* ---------- 4 · Beyond Kashi: four photographs ---------- */}
      <section className="py-24 md:py-32">
        <div className="wrap">
          <div className="mb-12 flex items-end justify-between gap-6">
            <SplitHeading className="display text-5xl md:text-7xl">
              Beyond <em>Kashi</em>
            </SplitHeading>
            <Link href="/destinations" className="label ul shrink-0 text-smoke">
              All destinations
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {beyond.map((d, i) => (
              <Reveal key={d!.slug} delay={i * 0.06}>
                <li>
                  <Link href={`/destinations/${d!.slug}`} className="group relative block aspect-[3/4] overflow-hidden bg-ink">
                    <Image
                      src={d!.image ?? "/images/hero-ghats.jpg"}
                      alt={d!.name}
                      fill
                      sizes="(min-width:1024px) 24vw, 48vw"
                      className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-expo)] group-hover:scale-[1.05]"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-5 pt-16">
                      <span className="display block text-3xl leading-tight text-bone">{d!.name}</span>
                    </span>
                  </Link>
                </li>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- 5 · Read before you go ---------- */}
      <section className="border-t border-ink/12 py-24 md:py-32">
        <div className="wrap">
          <div className="mb-12 flex items-end justify-between gap-6">
            <SplitHeading className="display text-5xl md:text-7xl">
              Read before <em>you go</em>
            </SplitHeading>
            <Link href="/journal" className="label ul shrink-0 text-smoke">
              Journal
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {reads.map((r, i) => (
              <Reveal key={r.href} delay={i * 0.06}>
                <li>
                  <Link href={r.href} className="group block">
                    <div className="relative aspect-[4/5] overflow-hidden bg-ink">
                      <Image
                        src={r.image}
                        alt={r.alt}
                        fill
                        sizes="(min-width:1024px) 24vw, 48vw"
                        style={{ objectPosition: r.position }}
                        className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-expo)] group-hover:scale-[1.04]"
                      />
                    </div>
                    <h3 className="display mt-4 text-2xl leading-tight md:text-[1.7rem]">
                      <span className="ul">{r.title}</span>
                    </h3>
                  </Link>
                </li>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- 6 · The people ---------- */}
      <section className="bg-paper py-24 md:py-32">
        <div className="wrap">
          <div className="mb-12 flex items-end justify-between gap-6">
            <SplitHeading className="display text-5xl md:text-7xl">
              The people behind <em>WanderMate</em>
            </SplitHeading>
            <Link href="/about" className="label ul shrink-0 text-smoke">
              About us
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-4 sm:gap-8">
            {team.map((m, i) => (
              <Reveal key={m.name} delay={i * 0.08}>
                <div className="relative aspect-[4/5] overflow-hidden bg-stone">
                  <Image
                    src={m.image}
                    alt={`${m.name}, ${m.role}`}
                    fill
                    sizes="(min-width:768px) 30vw, 33vw"
                    className="object-cover grayscale transition-[filter] duration-700 hover:grayscale-0"
                    style={{ objectPosition: m.position }}
                  />
                </div>
                <h3 className="display mt-4 text-xl sm:text-3xl">{m.name}</h3>
                <p className="label mt-1 text-smoke max-sm:hidden">{m.role}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
