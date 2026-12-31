import Image from "next/image";
import Link from "next/link";

import { Rise } from "@/components/site/lux/effects";
import { PhotoCard } from "@/components/site/lux/photo-card";
import { Rail } from "@/components/site/lux/rail";
import { SectionHead } from "@/components/site/lux/section-head";
import { PageHero } from "@/components/site/page-hero";
import { SearchButton } from "@/components/site/search";
import { livePosts, readTime, type Post } from "@/lib/journal";
import { abs, breadcrumbs, JsonLd, pageMeta } from "@/lib/seo";
import { liveTravelGuides } from "@/lib/travel-guides";

export const metadata = pageMeta({
  title: "Travel Guides: India and the World",
  description:
    "Travel guides to India and the world, from Jaipur, Agra and Ladakh to Petra, Kyoto, Angkor and Machu Picchu: when to go, how long to stay, tickets, sights and food.",
  path: "/travel-guides",
});

type Card = { href: string; name: string; kicker: string; line: string; image: string; alt: string; position?: string; meta: string };

/** A line of our own for each complete guide, rather than the search description. */
const lines: Record<string, string> = {
  varanasi: "Ghats, the Aarti and the lanes of the oldest living city.",
  agra: "The Taj at sunrise, Agra Fort and Fatehpur Sikri.",
  delhi: "Seven cities, from the Qutub to the lanes of Old Delhi.",
  amritsar: "The Golden Temple by day and by night.",
  jaipur: "Amber Fort, the City Palace and the pink old city.",
  udaipur: "Lake Pichola, its palaces and sunsets on the water.",
  jodhpur: "Mehrangarh above the blue city.",
  jaisalmer: "The golden fort, carved havelis and the Thar dunes.",
  pushkar: "The holy lake, its ghats and the Brahma temple.",
  "leh-ladakh": "Monasteries, high passes and Pangong Tso.",
  rishikesh: "Yoga, the Ganga Aarti and the bridges over the river.",
  manali: "Old Manali, the Beas valley and the snows above.",
  shimla: "The Ridge, the toy train and the hills around.",
  srinagar: "Dal Lake by shikara, houseboats and Mughal gardens.",
  darjeeling: "Kanchenjunga at sunrise, tea estates and the toy train.",
  kolkata: "The Hooghly, the Victoria Memorial and the lanes of the north.",
  mumbai: "The Gateway, Elephanta and Marine Drive at sunset.",
  "ajanta-ellora": "The Kailasa temple and the painted caves of Ajanta.",
  prayagraj: "A boat to the Sangam, Akbar's fort and the Magh Mela.",
  "bodh-gaya": "The Mahabodhi Temple, the Bodhi Tree and the road to Nalanda.",
  hampi: "The ruins of Vijayanagara among the boulders.",
  mysore: "The palace lit up, Chamundi Hill and Tipu's Srirangapatna.",
  pondicherry: "The French Quarter, the Promenade and Auroville.",
  alleppey: "Houseboats on the backwaters of Kerala.",
  munnar: "Tea hills, mist and the high grasslands.",
  goa: "Old Goa's churches, Fontainhas and quiet beaches.",
  andaman: "Havelock's beaches, coral reefs and the Cellular Jail.",
  shillong: "Living root bridges, waterfalls and the Khasi hills.",
  ranthambore: "Tiger safaris below a thousand-year-old fort.",
  nainital: "Naini Lake, the Mall and views of the snow peaks.",
  "jim-corbett": "India's first national park, for tigers and elephants.",
  thanjavur: "The Big Temple of the Cholas, bronzes and Tanjore crafts.",
  mahabalipuram: "The Shore Temple, the Five Rathas and Pallava rock-cut art.",
  hyderabad: "The Charminar, Golconda Fort and the city of biryani.",
  bengaluru: "Palaces, gardens and the pubs and cafés of the Garden City.",
  chennai: "Temples of Mylapore, the Marina and the winter music season.",
  ahmedabad: "Pols, carved mosques, stepwells and a sky full of kites.",
};

/** Stronger covers for a few guides, used on this page only. */
const covers: Record<string, string> = {
  varanasi: "/images/journal/kashi-ghat-palaces.jpg",
  darjeeling: "/images/journal/darjeeling-kanchenjunga-sunrise.jpg",
  delhi: "/images/journal/humayun-tomb-facade-sky.jpg",
  alleppey: "/images/journal/alleppey-houseboat-palms.jpg",
};

/** Complete guides to India, by region. */
const indiaRegions: { id: string; name: string; line: string; slugs: string[] }[] = [
  { id: "north-india", name: "North India", line: "Mughal cities and the holy Ganga", slugs: ["varanasi", "prayagraj", "bodh-gaya", "agra", "delhi", "amritsar"] },
  { id: "rajasthan", name: "Rajasthan", line: "Forts, lakes and the desert", slugs: ["jaipur", "udaipur", "jodhpur", "jaisalmer", "pushkar", "ranthambore"] },
  { id: "himalaya", name: "The Himalaya", line: "Monasteries, hill towns and high valleys", slugs: ["leh-ladakh", "srinagar", "rishikesh", "manali", "shimla", "nainital", "jim-corbett", "darjeeling"] },
  { id: "south-coast", name: "South India and the coast", line: "Backwaters, tea hills, ruins and beaches", slugs: ["chennai", "bengaluru", "hampi", "mysore", "thanjavur", "mahabalipuram", "pondicherry", "alleppey", "munnar", "goa", "andaman"] },
];

