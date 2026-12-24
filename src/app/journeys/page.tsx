import type { Metadata } from "next";

import { MoreLink, SectionHead } from "@/components/site/lux/section-head";
import { PageHero } from "@/components/site/page-hero";
import { TourFinder, type TourFilters } from "@/components/site/tour-finder";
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
        title="Journeys"
        intro="Private journeys across India and the world, each one shaped around you."
      />

      <section id="tours" className="scroll-mt-20 bg-ivory py-16 md:py-28">
        <div className="wrap">
          <SectionHead
            kicker="Find your journey"
            lines={["Where would you", "like to begin?"]}
            sub="Every journey is private and tailored. These are starting points: filter by place, length or how you want to feel."
          />
          <TourFinder initial={initial} />
          <MoreLink href="/plan">Something else in mind? Tell a travel designer</MoreLink>
        </div>
      </section>
    </>
  );
}
