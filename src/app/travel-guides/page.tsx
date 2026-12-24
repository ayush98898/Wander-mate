import { PhotoCard } from "@/components/site/lux/photo-card";
import { SectionHead } from "@/components/site/lux/section-head";
import { PageHero } from "@/components/site/page-hero";

import { abs, breadcrumbs, JsonLd, pageMeta } from "@/lib/seo";
import { liveTravelGuides } from "@/lib/travel-guides";

export const metadata = pageMeta({
  title: "India Travel Guides: Cities, Temples and Heritage",
  description:
    "Complete travel guides to India's great places, from Jaipur and Agra to Kerala and Ladakh: best time, how many days, how to reach, where to stay, top sights and food.",
  path: "/travel-guides",
});


export default function TravelGuidesPage() {
  const guides = liveTravelGuides().sort((a, b) => a.name.localeCompare(b.name));
  const cards = [
    {
      href: "/varanasi-travel-guide",
      name: "Varanasi",
      state: "Uttar Pradesh",
      line: "Kashi, the city of the Ganga: the ghats, the Aarti, the temples and the lanes, from our home city.",
      image: "/images/hero-ghats.jpg",
      alt: "The ghats of Varanasi along the Ganga with boats on the river",
      position: undefined as string | undefined,
    },
    ...guides.map((g) => ({
      href: `/travel-guides/${g.slug}`,
      name: g.name,
      state: g.state,
      line: g.seo.description,
      image: g.image,
      alt: g.imageAlt,
      position: g.imagePosition,
    })),
  ];
  const list = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "India travel guides",
    url: abs("/travel-guides"),
    itemListElement: cards.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: `${c.name} travel guide`, url: abs(c.href) })),
  };

  return (
    <>
      <JsonLd data={[list, breadcrumbs([["India travel guides", "/travel-guides"]])]} />
      <PageHero
        image="/images/journal/jaipur-hawa-mahal-facade.jpg"
        position="50% 40%"
        label={`Travel guides · ${cards.length} places in India`}
        title="Know before you go"
        intro="When to go, how long to stay, how to get there and what not to miss, answered first in a few lines and then in depth."
      />

      <section className="bg-ivory py-16 md:py-28">
        <div className="wrap">
          <SectionHead kicker="Travel guides to India" lines={["Place by place"]} sub="One complete guide to each of India's great places. A new place is added most days." />
          <ul className="grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-6 md:gap-y-16 lg:grid-cols-3">
            {cards.map((c) => (
              <li key={c.href}>
                <PhotoCard
                  href={c.href}
                  image={c.image}
                  alt={c.alt}
                  position={c.position}
                  kicker={c.state}
                  title={c.name}
                  line={c.line}
                  meta="Travel guide"
                  sizes="(min-width:1024px) 30vw, 50vw"
                  cursor="Read"
                  compact
                />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
