import type { Metadata } from "next";
import Link from "next/link";

import { ParallaxImage, Rise } from "@/components/site/lux/effects";
import { SectionHead, Statement } from "@/components/site/lux/section-head";
import { PageHero } from "@/components/site/page-hero";
import { experiences, feelings } from "@/lib/content";
import { cn } from "@/lib/utils";
import { abs, breadcrumbs, JsonLd, ORG_ID, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Varanasi Experiences: Boats, Aarti & Food Walks",
  description:
    "Pre-dawn darshan, a private sunrise boat, Madanpura\u2019s silk weavers, the Ganga Aarti from the front row and night food walks — the hours of Kashi you\u2019ll keep.",
  path: "/experiences",
});

const feelingLabel = Object.fromEntries(feelings.map((f) => [f.id, f.label]));
const sorted = [...experiences].sort((a, b) => a.time.localeCompare(b.time));

export default function ExperiencesPage() {
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Varanasi experiences by WanderMate",
      url: abs("/experiences"),
      itemListElement: sorted.map((e, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "TouristTrip",
          name: e.title,
          description: e.body,
          url: abs(`/experiences#${e.slug}`),
          image: abs(e.image),
          touristType: e.feelings.map((f) => feelingLabel[f]),
          provider: { "@id": ORG_ID },
          itinerary: { "@type": "Place", name: "Varanasi, India" },
        },
      })),
    },
    breadcrumbs([["Experiences", "/experiences"]]),
  ];
  return (
    <>
      <JsonLd data={schema} />
      <PageHero
        image="/images/aarti-priest.jpg"
        label="Experiences · from 04:30 to midnight"
        title="Hours you will keep"
        intro="Private experiences in Varanasi, from a sunrise boat to a night food walk."
      />

      <Statement>Each hour is led by someone who knows its story: the priest, the weaver, the boatman, the cook.</Statement>

      <section className="bg-ivory py-16 md:py-28">
        <div className="wrap">
          <SectionHead kicker="Varanasi, hour by hour" lines={["From first light", "to midnight"]} sub="Add any of these to a journey, or weave several into one unhurried day." />
          <div className="space-y-16 md:space-y-32">
            {sorted.map((e, i) => (
              <article key={e.slug} id={e.slug} className="grid scroll-mt-28 items-center gap-6 md:grid-cols-12 md:gap-10">
                <Rise className={cn("md:col-span-6", i % 2 ? "md:order-2 md:col-start-7" : "")}>
                  <ParallaxImage src={e.image} alt={e.title} sizes="(min-width:768px) 50vw, 100vw" className="aspect-[4/5] md:aspect-[5/6]" amount={6} />
                </Rise>
                <Rise delay={0.08} className={cn("md:col-span-5", i % 2 ? "md:col-start-1 md:row-start-1" : "md:col-start-8")}>
                  <div className="flex items-baseline justify-between border-b border-gold/40 pb-4">
                    <span className="display text-5xl text-gold tabular-nums md:text-7xl">{e.time}</span>
                    <span className="label text-smoke">{e.duration}</span>
                  </div>
                  <p className="label mt-6 text-gold">{e.kicker}</p>
                  <h2 className="display mt-3 text-[2.4rem] leading-[1.02] text-ink md:text-6xl">{e.title}</h2>
                  <p className="mt-5 text-[0.98rem] leading-relaxed text-smoke md:text-lg">{e.body}</p>
                  <p className="label mt-5 text-smoke">For {e.feelings.map((f) => feelingLabel[f].toLowerCase()).join(" · ")}</p>
                  <Link href={`/plan?experience=${e.slug}`} className="label group relative mt-7 inline-flex min-h-11 cursor-pointer items-center pb-1 text-ink">
                    Add to a journey
                    <span aria-hidden className="absolute inset-x-0 bottom-1 h-px origin-left bg-gold transition-transform duration-500 group-hover:scale-x-50" />
                  </Link>
                </Rise>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
