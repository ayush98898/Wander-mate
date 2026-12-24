import type { Metadata } from "next";

import { FeelingFinder } from "@/components/site/feeling-finder";
import { FestivalStrip, Tiers } from "@/components/site/home-sections";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { TourFinder, type TourFilters } from "@/components/site/tour-finder";
import { SplitHeading } from "@/components/site/split-heading";
import { Btn, Eyebrow } from "@/components/site/ui";
import { allTrips, destinations, tripHref } from "@/lib/destinations";
import { abs, breadcrumbs, JsonLd, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "All Heritage Tours — India & Worldwide",
  description:
    "Every WanderMate tour in one place: private and small-group heritage journeys from Kashi, Braj and Rajputana to Angkor, Kyoto and Petra. Filter by length and style.",
  path: "/journeys",
});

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
  return (
    <>
      <JsonLd data={[list, breadcrumbs([["All tours", "/journeys"]])]} />
      <PageHero
        image="/images/temple-tree.jpg"
        position="50% 40%"
        label={`All tours · ${allTrips.length} across ${destinations.length} destinations`}
        title={
          <>
            Ways <em>in.</em>
          </>
        }
        intro="Every journey is private and tailored — these are starting points. Choose one, or tell us how you want to feel and we'll begin there."
      />

      <section id="tours" className="scroll-mt-20 py-20 md:py-28">
        <div className="wrap">
          <TourFinder initial={initial} />
        </div>
      </section>

      {/* ---------- Travel by feeling (moved from the homepage) ---------- */}
      <section id="feeling" className="scroll-mt-20 border-t border-ink/12 py-24 md:py-32">
        <div className="wrap">
          <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <Eyebrow className="text-smoke">Travel by feeling</Eyebrow>
              <SplitHeading className="display mt-6 text-5xl md:text-7xl">
                How do you want to <em>feel?</em>
              </SplitHeading>
            </div>
            <p className="max-w-sm text-smoke">
              Start with the feeling, not the map. We&apos;ll find the places, people and hours of the day that bring it
              to life, in India or beyond.
            </p>
          </div>
          <FeelingFinder />
        </div>
      </section>

      {/* ---------- Festivals (moved from the homepage) ---------- */}
      <section id="festivals" className="scroll-mt-20 bg-river py-24 text-bone md:py-32">
        <div className="wrap">
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <Eyebrow className="text-bone/55">Festivals</Eyebrow>
              <SplitHeading className="display mt-6 text-5xl md:text-7xl">
                Arrive on the days <em>that matter.</em>
              </SplitHeading>
            </div>
            <p className="max-w-sm text-bone/65">
              Festival journeys go on sale 90 days ahead with a fixed number of places. Dates follow the lunar calendar
              and are confirmed each year.
            </p>
          </div>
          <FestivalStrip />
        </div>
      </section>

      {/* ---------- Tiers (moved from the homepage) ---------- */}
      <section id="tiers" className="scroll-mt-20 py-24 md:py-32">
        <div className="wrap">
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <Eyebrow className="text-smoke">How we travel</Eyebrow>
              <SplitHeading className="display mt-6 text-5xl md:text-7xl">
                Four ways to <em>stay and move.</em>
              </SplitHeading>
            </div>
            <p className="max-w-sm text-smoke">
              Tiers are defined by what is included, so you can compare them at a glance. Every journey can be priced in
              any tier.
            </p>
          </div>
          <Tiers />

          <Reveal className="mt-28 flex flex-col items-start justify-between gap-8 bg-ink p-8 text-bone md:flex-row md:items-end md:p-14">
            <div>
              <Eyebrow className="text-bone/55">Something else in mind?</Eyebrow>
              <p className="display mt-5 max-w-2xl text-4xl md:text-6xl">
                Tell us how you want to <em>feel.</em>
              </p>
            </div>
            <Btn href="/plan" variant="light">
              Plan a journey
            </Btn>
          </Reveal>
        </div>
      </section>
    </>
  );
}
