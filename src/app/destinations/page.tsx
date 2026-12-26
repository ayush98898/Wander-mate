import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Rise } from "@/components/site/lux/effects";
import { PhotoCard } from "@/components/site/lux/photo-card";
import { MoreLink, SectionHead } from "@/components/site/lux/section-head";
import { PageHero } from "@/components/site/page-hero";
import { beyond, getDestination, india, type Destination } from "@/lib/destinations";
import { abs, breadcrumbs, JsonLd, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Heritage Destinations in India & the World",
  description:
    "Heritage and cultural destinations: Rajasthan, Kerala, Ladakh, Varanasi and Hampi in India, and Kyoto, Petra, Angkor, Bali, Egypt and Machu Picchu beyond.",
  path: "/destinations",
});

/** The places we lead with, each with its grandest photograph. */
const featured: { slug: string; name?: string; image: string; alt: string; line: string }[] = [
  { slug: "rajputana", name: "Rajasthan", image: "/images/journal/amber-fort-sunset-aravallis.jpg", alt: "Amber Fort on its ridge above Jaipur at sunset", line: "Forts, palaces and desert light" },
  { slug: "kyoto", image: "/images/journal/kyoto-kiyomizu-autumn.jpg", alt: "The pagoda of Kiyomizu-dera among autumn maples, Kyoto", line: "Temples, gardens and old crafts" },
  { slug: "jordan", image: "/images/journal/petra-treasury.jpg", alt: "The Treasury at Petra, carved into rose-red rock", line: "A city carved into the rock" },
  { slug: "kashi", name: "Varanasi", image: "/images/journal/kashi-golden-hour-ghats.jpg", alt: "Boats along the ghats of Varanasi at golden hour", line: "The oldest living city on the Ganga" },
];

/** Regions, in the order a traveller would browse them. Every destination appears once. */
const regions: { id: string; group: "India" | "The world"; name: string; line: string; slugs: string[] }[] = [
  { id: "north-india", group: "India", name: "North India", line: "Mughal cities, holy rivers and temple towns", slugs: ["agra", "delhi", "kashi", "braj", "amritsar", "khajuraho"] },
  { id: "rajasthan-west", group: "India", name: "Rajasthan & the West", line: "Desert forts, stepwells, caves and the Konkan coast", slugs: ["rajputana", "gujarat", "ajanta-ellora", "goa"] },
  { id: "south-india", group: "India", name: "South India", line: "Backwaters, temple cities and the ruins of Vijayanagara", slugs: ["kerala", "temple-country", "hampi"] },
  { id: "east-india", group: "India", name: "East India", line: "Bengal, Odisha and the land of the Buddha", slugs: ["kolkata", "odisha", "bodh-gaya"] },
  { id: "himalaya", group: "India", name: "The Himalaya", line: "High monasteries and the young Ganga", slugs: ["ladakh", "rishikesh"] },
  { id: "asia", group: "The world", name: "Asia", line: "From the Himalaya to the temples of Java and Japan", slugs: ["kyoto", "cambodia", "java-bali", "thailand", "sri-lanka", "nepal", "bhutan", "uzbekistan"] },
  { id: "middle-east-africa", group: "The world", name: "Middle East & Africa", line: "Rose-red Petra, the Nile and the medinas of Morocco", slugs: ["jordan", "egypt", "morocco", "istanbul"] },
  { id: "europe-americas", group: "The world", name: "Europe & the Americas", line: "Classical Greece, Rome and the Andes", slugs: ["greece", "italy", "peru"] },
];

const pick = (slugs: string[]) => slugs.map((s) => getDestination(s)).filter((d): d is Destination => Boolean(d));

