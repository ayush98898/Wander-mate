import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { PageHero } from "@/components/site/page-hero";
import { ParallaxImage, Rise } from "@/components/site/lux/effects";
import { MoreLink, SectionHead, Statement } from "@/components/site/lux/section-head";
import { brandFacts, brandFaqs } from "@/lib/brand";
import { approach, site, team } from "@/lib/content";
import { allTrips, destinations } from "@/lib/destinations";
import { routeTrips } from "@/lib/tours/routes";
import { livePosts } from "@/lib/journal";
import { liveTravelGuides } from "@/lib/travel-guides";
import { abs, breadcrumbs, JsonLd, ORG_ID, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "About WanderMate — Luxury Heritage Journeys",
  description:
    "WanderMate was founded by Ayush Singh, Ritesh Singh and Vineet: tailor-made heritage journeys across India and the world, designed by our travel designers.",
  path: "/about",
});

export default function AboutPage() {
  const guides = 1 + liveTravelGuides().length + livePosts().filter((p) => p.category === "Guides").length;
  const glance: [number, string, string][] = [
    [destinations.length, "Destinations", "/destinations"],
    [allTrips.length + routeTrips.length, "Journeys", "/journeys"],
    [guides, "Travel guides", "/travel-guides"],
    [livePosts().filter((p) => p.category !== "Guides").length, "Journal stories", "/journal"],
  ];
  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "AboutPage",
            url: abs("/about"),
            about: { "@id": ORG_ID },
            mainEntity: team.map((m) => ({
              "@type": "Person",
              name: m.name,
              jobTitle: m.role,
              description: m.bio,
              image: abs(m.image),
              worksFor: { "@id": ORG_ID },
            })),
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: brandFaqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          },
          breadcrumbs([["About", "/about"]]),
        ]}
      />
      <PageHero
        image="/images/journal/ladakh-pangong-reflection.jpg"
        position="50% 55%"
        label="About WanderMate"
        title="Local roots, modern ease"
        intro="A luxury heritage travel company. Our travel designers create private journeys across India and the world."
      />

      <Statement>
        Travelling is more than visiting a destination. It is immersing yourself in the stories, the culture and the energy of a place.
      </Statement>

      {/* ---------- Our story ---------- */}
      <section className="bg-ivory py-16 md:py-28">
        <div className="wrap grid gap-10 md:grid-cols-12 md:items-center md:gap-16">
          <Rise className="md:col-span-6">
            <ParallaxImage src="/images/journal/amber-fort-from-maota.jpg" alt="Amber Fort above Maota Lake, Jaipur" sizes="(min-width:768px) 50vw, 100vw" className="aspect-[4/5]" amount={6} />
          </Rise>
          <Rise delay={0.08} className="md:col-span-5 md:col-start-8">
            <p className="label text-gold">Our story</p>
            <span aria-hidden className="mt-4 block h-px w-16 bg-gold" />
            <h2 className="display mt-6 text-[2.4rem] leading-[1.04] text-ink md:text-[3.6rem]">Heritage, opened with care</h2>
            <div className="mt-6 space-y-5 text-[0.98rem] leading-relaxed text-smoke md:text-lg">
              <p>
                WanderMate was built on a shared passion for exploration and a deep appreciation for the heritage of India and the world. Founded by
                Ayush Singh, an IIT Delhi alumnus, alongside co-founders Ritesh Singh and Vineet, the team bridges traditional local knowledge and modern
                convenience.
              </p>
              <p>
                Every journey is private and tailor-made for families, couples and small groups. A travel designer shapes it around you, and local experts
                open each place: the guide, the craftsman, the priest, the cook.
              </p>
            </div>
          </Rise>
        </div>
      </section>

      {/* ---------- At a glance: figures from our own lists ---------- */}
      <section className="border-t border-ink/10 bg-bone py-16 md:py-24">
        <div className="wrap">
          <SectionHead kicker="At a glance" lines={["India and the world"]} />
          <ul className="mx-auto grid max-w-5xl grid-cols-2 gap-px bg-gold/30 md:grid-cols-4">
            {glance.map(([n, l, href]) => (
              <li key={l} className="bg-bone">
                <Link href={href} className="group flex h-full flex-col items-center px-4 py-8 text-center md:py-10">
                  <span className="display text-[3rem] leading-none text-ink tabular-nums group-hover:text-gold md:text-[4rem]">{n}</span>
                  <span className="label mt-3 text-smoke">{l}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- The people ---------- */}
      <section className="border-t border-ink/10 bg-ivory py-16 md:py-28">
        <div className="wrap">
          <SectionHead kicker="The people" lines={["Meet the team"]} />
          <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-3 md:gap-8 md:overflow-visible md:px-0">
            {team.map((m, i) => (
              <li key={m.name} className="w-[78%] shrink-0 snap-start md:w-auto">
                <Rise delay={i * 0.08}>
                  <div className="relative aspect-[4/5] overflow-hidden bg-stone/40">
                    <Image src={m.image} alt={`${m.name}, ${m.role}`} fill sizes="(min-width:768px) 30vw, 78vw" className="object-cover grayscale-[15%]" style={{ objectPosition: m.position }} />
                  </div>
                  <p className="label mt-5 text-gold">{m.role}</p>
                  <h3 className="display mt-2 text-[2rem] leading-none text-ink md:text-[2.4rem]">{m.name}</h3>
                  <p className="mt-4 text-[0.92rem] leading-relaxed text-smoke">{m.bio}</p>
                </Rise>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- How we work ---------- */}
      <section className="bg-ink py-16 text-bone md:py-28">
        <div className="wrap">
          <SectionHead kicker="How we work" lines={["Designed for you,", "looked after throughout"]} light />
          <ol className="grid gap-10 sm:grid-cols-2 md:gap-12 lg:grid-cols-4">
            {approach.map((a, i) => (
              <li key={a.title}>
                <Rise delay={i * 0.06} className="border-t border-gold/50 pt-6">
                  <p className="display text-5xl text-gold tabular-nums">{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="display mt-5 text-[1.9rem] leading-[1.08]">{a.title}</h3>
                  <p className="mt-3 text-[0.92rem] leading-relaxed text-bone/70">{a.body}</p>
                </Rise>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- With our guests ---------- */}
      <section className="bg-bone py-16 md:py-28">
        <div className="wrap grid gap-10 md:grid-cols-12 md:items-center md:gap-16">
          <Rise className="md:col-span-7">
            <div className="relative aspect-[3/2] overflow-hidden bg-stone/40">
              <Image src="/images/group.jpg" alt="WanderMate travellers together on a journey" fill sizes="(min-width:768px) 58vw, 100vw" className="object-cover" style={{ objectPosition: "50% 35%" }} />
            </div>
          </Rise>
          <Rise delay={0.08} className="md:col-span-4 md:col-start-9">
            <p className="label text-gold">On the road</p>
            <span aria-hidden className="mt-4 block h-px w-16 bg-gold" />
            <h2 className="display mt-6 text-[2.2rem] leading-[1.06] text-ink md:text-[3rem]">With our guests</h2>
            <p className="mt-5 text-[0.98rem] leading-relaxed text-smoke">
              Most journeys are private. Some, like our small-group departures, bring a handful of travellers together around one host.
            </p>
            <MoreLink href={site.instagram}>Follow us on Instagram {site.instagramHandle}</MoreLink>
          </Rise>
        </div>
      </section>

      {/* WanderMate in brief: the plain facts, in the words every page and file uses. */}
      <section className="border-t border-ink/10 bg-ivory py-16 md:py-28">
        <div className="wrap">
          <SectionHead kicker="In brief" lines={["WanderMate in brief"]} />
          <dl className="mx-auto grid max-w-4xl gap-px bg-gold/30 sm:grid-cols-2">
            {brandFacts.map(([k, v], i) => (
              <div key={k} className={`bg-ivory p-6 text-center ${i === brandFacts.length - 1 && brandFacts.length % 2 ? "sm:col-span-2" : ""}`}>
                <dt className="label text-gold">{k}</dt>
                <dd className="mt-2 font-display text-[1.45rem] leading-snug text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mx-auto mt-14 max-w-3xl divide-y divide-ink/12 border-y border-ink/12">
            {brandFaqs.map((f) => (
              <details key={f.q} className="group py-6">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 font-display text-[1.45rem] leading-snug text-ink md:text-[1.7rem]">
                  {f.q}
                  <span aria-hidden className="mt-1 text-gold transition-transform duration-300 group-open:rotate-45">+</span>
                </summary>
                <p className="mt-4 text-[0.98rem] leading-relaxed text-smoke">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
