import Link from "next/link";

import { ParallaxImage, Rise } from "@/components/site/lux/effects";
import { PhotoCard } from "@/components/site/lux/photo-card";
import { MoreLink, SectionHead } from "@/components/site/lux/section-head";
import { PageHero } from "@/components/site/page-hero";
import { SplitHeading } from "@/components/site/split-heading";
import { Btn } from "@/components/site/ui";
import { feelings } from "@/lib/content";
import { interleavedTrips, statusNote, tripHref, type TripWithPlace } from "@/lib/destinations";
import { livePosts, readTime } from "@/lib/journal";
import { abs, breadcrumbs, JsonLd, ORG_ID } from "@/lib/seo";
import { liveTravelGuides } from "@/lib/travel-guides";

const feelingLabel = Object.fromEntries(feelings.map((f) => [f.id, f.label]));
const placeName = (t: TripWithPlace) => (t.destination.slug === "rajputana" ? "Rajasthan" : t.destination.slug === "kashi" ? "Varanasi" : t.destination.name);
const styleName = (t: TripWithPlace) => (t.format === "Solo Series" ? "Small group" : t.format);

/**
 * A journey's own page, built only from what we hold about it: its summary,
 * highlights, places, season and the destination's experiences. No itinerary,
 * stays or price are shown unless the journey has them; a travel designer sends those.
 */
