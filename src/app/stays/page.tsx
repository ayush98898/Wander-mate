import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";

import { StaySearch } from "@/components/stays/search-bar";
import { PackageCardView, PropertyCardView } from "@/components/stays/ui";
import { activeCities, allPackages, allProperties } from "@/lib/stays/catalog";
import { breadcrumbs, JsonLd, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Curated Stays: palaces, havelis and ghat-view rooms",
  description:
    "Hand-picked premium stays in Varanasi, chosen and visited by WanderMate. Book online with the full price, taxes included, and instant confirmation.",
  path: "/stays",
});

const why = [
  ["Visited, not scraped", "Every stay is one our Kashi team has slept in. We tell you which room to ask for and what the lane is like."],
  ["One honest price", "Taxes are in every price you see. No booking fees, nothing added at payment."],
  ["Confirmed online", "Instant confirmation on most dates, or a clear yes or no from the hotel within hours, with an automatic refund if it's no."],
  ["People on the ground", "A WanderMate concierge in Varanasi before and during your stay, on the phone or WhatsApp."],
];

export default async function StaysHome() {
  await connection();
  const [cities, properties, packages] = await Promise.all([activeCities(), allProperties(), allPackages()]);
  const festival = packages.filter((p) => p.festival);
  const hero = cities[0];
  return (
    <>
      <JsonLd data={breadcrumbs([["Curated Stays", "/stays"]])} />
      <section className="relative isolate overflow-hidden bg-ink text-bone">
        <Image src={hero?.hero_image ?? "/images/ghats-panorama.jpg"} alt="" fill priority sizes="100vw" className="-z-20 object-cover" />
        {hero?.hero_video ? (
          <video className="absolute inset-0 -z-20 size-full object-cover motion-reduce:hidden" autoPlay muted loop playsInline preload="metadata" aria-hidden>
            <source src={hero.hero_video} type="video/mp4" />
          </video>
        ) : null}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/45 to-black/50" />
        <div className="wrap pt-32 pb-14 md:pt-44 md:pb-20">
          <p className="label text-bone/75">Curated Stays · Varanasi</p>
          <h1 className="display mt-5 max-w-5xl text-[3.2rem] leading-[0.92] sm:text-7xl md:text-8xl">
            Rooms worth <em>the journey.</em>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-bone/80 md:text-lg">
            A small list of palaces, havelis and ghat-side rooms we know well, with the boat, the aarti and the darshan arranged.
          </p>
          <StaySearch cities={cities.map((c) => ({ slug: c.slug, name: c.name }))} />
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="display text-5xl md:text-6xl">Featured stays</h2>
            {cities.map((c) => (
              <Link key={c.slug} href={`/stays/${c.slug}`} className="label ul">
                All stays in {c.name}
              </Link>
            ))}
          </div>
          <div className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {properties.slice(0, 6).map((p) => (
              <PropertyCardView key={p.id} p={p} />
            ))}
          </div>
        </div>
      </section>

      {packages.length ? (
        <section className="bg-paper py-20 md:py-28">
          <div className="wrap">
            <h2 className="display text-5xl md:text-6xl">Stay packages</h2>
            <p className="mt-4 max-w-2xl text-ink-2">The room with the river arranged around it: boat, aarti seating, darshan and transfers in one booking.</p>
            <div className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-2">
              {packages.map((p) => (
                <PackageCardView key={p.id} p={p} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {festival.length ? (
        <section className="py-20 md:py-28">
          <div className="wrap">
            <h2 className="display text-5xl md:text-6xl">Festival editions</h2>
            <div className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-2">
              {festival.map((p) => (
                <PackageCardView key={p.id} p={p} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="relative isolate overflow-hidden bg-river py-20 text-bone md:py-28">
        <Image src="/images/river-haze.jpg" alt="" fill sizes="100vw" className="-z-10 object-cover opacity-25" />
        <div className="wrap">
          <h2 className="display text-5xl md:text-6xl">Why book with WanderMate</h2>
          <ul className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {why.map(([t, b]) => (
              <li key={t}>
                <h3 className="display text-3xl">{t}</h3>
                <p className="mt-3 text-sm leading-relaxed text-bone/80">{b}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
