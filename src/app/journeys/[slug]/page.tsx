import { Check, X } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

import { JourneyCard } from "@/components/site/journey-card";
import { SectionHead } from "@/components/site/lux/section-head";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { Reviews } from "@/components/site/reviews";
import { SplitHeading } from "@/components/site/split-heading";
import { Btn } from "@/components/site/ui";
import { hotels, whatsappLink } from "@/lib/content";
import { TourPage } from "@/components/tour/tour-page";
import { allTrips, getDestination, type TripWithPlace } from "@/lib/destinations";
import { getJourney, journeys } from "@/lib/journeys";
import { tours } from "@/lib/tours";
import { getRoute, signatureRoutes } from "@/lib/tours/routes";
import { exclusions, inclusions, itinerary, solo } from "@/lib/solo";
import { abs, breadcrumbs, JsonLd, ORG_ID, pageMeta, parsePrice } from "@/lib/seo";

// Every page is built at deploy time (each new guide is a new deploy), so no route
// needs a server function: the Vercel Hobby plan allows only 12 per deployment.
export const dynamicParams = false;

export function generateStaticParams() {
  // kashi-premium has its own page at journeys/kashi-premium.
  const slugs = new Set([...journeys.filter((j) => !j.external && !j.page && j.slug !== "kashi-premium").map((j) => j.slug), ...Object.keys(tours)]);
  return [...slugs].map((slug) => ({ slug }));
}

/** A Varanasi journey listed only in journeys.ts, read as a trip of Kashi. */
function fromJourney(slug: string): TripWithPlace | undefined {
  const j = getJourney(slug);
  const kashi = getDestination("kashi");
  if (!j || !kashi) return undefined;
  return {
    slug: j.slug,
    name: j.name,
    format: /circuit/i.test(j.kind) ? "Circuit" : "Private",
    duration: j.duration,
    summary: j.summary,
    highlights: j.highlights,
    feelings: j.feelings,
    image: j.image,
    destination: kashi,
  };
}

/** A trip with a sample itinerary, and the other trips from the same place. */
function tourFor(slug: string) {
  const tour = tours[slug];
  if (!tour) return null;
  const route = getRoute(slug);
  if (route) {
    const related = signatureRoutes.filter((r) => r.meta.region === route.meta.region && r.meta.slug !== slug).map((r) => r.trip);
    return { tour, trip: route.trip, related, parent: { name: "Signature routes", href: "/journeys#routes", more: "More signature routes" } };
  }
  const trip = allTrips.find((t) => t.slug === slug) ?? fromJourney(slug);
  if (!trip) return null;
  return { tour, trip, related: allTrips.filter((t) => t.destination.slug === trip.destination.slug && t.slug !== slug) };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const t = tourFor(slug);
  if (t) {
    const n = t.tour.nights;
    return pageMeta({
      title: `${t.trip.name}: ${n + 1}-day ${t.trip.destination.name} itinerary`,
      description: `${t.trip.summary} A sample ${n}-night itinerary, tailored to you, with private guides and hand-picked stays.`,
      path: `/journeys/${slug}`,
      image: t.trip.image,
    });
  }
  const j = getJourney(slug);
  if (!j) return {};
  return pageMeta({ title: `${j.name} · ${j.duration}`, description: j.summary, path: `/journeys/${j.slug}` });
}

