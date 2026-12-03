import Image from "next/image";
import Link from "next/link";

import { abs, breadcrumbs, JsonLd, pageMeta } from "@/lib/seo";
import { liveTravelGuides } from "@/lib/travel-guides";

export const metadata = pageMeta({
  title: "India Travel Guides: Cities, Temples and Heritage",
  description:
    "Complete travel guides to India's great places, from Varanasi and Jaipur onwards: best time, how many days, how to reach, where to stay, top sights and food.",
  path: "/travel-guides",
});

// A new guide goes live most days; refresh hourly.
export const revalidate = 3600;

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
      <section className="pt-36 pb-12 md:pt-44">
        <div className="wrap">
          <p className="label text-ochre">WanderMate · India travel guides</p>
          <h1 className="display mt-6 max-w-5xl text-[clamp(3rem,8vw,7rem)] leading-[0.95]">
            Travel guides to <em>India</em>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-2">
            One complete guide to each of India&apos;s great places: when to go, how long to stay, how to get there, where to stay,
            what to see and eat, answered first in a few lines and then in depth. A new place is added most days.
          </p>
        </div>
      </section>
      <section className="pb-24 md:pb-36">
        <div className="wrap">
          <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((c) => (
              <li key={c.href}>
                <Link href={c.href} className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden bg-ink">
                    <Image
                      src={c.image}
                      alt={c.alt}
                      fill
                      sizes="(min-width:1024px) 30vw, (min-width:640px) 45vw, 100vw"
                      style={{ objectPosition: c.position }}
                      className="object-cover transition-transform duration-[1.4s] group-hover:scale-[1.04]"
                    />
                  </div>
                  <p className="label mt-5 text-smoke">{c.state}</p>
                  <h2 className="display mt-2 text-3xl group-hover:text-ochre">{c.name} travel guide</h2>
                  <p className="mt-2 text-ink-2">{c.line}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
