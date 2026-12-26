import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DestinationPlate } from "@/components/site/destination-plate";
import { HeritageStore } from "@/components/site/heritage-store";
import { PhotoCard } from "@/components/site/lux/photo-card";
import { MoreLink, SectionHead } from "@/components/site/lux/section-head";
import { Reveal } from "@/components/site/reveal";
import { SplitHeading } from "@/components/site/split-heading";
import { TripCard } from "@/components/site/trip-card";
import { Btn } from "@/components/site/ui";
import { feelings } from "@/lib/content";
import { allTrips, destinations, getDestination, tripHref } from "@/lib/destinations";
import { livePosts, readTime } from "@/lib/journal";
import { getShelf } from "@/lib/store";
import { abs, breadcrumbs, JsonLd, ORG_ID, pageMeta } from "@/lib/seo";
import { tourSlugs } from "@/lib/tours/slugs";

// Every page is built at deploy time (each new guide is a new deploy), so no route
// needs a server function: the Vercel Hobby plan allows only 12 per deployment.
export const dynamicParams = false;


export function generateStaticParams() {
  return destinations.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const d = getDestination(slug);
  if (!d) return {};
  return pageMeta({
    // Name the city people search for when it differs from ours, e.g. "Kashi (Varanasi)".
    title: `${d.name}${d.hub && !d.name.includes(d.hub) ? ` (${d.hub})` : ""} Heritage Tours, ${d.country}`,
    description: `${d.line} ${d.trips.length} heritage journeys and ${d.experiences.length} experiences, planned with local people by WanderMate.`,
    path: `/destinations/${d.slug}`,
  });
}

const feelingLabel = Object.fromEntries(feelings.map((f) => [f.id, f.label]));

const statusNote: Record<string, string> = {
  Now: "Running now, with our own team on the ground.",
  "Opening 2027": "Opening in 2027. Register interest and we'll reach you first.",
  "Coming later": "On our roadmap. Register interest to help us choose the first dates.",
  "On request": "Planned privately on request, with trusted local partners.",
};

