import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Rise } from "@/components/site/lux/effects";
import { PhotoCard } from "@/components/site/lux/photo-card";
import { Rail } from "@/components/site/lux/rail";
import { MoreLink, SectionHead } from "@/components/site/lux/section-head";
import { PageHero } from "@/components/site/page-hero";
import { TourFinder, type TourFilters } from "@/components/site/tour-finder";
import { allTrips, interleavedTrips, tripHref, type TripWithPlace } from "@/lib/destinations";
import { abs, breadcrumbs, JsonLd, pageMeta } from "@/lib/seo";
import { signatureRoutes } from "@/lib/tours/routes";

export const metadata: Metadata = pageMeta({
  title: "Luxury Heritage Tours — India & Worldwide",
  description:
    "Private heritage journeys across India and the world: Rajasthan, Kyoto, Petra, the Nile, Machu Picchu and Varanasi, each shaped around you by a travel designer.",
  path: "/journeys",
});

/** Six of our finest private journeys, with a photograph chosen for each. */
const signature: { slug: string; image?: string; alt: string }[] = [
  { slug: "rajputana-in-private", alt: "Amber Fort above Maota Lake, Jaipur" },
  { slug: "temples-of-kyoto", alt: "The pagoda of Kiyomizu-dera among autumn maples" },
  { slug: "the-nile-by-dahabiya", image: "/images/journal/karnak-hypostyle.jpg", alt: "The great columns of Karnak, Luxor" },
  { slug: "kashi-premium", alt: "Boats on the Ganga at Varanasi in golden light" },
  { slug: "petra-by-night", alt: "The Treasury at Petra lit by candles at night" },
  { slug: "machu-picchu-unhurried", alt: "Machu Picchu with Huayna Picchu behind" },
];

/**
 * Ways to browse, by mood. Each journey appears in one row only: the first that fits,
 * in this order, so festivals and small groups are not buried among the rest.
 */
const moods: { id: string; kicker: string; title: string; line: string; href: string; test: (t: TripWithPlace) => boolean }[] = [
  { id: "festivals", kicker: "Plan around a date", title: "Festivals worth travelling for", line: "The days a place is most itself.", href: "/journeys?style=Festival#search", test: (t) => t.format === "Festival" },
  { id: "indulgent", kicker: "Indulgence", title: "Indulgent escapes", line: "Palaces, private boats and the finest tables.", href: "/journeys?feel=indulgence#search", test: (t) => t.format !== "Solo Series" && t.feelings.includes("indulgence") },
  { id: "heritage", kicker: "Awe", title: "Grand heritage", line: "Forts, temples and wonders, seen properly.", href: "/journeys?feel=awe#search", test: (t) => t.format !== "Solo Series" && t.feelings.includes("awe") },
  { id: "spiritual", kicker: "Devotion", title: "Spiritual journeys", line: "Rivers, rituals and the sacred circuits.", href: "/journeys?feel=devotion#search", test: (t) => t.format !== "Solo Series" && t.feelings.includes("devotion") },
  { id: "still", kicker: "Stillness", title: "Slow and still", line: "Mountains, monasteries and unhurried days.", href: "/journeys?feel=stillness#search", test: (t) => t.format !== "Solo Series" && t.feelings.includes("stillness") },
  { id: "curious", kicker: "Curiosity", title: "Art, craft and story", line: "Makers, markets and the people who keep them.", href: "/journeys?feel=curiosity#search", test: (t) => t.format !== "Solo Series" && t.feelings.includes("curiosity") },
  { id: "small-group", kicker: "Small groups", title: "Small-group departures", line: "Fixed dates, a handful of travellers, one host.", href: "/journeys?style=Solo+Series#search", test: (t) => t.format === "Solo Series" },
];

const ROW = 10;

/** "Kyoto & Nara · Japan", but just "Bhutan" when the place and country share a name. */
const placeLabel = (t: TripWithPlace) =>
  t.destination.group === "india" || t.destination.name === t.destination.country ? t.destination.name : `${t.destination.name} · ${t.destination.country}`;

function rows() {
  const taken = new Set(signature.map((s) => s.slug));
  return moods.map((m) => {
    const list = interleavedTrips.filter((t) => !taken.has(t.slug) && m.test(t)).slice(0, ROW);
    for (const t of list) taken.add(t.slug);
    return { ...m, list };
  });
}