/** Guides to the world, from the Journal, by region of the place they cover. */
const worldRegions: { id: string; name: string; line: string; match: RegExp }[] = [
  { id: "asia", name: "Asia", line: "Temples from Kyoto to Angkor and Sri Lanka", match: /thailand|chiang mai|cambodia|siem reap|bhutan|sri lanka|nepal|indonesia|kyoto|japan|uzbekistan/i },
  { id: "middle-east-africa", name: "Middle East & Africa", line: "Petra, the Nile and the medinas of Morocco", match: /jordan|morocco|egypt|giza|cappadocia|t[uü]rkiye|istanbul/i },
  { id: "europe-americas", name: "Europe & the Americas", line: "Classical Greece, Rome and the Andes", match: /rome|italy|meteora|greece|peru|cusco/i },
];

const VARANASI = /varanasi|sarnath|prayagraj|kashi/i;

function postCard(p: Post): Card {
  return { href: `/journal/${p.slug}`, name: p.title, kicker: p.place, line: p.excerpt, image: p.image, alt: p.imageAlt, position: p.imagePosition, meta: readTime(p) };
}

function Row({ id, kicker, name, line, cards }: { id: string; kicker: string; name: string; line: string; cards: Card[] }) {
  if (!cards.length) return null;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28 border-t border-ink/10 py-14 first:border-t-0 md:py-20">
      <Rise className="mb-8 flex flex-col gap-3 md:mb-10 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="label text-gold">{kicker}</p>
          <h2 id={`${id}-title`} className="display mt-3 text-[2.2rem] leading-[1.04] text-ink md:text-[3.4rem]">
            {name}
          </h2>
        </div>
        <p className="max-w-sm text-[0.95rem] leading-relaxed text-smoke md:text-right">{line}</p>
      </Rise>
      <Rail label={name}>
        {cards.map((c) => (
          <li key={c.href} className="w-[72%] shrink-0 snap-start sm:w-[44%] md:w-[30%] lg:w-[23%]">
            <PhotoCard href={c.href} image={c.image} alt={c.alt} position={c.position} kicker={c.kicker} title={c.name} line={c.line} meta={c.meta} cursor="Read" sizes="(min-width:1024px) 23vw, (min-width:768px) 30vw, 72vw" />
          </li>
        ))}
      </Rail>
    </section>
  );
}