export default async function DestinationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = getDestination(slug);
  if (!d) notFound();
  const shelf = getShelf(d.slug);

  const trips = allTrips.filter((t) => t.destination.slug === d.slug);
  const idx = destinations.findIndex((x) => x.slug === d.slug);
  const next = destinations.at((idx + 1) % destinations.length)!;
  const live = d.status === "Now";
  // Journal guides and stories about this place, newest first.
  const guides = livePosts().filter((p) => p.destination === d.slug && p.index !== false);

  const url = abs(`/destinations/${d.slug}`);
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "TouristDestination",
      "@id": `${url}#place`,
      name: d.name,
      description: d.line,
      url,
      ...(d.image && { image: abs(d.image) }),
      containedInPlace: { "@type": "Country", name: d.country },
      includesAttraction: d.experiences.map((e) => ({ "@type": "TouristAttraction", name: e.name, description: e.line })),
      subjectOf: [
        ...trips.map((t) => ({ "@type": "TouristTrip", name: t.name, description: t.summary, url: abs(tripHref(t)), provider: { "@id": ORG_ID } })),
        ...guides.map((p) => ({ "@type": "Article", headline: p.title, url: abs(`/journal/${p.slug}`), ...(p.published && { datePublished: p.published }) })),
      ],
    },
    breadcrumbs([
      ["Destinations", "/destinations"],
      [d.name, `/destinations/${d.slug}`],
    ]),
  ];

  return (
    <>
      <JsonLd data={schema} />
      {/* Hero */}
      <section className="grain relative isolate overflow-hidden bg-ink text-bone">
        <DestinationPlate d={d} priority sizes="100vw" showName={false} className="absolute inset-0 -z-10 opacity-90" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/55 via-black/25 to-black/80" />
        <div className="wrap flex min-h-[78svh] flex-col items-center justify-center pt-32 pb-14 text-center md:min-h-[90svh]">
          <p className="label text-bone/80">
            {d.country}
            {d.status === "Now" ? "" : ` · ${d.status}`}
          </p>
          <span aria-hidden className="mt-5 block h-px w-16 bg-gold" />
          <SplitHeading as="h1" onLoad className="display mt-6 max-w-5xl text-[3.2rem] leading-[1] sm:text-7xl md:text-[6.4rem]">
            {d.name}
          </SplitHeading>
          <p className="mt-6 max-w-xl text-[0.98rem] leading-relaxed text-bone/80 md:text-lg">{d.line}</p>
          <dl className="mt-10 grid w-full max-w-3xl grid-cols-2 gap-6 border-t border-bone/25 pt-6 md:grid-cols-3">
            <div>
              <dt className="label text-bone/55">Best time</dt>
              <dd className="mt-1 font-display text-xl md:text-2xl">{d.season}</dd>
            </div>
            <div>
              <dt className="label text-bone/55">Journeys</dt>
              <dd className="mt-1 font-display text-xl md:text-2xl">{trips.length}</dd>
            </div>
            <div className="col-span-2 md:col-span-1">
              <dt className="label text-bone/55">Places</dt>
              <dd className="mt-1 font-display text-xl md:text-2xl">{d.places.slice(0, 3).join(", ")}</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Journeys */}
      <section className="bg-ivory py-16 md:py-28">
        <div className="wrap">
          <SectionHead kicker={`Journeys in ${d.name}`} lines={["Ways to travel", `in ${d.name}`]} sub={statusNote[d.status]} />
          <div className="space-y-16 md:space-y-24">
            {trips.map((t, i) => (
              <article key={t.slug} id={t.slug} className="grid scroll-mt-28 gap-6 border-t border-gold/30 pt-10 md:grid-cols-12 md:gap-8">
                <Reveal className="md:col-span-5">
                  <TripCard trip={t} sizes="(min-width:768px) 40vw, 100vw" />
                </Reveal>
                <Reveal delay={0.08} className="md:col-span-6 md:col-start-7 md:self-end">
                  <p className="label text-smoke">
                    {String(i + 1).padStart(2, "0")} · {t.format} · {t.duration}
                  </p>
                  <p className="display mt-4 text-[1.7rem] leading-[1.15] text-ink md:text-[2.2rem]">{t.summary}</p>
                  <ul className="mt-6 divide-y divide-ink/12 border-y border-ink/12">
                    {t.highlights.map((h) => (
                      <li key={h} className="py-3 text-[0.95rem] text-smoke">
                        {h}
                      </li>
                    ))}
                  </ul>
                  <p className="label mt-5 text-smoke">For {t.feelings.map((f) => feelingLabel[f].toLowerCase()).join(" · ")}</p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    {t.href || tourSlugs.has(t.slug) ? (
                      <Btn href={t.href ?? `/journeys/${t.slug}`}>See the journey</Btn>
                    ) : (
                      <Btn href={`/plan?trip=${t.slug}`}>{live ? "Plan this journey" : "Register interest"}</Btn>
                    )}
                  </div>
                </Reveal>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Experiences */}
      <section className="bg-ink py-16 text-bone md:py-28">
        <div className="wrap">
          <SectionHead kicker={`Experiences in ${d.name}`} lines={["Add to any journey"]} light />
          <ol className="grid border-t border-gold/40 md:grid-cols-3">
            {d.experiences.map((e, i) => (
              <li key={e.name} className="border-b border-bone/15 py-8 md:border-r md:border-b-0 md:px-8 md:first:pl-0 md:last:border-r-0">
                <p className="label text-gold">
                  {String(i + 1).padStart(2, "0")} · {feelingLabel[e.feeling]}
                </p>
                <h3 className="display mt-5 text-[2rem] leading-[1.08]">{e.name}</h3>
                <p className="mt-3 text-bone/70">{e.line}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Guides and stories about this place, from the Journal */}
      {guides.length ? (
        <section className="bg-bone py-16 md:py-28">
          <div className="wrap">
            <SectionHead kicker="From the Journal" lines={[`Before you go to ${d.name}`]} />
            <ul className="grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-6 lg:grid-cols-3">
              {guides.slice(0, 6).map((p) => (
                <li key={p.slug}>
                  <PhotoCard
                    href={`/journal/${p.slug}`}
                    image={p.image}
                    alt={p.imageAlt}
                    position={p.imagePosition}
                    kicker={p.category}
                    title={p.title}
                    meta={readTime(p)}
                    sizes="(min-width:1024px) 30vw, 50vw"
                    cursor="Read"
                    compact
                  />
                </li>
              ))}
            </ul>
            <MoreLink href={d.slug === "kashi" ? "/varanasi-travel-guide" : "/journal"}>{d.slug === "kashi" ? "The Varanasi travel guide" : "All stories"}</MoreLink>
          </div>
        </section>
      ) : null}

      {/* The Heritage Store, where we have a shelf for this place */}
      {shelf ? <HeritageStore shelf={shelf} tone="light" /> : null}

      {/* Next destination */}
      <section className="border-t border-ink/10 bg-ivory py-16 md:py-24">
        <div className="wrap flex flex-col items-center text-center">
          <p className="label text-gold">Next destination</p>
          <Link href={`/destinations/${next.slug}`} data-cursor="View" className="group mt-5 block">
            <span className="display text-[3rem] leading-none text-ink md:text-[5.5rem]">
              <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 group-hover:bg-[length:100%_1px]">{next.name}</span>
            </span>
          </Link>
          <MoreLink href={`/plan?destination=${d.slug}`}>Plan a journey to {d.name}</MoreLink>
        </div>
      </section>
    </>
  );
}
