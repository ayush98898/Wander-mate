import type { Metadata } from "next";

import { Rise } from "@/components/site/lux/effects";
import { PhotoCard } from "@/components/site/lux/photo-card";
import { MoreLink, SectionHead, Statement } from "@/components/site/lux/section-head";
import { PageHero } from "@/components/site/page-hero";
import { beyond, india, type Destination } from "@/lib/destinations";
import { abs, breadcrumbs, JsonLd, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Heritage Destinations in India & the World",
  description:
    "Heritage and cultural destinations: Kashi, Braj, Rishikesh, Rajputana and Hampi in India, and Nepal, Sri Lanka, Bhutan, Angkor, Kyoto, Petra and Machu Picchu beyond.",
  path: "/destinations",
});

function Grid({ list }: { list: Destination[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-6 md:gap-y-16 lg:grid-cols-4">
      {list.map((d, i) => (
        <li key={d.slug}>
          <Rise delay={(i % 4) * 0.06}>
            <PhotoCard
              href={`/destinations/${d.slug}`}
              image={d.image}
              alt={d.name}
              kicker={d.group === "india" ? d.places.slice(0, 2).join(" · ") : d.country}
              title={d.name}
              line={d.line}
              meta={d.season}
              badge={d.status === "Now" ? undefined : d.status}
              compact
            />
          </Rise>
        </li>
      ))}
    </ul>
  );
}

export default function DestinationsPage() {
  const list = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "WanderMate destinations",
    itemListElement: [...india, ...beyond].map((d, i) => ({ "@type": "ListItem", position: i + 1, name: d.name, url: abs(`/destinations/${d.slug}`) })),
  };
  return (
    <>
      <JsonLd data={[list, breadcrumbs([["Destinations", "/destinations"]])]} />
      <PageHero
        image="/images/ghats-panorama.jpg"
        label={`Destinations · ${india.length} in India · ${beyond.length} beyond`}
        title={
          <>
            India and the world.
          </>
        }
        intro="Private journeys across India and the world, each shaped by a travel designer who knows the place."
      />

      <Statement>Places we know well, opened to you by the people who keep them alive.</Statement>

      <section className="bg-ivory py-16 md:py-28">
        <div className="wrap">
          <SectionHead kicker={`India · ${india.length} destinations`} lines={["Across India"]} sub="Forts and palaces, rivers and temples, mountains and backwaters." />
          <Grid list={india} />
        </div>
      </section>

      <section className="bg-bone py-16 md:py-28">
        <div className="wrap">
          <SectionHead
            kicker={`The world · ${beyond.length} destinations`}
            lines={["Beyond India"]}
            sub="Where India's stories travelled: the Ramayana in Sri Lanka and Java, the Buddha in Nepal and Bhutan, Shiva and Vishnu at Angkor. Planned privately, on request."
          />
          <Grid list={beyond} />
          <MoreLink href="/plan">Somewhere not listed? Tell us where</MoreLink>
        </div>
      </section>
    </>
  );
}