export default function TravelGuidesPage() {
  const complete: Record<string, Card> = {
    varanasi: {
      href: "/varanasi-travel-guide",
      name: "Varanasi",
      kicker: "Uttar Pradesh",
      line: lines.varanasi,
      image: covers.varanasi,
      alt: "Palaces and temples above the ghats of Varanasi",
      meta: "Complete guide",
    },
  };
  for (const g of liveTravelGuides()) {
    complete[g.slug] = {
      href: `/travel-guides/${g.slug}`,
      name: g.name,
      kicker: g.state,
      line: lines[g.slug] ?? g.seo.description,
      image: covers[g.slug] ?? g.image,
      alt: g.imageAlt,
      position: covers[g.slug] ? undefined : g.imagePosition,
      meta: "Complete guide",
    };
  }
  // Any new guide the regions don't list yet still appears, under "More of India".
  const listed = new Set(indiaRegions.flatMap((r) => r.slugs));
  const unlisted = Object.entries(complete)
    .filter(([slug]) => !listed.has(slug))
    .map(([, c]) => c);

  const guides = livePosts().filter((p) => p.category === "Guides" && p.index !== false);
  const world = guides.filter((p) => p.region === "World");
  const india = guides.filter((p) => p.region === "India");
  const varanasi = india.filter((p) => VARANASI.test(p.place));
  const moreIndia = india.filter((p) => !VARANASI.test(p.place));
  const worldRows = worldRegions.map((r) => ({ ...r, cards: world.filter((p) => r.match.test(p.place)).map(postCard) }));
  const placed = new Set(worldRows.flatMap((r) => r.cards.map((c) => c.href)));
  const otherWorld = world.filter((p) => !placed.has(`/journal/${p.slug}`)).map(postCard);

  const featured = [
    complete.jaipur && { ...complete.jaipur, image: "/images/journal/jaipur-hawa-mahal-facade.jpg", alt: "The honeycomb front of the Hawa Mahal, Jaipur" },
    complete.varanasi,
    ...[
      ["petra-tickets-jordan-pass-guide", "Petra"],
      ["kyoto-autumn-leaves-guide", "Kyoto in autumn"],
    ].map(([s, name]) => {
      const p = guides.find((g) => g.slug === s);
      return p ? { ...postCard(p), name } : undefined;
    }),
  ].filter(Boolean) as Card[];

  const list = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "WanderMate travel guides",
    url: abs("/travel-guides"),
    itemListElement: [...Object.values(complete), ...guides.map(postCard)].map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, url: abs(c.href) })),
  };

  return (
    <>
      <JsonLd data={[list, breadcrumbs([["Travel guides", "/travel-guides"]])]} />
      <PageHero
        image="/images/journal/taj-mahal-sunrise.jpg"
        position="50% 45%"
        label="Know before you go"
        title="Travel guides"
        intro="When to go, how long to stay and what not to miss, across India and the world."
      >
        <SearchButton variant="bar" className="mx-auto mt-8 max-w-xl" />
      </PageHero>

      {/* ---------- Featured ---------- */}
      <section className="bg-bone py-16 md:py-28">
        <div className="wrap">
          <SectionHead kicker="Featured guides" lines={["Read before you go"]} />
          <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 md:mx-0 md:grid md:h-[42rem] md:grid-cols-4 md:grid-rows-2 md:gap-4 md:overflow-visible md:px-0">
            {featured.map((c, i) => (
              <li key={c.href} className={`w-[80%] shrink-0 snap-start md:w-auto ${i === 0 ? "md:col-span-2 md:row-span-2" : i === 3 ? "md:col-span-2" : ""}`}>
                <Link href={c.href} data-cursor="Read" className="group relative block aspect-[4/5] overflow-hidden bg-ink md:aspect-auto md:h-full">
                  <Image
                    src={c.image}
                    alt={c.alt}
                    fill
                    sizes={i === 0 ? "(min-width:768px) 50vw, 80vw" : "(min-width:768px) 25vw, 80vw"}
                    style={{ objectPosition: c.position }}
                    className="object-cover transition-transform duration-[1400ms] ease-[var(--ease-expo)] group-hover:scale-[1.05]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-bone md:p-7">
                    <p className="label text-bone/80">{c.kicker}</p>
                    <h3 className={`display mt-2 leading-[1.04] ${i === 0 ? "text-[2.4rem] md:text-[3.6rem]" : "text-[1.9rem] md:text-[2.1rem]"}`}>{c.name}</h3>
                    {i === 0 ? <p className="mt-2 max-w-md text-[0.92rem] text-bone/80">{c.line}</p> : null}
                    <p className="label mt-3 text-gold">{c.meta}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- A bar to jump between the two halves ---------- */}
      <nav aria-label="Guide sections" className="under-head sticky z-30 border-y border-ink/10 bg-ivory/95 backdrop-blur-sm">
        <div className="wrap no-scrollbar flex items-center gap-6 overflow-x-auto md:justify-center md:gap-8">
          {[
            ...indiaRegions.map((r) => [r.id, r.name]),
            ["varanasi-in-depth", "Varanasi in depth"],
            ...worldRows.filter((r) => r.cards.length).map((r) => [r.id, r.name]),
          ].map(([id, name], i) => (
            <span key={id} className="flex shrink-0 items-center gap-6 md:gap-8">
              {i === indiaRegions.length + 1 ? <span aria-hidden className="h-4 w-px bg-gold/60" /> : null}
              <a href={`#${id}`} className="label flex min-h-12 items-center whitespace-nowrap text-ink/70 transition-colors hover:text-gold">
                {name}
              </a>
            </span>
          ))}
        </div>
      </nav>

      {/* ---------- India ---------- */}
      <div className="bg-ivory">
        <div className="wrap">
          <SectionHead kicker="India" lines={["Complete guides", "to India"]} sub="One guide to each great place: when to go, how long to stay, how to get there, where to stay, and what to see and eat." className="mt-16 md:mt-24" />
          {indiaRegions.map((r) => (
            <Row key={r.id} id={r.id} kicker="India" name={r.name} line={r.line} cards={r.slugs.map((s) => complete[s]).filter(Boolean)} />
          ))}
          <Row id="more-of-india" kicker="India" name="More of India" line="Newly added places" cards={unlisted} />
          <Row id="varanasi-in-depth" kicker="Varanasi" name="Varanasi in depth" line="The ghats, the Aarti, food, stays and the best time to go" cards={varanasi.map(postCard)} />
          <Row id="india-sights" kicker="India" name="Great sights of India" line="Forts, temples and caves, one at a time" cards={moreIndia.map(postCard)} />
        </div>
      </div>

      {/* ---------- The world ---------- */}
      <div className="border-t border-ink/10 bg-bone">
        <div className="wrap pb-12 md:pb-20">
          <SectionHead kicker="The world" lines={["Guides to the world"]} sub="Tickets, timings and the best way to see the great places beyond India." className="mt-16 md:mt-24" />
          {worldRows.map((r) => (
            <Row key={r.id} id={r.id} kicker="The world" name={r.name} line={r.line} cards={r.cards} />
          ))}
          <Row id="more-world" kicker="The world" name="More of the world" line="Newly added places" cards={otherWorld} />
        </div>
      </div>
    </>
  );
}