export default async function JourneysPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const initial: TourFilters = { region: one("region"), dest: one("dest"), len: one("len"), style: one("style"), feel: one("feel") };
  const list = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "WanderMate tours",
    numberOfItems: allTrips.length,
    itemListElement: allTrips.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: abs(tripHref(t)) })),
  };
  const lead = signature
    .map((s) => ({ ...s, t: allTrips.find((t) => t.slug === s.slug) }))
    .filter((s): s is typeof s & { t: TripWithPlace } => Boolean(s.t));
  return (
    <>
      <JsonLd data={[list, breadcrumbs([["All tours", "/journeys"]])]} />
      <PageHero
        image="/images/journal/wadi-rum-golden-hour.jpg"
        position="50% 55%"
        label="Private journeys · India and the world"
        title="Journeys"
        intro="Each one a starting point, shaped around you by a travel designer."
      />

      {/* ---------- Signature journeys ---------- */}
      <section className="bg-bone py-16 md:py-28">
        <div className="wrap">
          <SectionHead kicker="Signature journeys" lines={["Our finest, in private"]} />
          <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-3 md:grid-rows-[repeat(3,minmax(0,19rem))] md:gap-4 md:overflow-visible md:px-0">
            {lead.map((s, i) => (
              <li key={s.slug} className={`w-[80%] shrink-0 snap-start md:w-auto ${i === 0 ? "md:col-span-2 md:row-span-2" : ""}`}>
                <Link href={tripHref(s.t)} data-cursor="View" className="group relative block aspect-[4/5] overflow-hidden bg-ink md:aspect-auto md:h-full">
                  <Image
                    src={s.image ?? s.t.image ?? s.t.destination.image ?? ""}
                    alt={s.alt}
                    fill
                    sizes={i === 0 ? "(min-width:768px) 66vw, 80vw" : "(min-width:768px) 33vw, 80vw"}
                    className="object-cover transition-transform duration-[1400ms] ease-[var(--ease-expo)] group-hover:scale-[1.05]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-bone md:p-7">
                    <p className="label text-bone/80">
                      {placeLabel(s.t)}
                    </p>
                    <h3 className={`display mt-2 leading-[1.02] ${i === 0 ? "text-[2.4rem] md:text-[3.8rem]" : "text-[2.1rem] md:text-[2.2rem]"}`}>{s.t.name}</h3>
                    <p className={`mt-2 max-w-md text-[0.92rem] leading-relaxed text-bone/80 ${i === 0 ? "" : "md:hidden"}`}>{s.t.summary}</p>
                    <p className="label mt-3 text-gold">{s.t.duration}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Signature routes: one journey across several places ---------- */}
      <section id="routes" className="scroll-mt-20 border-t border-ink/10 bg-bone py-16 md:py-28">
        <div className="wrap">
          <SectionHead
            kicker="Signature routes"
            lines={["The great circuits"]}
            sub="One journey across several places, built around a theme: the Golden Triangle, the Char Dham, the Buddhist circuit, the Silk Road and more."
          />
          {(
            [
              ["india", "Across India"],
              ["beyond", "Across the world"],
            ] as const
          ).map(([region, title]) => (
            <div key={region} className="mt-12 first:mt-0 md:mt-16">
              <h3 className="label mb-6 text-gold">{title}</h3>
              <Rail label={`Signature routes ${title.toLowerCase()}`}>
                {signatureRoutes
                  .filter((r) => r.meta.region === region)
                  .map(({ trip: t, meta }) => (
                    <li key={t.slug} className="w-[72%] shrink-0 snap-start sm:w-[44%] md:w-[30%] lg:w-[23%]">
                      <PhotoCard
                        href={`/journeys/${t.slug}`}
                        image={t.image}
                        alt={t.name}
                        kicker={meta.country}
                        title={t.name}
                        line={t.summary}
                        meta={`${t.duration.replace("N", " nights")} · ${meta.theme === "Sacred" ? "Sacred circuit" : meta.theme}`}
                        sizes="(min-width:1024px) 23vw, (min-width:768px) 30vw, 72vw"
                      />
                    </li>
                  ))}
              </Rail>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- By mood ---------- */}
      <div className="bg-ivory">
        <div className="wrap">
          {rows()
            .filter((r) => r.list.length)
            .map((r) => (
              <section key={r.id} id={r.id} aria-labelledby={`${r.id}-title`} className="scroll-mt-28 border-t border-ink/10 py-14 first:border-t-0 md:py-20">
                <Rise className="mb-8 flex flex-col gap-3 md:mb-10 md:flex-row md:items-end md:justify-between">
                  <div>
                    <p className="label text-gold">{r.kicker}</p>
                    <h2 id={`${r.id}-title`} className="display mt-3 text-[2.2rem] leading-[1.04] text-ink md:text-[3.4rem]">
                      {r.title}
                    </h2>
                    <p className="mt-3 text-[0.95rem] text-smoke">{r.line}</p>
                  </div>
                  <Link href={r.href} className="label group relative inline-flex min-h-11 shrink-0 cursor-pointer items-center self-start pb-1 text-ink md:self-auto">
                    See all
                    <span aria-hidden className="absolute inset-x-0 bottom-1 h-px origin-left bg-gold transition-transform duration-500 group-hover:scale-x-50" />
                  </Link>
                </Rise>
                <Rail label={r.title}>
                  {r.list.map((t) => (
                    <li key={`${t.destination.slug}-${t.slug}`} className="w-[72%] shrink-0 snap-start sm:w-[44%] md:w-[30%] lg:w-[23%]">
                      <PhotoCard
                        href={tripHref(t)}
                        image={t.image ?? t.destination.image}
                        alt={t.name}
                        kicker={placeLabel(t)}
                        title={t.name}
                        line={t.summary}
                        meta={`${t.duration} · ${t.format === "Solo Series" ? "Small group" : t.format}`}
                        sizes="(min-width:1024px) 23vw, (min-width:768px) 30vw, 72vw"
                      />
                    </li>
                  ))}
                </Rail>
              </section>
            ))}
        </div>
      </div>

      {/* ---------- Search every journey ---------- */}
      <section id="search" className="scroll-mt-20 border-t border-ink/10 bg-bone py-16 md:py-28">
        <div className="wrap">
          <SectionHead kicker="Search" lines={["Every journey"]} sub="Filter by region, place, length or how you would like to feel." />
          <TourFinder key={JSON.stringify(initial)} initial={initial} />
          <MoreLink href="/plan">Something else in mind? Tell a travel designer</MoreLink>
        </div>
      </section>
    </>
  );
}