export default async function JourneyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = tourFor(slug);
  if (t) return <TourPage trip={t.trip} tour={t.tour} related={t.related} parent={"parent" in t ? t.parent : undefined} />;
  const j = getJourney(slug);
  if (!j || j.external) notFound();

  const isSolo = j.slug === "banaras-unfiltered";
  const planHref = `/plan?journey=${j.slug}`;
  const others = journeys.filter((x) => x.slug !== j.slug).slice(0, 3);

  const url = abs(`/journeys/${j.slug}`);
  const price = parsePrice(j.price);
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "TouristTrip",
      "@id": `${url}#trip`,
      name: j.name,
      description: j.summary,
      url,
      image: abs(j.image),
      provider: { "@id": ORG_ID },
      ...(j.days && {
        itinerary: {
          "@type": "ItemList",
          itemListElement: j.days.map((d, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: { "@type": "TouristAttraction", name: d.title, description: d.points.join(" · ") },
          })),
        },
      }),
      ...(price && {
        offers: { "@type": "Offer", ...price, url, availability: "https://schema.org/InStock", description: j.priceNote },
      }),
    },
    breadcrumbs([
      ["All tours", "/journeys"],
      [j.name, `/journeys/${j.slug}`],
    ]),
  ];

  return (
    <>
      <JsonLd data={schema} />
      <PageHero image={j.image} label={`${j.kind} · ${j.route}`} title={j.name} intro={j.summary}>
        <div className="mt-10 flex w-full max-w-3xl flex-wrap items-end justify-center gap-x-12 gap-y-6 border-t border-bone/25 pt-6">
          <dl className="flex flex-wrap justify-center gap-x-12 gap-y-4">
            <div>
              <dt className="label text-bone/55">Duration</dt>
              <dd className="mt-1 font-display text-2xl">{j.duration}</dd>
            </div>
            {j.price ? (
              <div>
                <dt className="label text-bone/55">From</dt>
                <dd className="mt-1 font-display text-2xl">
                  {j.price} <span className="label text-bone/55">{j.priceNote}</span>
                </dd>
              </div>
            ) : (
              <div>
                <dt className="label text-bone/55">Price</dt>
                <dd className="mt-1 font-display text-2xl">Tailored on request</dd>
              </div>
            )}
          </dl>
          <div className="flex flex-wrap gap-3">
            <Btn
              href={isSolo ? whatsappLink("Solo — I'd like to join Banaras Unfiltered.") : planHref}
              variant="light"
            >
              {isSolo ? "Reserve a place" : "Plan this journey"}
            </Btn>
          </div>
        </div>
      </PageHero>

      {/* Intro + highlights */}
      <section className="bg-ivory py-16 md:py-28">
        <div className="wrap grid gap-12 md:grid-cols-[1.3fr_1fr] md:gap-24">
          <div>
            <p className="label text-gold">The journey</p>
            <span aria-hidden className="mt-4 block h-px w-16 bg-gold" />
            {isSolo ? (
              <SplitHeading className="display mt-7 text-[2.2rem] leading-[1.08] text-ink md:text-[3.6rem]">
                “{solo.quote}”
              </SplitHeading>
            ) : (
              <SplitHeading className="display mt-7 text-[2.2rem] leading-[1.08] text-ink md:text-[3.6rem]">{j.summary}</SplitHeading>
            )}
            {isSolo ? (
              <div className="mt-8 max-w-2xl space-y-5 text-[0.98rem] leading-relaxed text-smoke md:text-lg">
                {solo.intro.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            ) : null}
          </div>
          <Reveal className="self-end">
            <p className="label text-gold">Highlights</p>
            <ul className="mt-4 divide-y divide-gold/25 border-y border-gold/40">
              {j.highlights.map((h) => (
                <li key={h} className="py-4 font-display text-[1.45rem] leading-snug text-ink md:text-2xl">
                  {h}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Itinerary */}
      {j.days ? (
        <section className="bg-ink py-16 text-bone md:py-28">
          <div className="wrap">
            <SectionHead
              kicker={isSolo ? "Day by day" : "A sample itinerary"}
              lines={isSolo ? ["Three days.", "Thousands of years."] : ["How it might unfold"]}
              sub={isSolo ? undefined : "Every journey is tailored; this is one way it could go."}
              light
            />
            <div className="space-y-16 md:space-y-28">
              {(isSolo
                ? itinerary.map((d) => ({ title: d.title, image: d.image, stops: d.stops }))
                : j.days.map((d) => ({ title: d.title, image: d.image, stops: d.points.map((p) => ({ title: p, points: [] as string[], time: undefined as string | undefined })) }))
              ).map((d, i) => (
                <article key={d.title} className="grid gap-10 md:grid-cols-12">
                  <Reveal className="md:col-span-5">
                    <div className="relative aspect-[4/5] overflow-hidden md:sticky md:top-24">
                      <Image src={d.image} alt="" fill sizes="(min-width:768px) 40vw, 100vw" className="object-cover" />
                      <span className="display absolute bottom-4 left-5 text-8xl text-bone/90">{i + 1}</span>
                    </div>
                  </Reveal>
                  <div className="md:col-span-6 md:col-start-7">
                    <p className="label text-gold">Day {String(i + 1).padStart(2, "0")}</p>
                    <h3 className="display mt-3 text-[2.2rem] leading-[1.05] md:text-5xl">{d.title}</h3>
                    <ol className="mt-8 border-t border-gold/40">
                      {d.stops.map((s) => (
                        <li key={s.title} className="border-b border-bone/15 py-5">
                          <div className="flex items-baseline justify-between gap-4">
                            <h4 className="font-display text-2xl">{s.title}</h4>
                            {s.time ? <span className="label text-gold">{s.time}</span> : null}
                          </div>
                          {s.points.length ? (
                            <ul className="mt-3 space-y-1.5 text-[0.95rem] leading-relaxed text-bone/65">
                              {s.points.map((p) => (
                                <li key={p}>{p}</li>
                              ))}
                            </ul>
                          ) : null}
                        </li>
                      ))}
                    </ol>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Solo-only: stays, inclusions, departures */}
      {isSolo ? (
        <>
          <section className="bg-bone py-16 md:py-28">
            <div className="wrap">
              <SectionHead kicker="Where you will stay" lines={["Dev Residency", "or similar"]} />
              <div className="grid gap-10 md:grid-cols-3">
                {hotels.map((h, i) => (
                  <Reveal key={h.name} delay={i * 0.08}>
                    <div className="relative aspect-[4/3] overflow-hidden bg-stone">
                      <Image src={h.image} alt={h.name} fill sizes="(min-width:768px) 30vw, 100vw" className="object-cover" />
                    </div>
                    <h3 className="display mt-5 text-3xl">{h.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-smoke">{h.body}</p>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          <section className="bg-ivory py-16 md:py-28">
            <div className="wrap grid gap-16 lg:grid-cols-[1.5fr_1fr]">
              <div>
                <SectionHead kicker="Included" lines={["Everything included.", "Nothing hidden."]} align="left" />
                <ul className="grid gap-x-10 sm:grid-cols-2">
                  {inclusions.map((inc) => (
                    <li key={inc.title} className="flex gap-4 border-t border-ink/12 py-5">
                      <Check className="mt-1 size-4 shrink-0 text-gold" />
                      <span>
                        <span className="block font-medium">{inc.title}</span>
                        <span className="text-sm text-smoke">{inc.body}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-10 lg:pt-28">
                <div>
                  <p className="label text-smoke">Not included</p>
                  <ul className="mt-4 divide-y divide-ink/12 border-y border-ink/12 text-smoke">
                    {exclusions.map((e) => (
                      <li key={e} className="flex items-center gap-3 py-3">
                        <X className="size-4 shrink-0" /> {e}
                      </li>
                    ))}
                  </ul>
                </div>
                <div id="reserve" className="bg-ink p-8 text-bone">
                  <p className="label text-bone/55">Upcoming departure</p>
                  {solo.departures.map((d) => (
                    <div key={d.dates} className="mt-4 flex items-end justify-between gap-4 border-b border-bone/15 pb-5">
                      <p className="display text-4xl">{d.dates}</p>
                      <p className="label text-gold">{d.spots} spots left</p>
                    </div>
                  ))}
                  <p className="mt-5 text-sm leading-relaxed text-bone/70">
                    WhatsApp the word <strong className="text-bone">“Solo”</strong> and we confirm your dates within
                    2 hours. No forms, no payment upfront — just a conversation.
                  </p>
                  <Btn href={whatsappLink(`Solo — I'd like to join Banaras Unfiltered (${solo.departures[0].dates}).`)} variant="light" className="mt-6 w-full">
                    WhatsApp “Solo” · {solo.price}
                  </Btn>
                </div>
              </div>
            </div>
          </section>

          <section className="bg-bone py-16 md:py-28">
            <div className="wrap">
              <SectionHead kicker="Travellers say" lines={["In their words"]} />
            </div>
            <Reviews />
          </section>
        </>
      ) : (
        <section className="bg-bone py-16 md:py-24">
          <div className="wrap flex flex-col items-center text-center">
            <SectionHead kicker="Make it yours" lines={["Shaped around you"]} sub="Change the pace, the stays or the places. A travel designer will tailor every detail." className="mb-8 md:mb-10" />
            <Btn href={planHref}>Plan this journey</Btn>
          </div>
        </section>
      )}

      {/* More journeys */}
      <section className="bg-ivory py-16 md:py-28">
        <div className="wrap">
          <SectionHead kicker="More journeys" lines={["You may also love"]} />
          <div className="grid gap-10 md:grid-cols-3">
            {others.map((o) => (
              <JourneyCard key={o.slug} journey={o} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