export function TripPage({ trip: t }: { trip: TripWithPlace }) {
  const d = t.destination;
  const where = d.group === "india" ? `${placeName(t)}, India` : `${placeName(t)}, ${d.country}`;
  const plan = `/plan?trip=${t.slug}`;
  const image = t.image ?? d.image ?? "/images/journal/kashi-ghat-palaces.jpg";

  // Read before you go: our travel guides and Journal stories about this destination.
  const guides = liveTravelGuides()
    .filter((g) => g.destination === d.slug)
    .map((g) => ({ href: `/travel-guides/${g.slug}`, title: `${g.name} travel guide`, kicker: "Travel guide", image: g.image, alt: g.imageAlt, position: g.imagePosition, meta: g.state }));
  const stories = livePosts()
    .filter((p) => p.destination === d.slug && p.index !== false)
    .map((p) => ({ href: `/journal/${p.slug}`, title: p.title, kicker: p.category, image: p.image, alt: p.imageAlt, position: p.imagePosition, meta: readTime(p) }));
  const reading = [...guides, ...stories].slice(0, 4);

  // You may also love: journeys elsewhere that share a feeling, alternating India and the world.
  const shared = (x: TripWithPlace) => x.feelings.some((f) => t.feelings.includes(f));
  const elsewhere = interleavedTrips.filter((x) => x.destination.slug !== d.slug && x.format !== "Solo Series" && shared(x));
  const also = [...elsewhere.filter((x) => x.destination.group !== d.group).slice(0, 2), ...elsewhere.filter((x) => x.destination.group === d.group).slice(0, 2)];

  const url = abs(`/journeys/${t.slug}`);
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "TouristTrip",
      "@id": `${url}#trip`,
      name: t.name,
      description: t.summary,
      url,
      image: abs(image),
      touristType: t.feelings.map((f) => feelingLabel[f]),
      provider: { "@id": ORG_ID },
      itinerary: { "@type": "ItemList", itemListElement: t.highlights.map((h, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "TouristAttraction", name: h } })) },
    },
    breadcrumbs([
      ["All tours", "/journeys"],
      [t.name, `/journeys/${t.slug}`],
    ]),
  ];

  return (
    <>
      <JsonLd data={schema} />
      <PageHero image={image} label={`${styleName(t)} journey · ${where}`} title={t.name} intro={t.summary}>
        <dl className="mt-10 grid w-full max-w-2xl grid-cols-3 gap-4 border-t border-bone/25 pt-6">
          {[
            ["Length", t.duration.replace(/N\b/g, " nights").replace(/D\b/g, " days")],
            ["Style", styleName(t)],
            ["Best time", d.season.split(" · ")[0]],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="label text-bone/60">{k}</dt>
              <dd className="mt-1 font-display text-xl md:text-2xl">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-8 grid w-full max-w-md gap-3 sm:grid-cols-2">
          <Btn href={plan} variant="light">
            Plan this journey
          </Btn>
          <Btn href={`/destinations/${d.slug}`} variant="line-light">
            About {placeName(t)}
          </Btn>
        </div>
        {d.status !== "Now" ? <p className="label mt-6 text-bone/65">{statusNote[d.status]}</p> : null}
      </PageHero>

      {/* ---------- The journey ---------- */}
      <section className="bg-ivory py-16 md:py-28">
        <div className="wrap grid gap-12 md:grid-cols-[1.3fr_1fr] md:gap-24">
          <div>
            <p className="label text-gold">The journey</p>
            <span aria-hidden className="mt-4 block h-px w-16 bg-gold" />
            <SplitHeading className="display mt-7 text-[2.2rem] leading-[1.08] text-ink md:text-[3.6rem]">{t.summary}</SplitHeading>
            <p className="mt-8 max-w-xl text-[0.98rem] leading-relaxed text-smoke md:text-lg">
              Every journey is private and tailored. Tell us when you would like to travel and how you like to travel, and a travel designer will send a day-by-day plan with stays and a quote.
            </p>
          </div>
          <Rise className="self-end">
            <p className="label text-gold">Highlights</p>
            <ul className="mt-4 divide-y divide-gold/25 border-y border-gold/40">
              {t.highlights.map((h) => (
                <li key={h} className="py-4 font-display text-[1.45rem] leading-snug text-ink md:text-2xl">
                  {h}
                </li>
              ))}
            </ul>
            <p className="label mt-5 text-smoke">For {t.feelings.map((f) => feelingLabel[f].toLowerCase()).join(" · ")}</p>
          </Rise>
        </div>
      </section>

      {/* ---------- Where you will be ---------- */}
      <section className="bg-bone py-16 md:py-28">
        <div className="wrap grid gap-10 md:grid-cols-12 md:items-center md:gap-16">
          <Rise className="md:col-span-6">
            <ParallaxImage src={d.image ?? image} alt={placeName(t)} sizes="(min-width:768px) 50vw, 100vw" className="aspect-[4/5]" amount={6} />
          </Rise>
          <Rise delay={0.08} className="md:col-span-5 md:col-start-8">
            <p className="label text-gold">Where you will be</p>
            <span aria-hidden className="mt-4 block h-px w-16 bg-gold" />
            <h2 className="display mt-6 text-[2.4rem] leading-[1.04] text-ink md:text-[3.6rem]">{placeName(t)}</h2>
            <p className="mt-5 text-[0.98rem] leading-relaxed text-smoke md:text-lg">{d.line}</p>
            <dl className="mt-8 divide-y divide-ink/10 border-y border-ink/10">
              <div className="grid grid-cols-[7rem_1fr] gap-4 py-4">
                <dt className="label pt-1 text-smoke">Places</dt>
                <dd className="text-ink">{d.places.join(", ")}</dd>
              </div>
              <div className="grid grid-cols-[7rem_1fr] gap-4 py-4">
                <dt className="label pt-1 text-smoke">Best time</dt>
                <dd className="text-ink">{d.season}</dd>
              </div>
            </dl>
            <MoreLink href={`/destinations/${d.slug}`}>More about {placeName(t)}</MoreLink>
          </Rise>
        </div>
      </section>

      {/* ---------- Moments to add ---------- */}
      {d.experiences.length ? (
        <section className="bg-ink py-16 text-bone md:py-28">
          <div className="wrap">
            <SectionHead kicker="Moments to add" lines={["Make it yours"]} sub="Add any of these, and a travel designer will weave them into the days." light />
            <ol className="grid border-t border-gold/40 md:grid-cols-3">
              {d.experiences.map((e, i) => (
                <li key={e.name} className="border-b border-bone/15 md:border-r md:border-b-0 md:last:border-r-0">
                  <Link href={`${plan}&moment=${encodeURIComponent(e.name)}`} className="group block py-8 md:px-8 md:first:pl-0">
                    <p className="label text-gold">
                      {String(i + 1).padStart(2, "0")} · {feelingLabel[e.feeling]}
                    </p>
                    <h3 className="display mt-5 text-[2rem] leading-[1.08] group-hover:text-gold">{e.name}</h3>
                    <p className="mt-3 text-[0.95rem] leading-relaxed text-bone/70">{e.line}</p>
                    <p className="label mt-5 inline-block border-b border-gold pb-1 text-bone">Add to this journey</p>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {/* ---------- Before you go ---------- */}
      {reading.length ? (
        <section className="bg-ivory py-16 md:py-28">
          <div className="wrap">
            <SectionHead kicker="Before you go" lines={[`Read about ${placeName(t)}`]} />
            <ul className="grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-6 lg:grid-cols-4">
              {reading.map((r) => (
                <li key={r.href}>
                  <PhotoCard href={r.href} image={r.image} alt={r.alt} position={r.position} kicker={r.kicker} title={r.title} meta={r.meta} cursor="Read" sizes="(min-width:1024px) 23vw, 50vw" compact />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* ---------- You may also love ---------- */}
      {also.length ? (
        <section className="border-t border-ink/10 bg-bone py-16 md:py-28">
          <div className="wrap">
            <SectionHead kicker="You may also love" lines={["Journeys elsewhere"]} />
            <ul className="grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-6 lg:grid-cols-4">
              {also.map((x) => (
                <li key={x.slug}>
                  <PhotoCard
                    href={tripHref(x)}
                    image={x.image ?? x.destination.image}
                    alt={x.name}
                    kicker={x.destination.group === "india" ? placeName(x) : `${placeName(x)} · ${x.destination.country}`}
                    title={x.name}
                    line={x.summary}
                    meta={`${x.duration} · ${styleName(x)}`}
                    sizes="(min-width:1024px) 23vw, 50vw"
                    compact
                  />
                </li>
              ))}
            </ul>
            <MoreLink href="/journeys">All journeys</MoreLink>
          </div>
        </section>
      ) : null}
    </>
  );
}