function Region({ r }: { r: (typeof regions)[number] }) {
  const list = pick(r.slugs);
  return (
    <section id={r.id} className="scroll-mt-32 border-t border-ink/10 py-14 first:border-t-0 md:py-20">
      <Rise className="mb-8 flex flex-col gap-3 md:mb-12 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="label text-gold">
            {r.group} · {list.length} {list.length === 1 ? "destination" : "destinations"}
          </p>
          <h2 className="display mt-3 text-[2.3rem] leading-[1.02] text-ink md:text-[3.6rem]">{r.name}</h2>
        </div>
        <p className="max-w-sm text-[0.95rem] leading-relaxed text-smoke md:text-right">{r.line}</p>
      </Rise>
      {/* Phones: a swipe row. Larger screens: three across, so rows stay even. */}
      <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-3 md:gap-x-6 md:gap-y-14 md:overflow-visible md:px-0">
        {list.map((d, i) => (
          <li key={d.slug} className="w-[72%] shrink-0 snap-start md:w-auto">
            <Rise delay={(i % 3) * 0.06}>
              <PhotoCard
                href={`/destinations/${d.slug}`}
                image={d.image}
                alt={d.name}
                kicker={d.group === "india" ? d.places.slice(0, 2).join(" · ") : d.country}
                title={d.name}
                line={d.line}
                meta={d.season}
                sizes="(min-width:768px) 30vw, 72vw"
              />
            </Rise>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function DestinationsPage() {
  const list = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "WanderMate destinations",
    itemListElement: [...india, ...beyond].map((d, i) => ({ "@type": "ListItem", position: i + 1, name: d.name, url: abs(`/destinations/${d.slug}`) })),
  };
  const lead = featured.map((f) => ({ ...f, d: getDestination(f.slug)! }));
  return (
    <>
      <JsonLd data={[list, breadcrumbs([["Destinations", "/destinations"]])]} />
      <PageHero
        image="/images/journal/jaipur-jal-mahal-sunset.jpg"
        position="50% 60%"
        label={`Destinations · ${india.length} in India · ${beyond.length} beyond`}
        title="India and the world"
        intro="Private journeys to the places we know well, each shaped by a travel designer."
      />

      {/* ---------- Signature destinations ---------- */}
      <section className="bg-bone py-16 md:py-28">
        <div className="wrap">
          <SectionHead kicker="Signature destinations" lines={["Where to begin"]} />
          <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 md:mx-0 md:grid md:h-[46rem] md:grid-cols-4 md:grid-rows-2 md:gap-4 md:overflow-visible md:px-0">
            {lead.map((f, i) => (
              <li key={f.slug} className={`w-[80%] shrink-0 snap-start md:w-auto ${i === 0 ? "md:col-span-2 md:row-span-2" : i === 3 ? "md:col-span-2" : ""}`}>
                <Link href={`/destinations/${f.slug}`} data-cursor="View" className="group relative block aspect-[4/5] overflow-hidden bg-ink md:aspect-auto md:h-full">
                  <Image
                    src={f.image}
                    alt={f.alt}
                    fill
                    sizes={i === 0 ? "(min-width:768px) 50vw, 80vw" : "(min-width:768px) 25vw, 80vw"}
                    className="object-cover transition-transform duration-[1400ms] ease-[var(--ease-expo)] group-hover:scale-[1.05]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-bone md:p-7">
                    <p className="label text-bone/80">{f.d.group === "india" ? "India" : f.d.country}</p>
                    <h3 className={`display mt-2 leading-[1.02] ${i === 0 ? "text-[2.4rem] md:text-[3.6rem]" : "text-[2.2rem] md:text-[2.4rem]"}`}>{f.name ?? f.d.name}</h3>
                    <p className="mt-2 text-[0.92rem] text-bone/80">{f.line}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- By region, with a bar that stays in view ---------- */}
      <nav aria-label="Regions" className="under-head sticky z-30 border-y border-ink/10 bg-ivory/95 backdrop-blur-sm">
        <div className="wrap no-scrollbar flex items-center gap-6 overflow-x-auto md:justify-center md:gap-8">
          {regions.map((r, i) => (
            <span key={r.id} className="flex shrink-0 items-center gap-6 md:gap-8">
              {i === 5 ? <span aria-hidden className="h-4 w-px bg-gold/60" /> : null}
              <a href={`#${r.id}`} className="label flex min-h-12 items-center whitespace-nowrap text-ink/70 transition-colors hover:text-gold">
                {r.name}
              </a>
            </span>
          ))}
        </div>
      </nav>

      <div className="bg-ivory">
        <div className="wrap">
          {regions.map((r) => (
            <Region key={r.id} r={r} />
          ))}
          <div className="pb-16 md:pb-24">
            <MoreLink href="/plan">Somewhere not listed? Tell us where</MoreLink>
          </div>
        </div>
      </div>
    </>
  );
}
