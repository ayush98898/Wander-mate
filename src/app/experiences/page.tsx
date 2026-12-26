import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Rise } from "@/components/site/lux/effects";
import { Rail } from "@/components/site/lux/rail";
import { SectionHead, Statement } from "@/components/site/lux/section-head";
import { PageHero } from "@/components/site/page-hero";
import { experiences, feelings } from "@/lib/content";
import { getDestination } from "@/lib/destinations";
import { abs, breadcrumbs, JsonLd, ORG_ID, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Signature Experiences in India & the World",
  description:
    "Private experiences across India and the world: a tea ceremony in Kyoto, the Siq at first light in Petra, an evening on Lake Pichola, a sunrise boat in Varanasi, the Tiger's Nest and Angkor at dawn.",
  path: "/experiences",
});

const feelingLabel = Object.fromEntries(feelings.map((f) => [f.id, f.label]));

/** An experience from a destination's own list, with a photograph that shows it (or its place). */
type Pick = { dest: string; name: string; image: string; alt: string };

const featured: Pick[] = [
  { dest: "kyoto", name: "Tea ceremony", image: "/images/journal/kyoto-kiyomizu-autumn.jpg", alt: "Kiyomizu-dera among autumn maples, Kyoto" },
  { dest: "jordan", name: "The Siq at first light", image: "/images/journal/petra-treasury.jpg", alt: "The Treasury at Petra at the end of the Siq" },
  { dest: "rajputana", name: "Evening on Lake Pichola", image: "/images/journal/udaipur-pichola-waterfront-dusk.jpg", alt: "Palaces on Lake Pichola at dusk, Udaipur" },
  { dest: "kashi", name: "Private sunrise boat", image: "/images/journal/kashi-boatman-sunrise.jpg", alt: "A boatman on the Ganga at sunrise, Varanasi" },
  { dest: "bhutan", name: "Tiger's Nest", image: "/images/journal/tigers-nest-cliff-valley.jpg", alt: "Paro Taktsang on its cliff, Bhutan" },
  { dest: "cambodia", name: "Angkor Wat at sunrise", image: "/images/journal/angkor-wat.jpg", alt: "The towers of Angkor Wat" },
];

const rows: { id: string; kicker: string; title: string; line: string; picks: Pick[] }[] = [
  {
    id: "rituals",
    kicker: "Devotion",
    title: "Sacred rituals",
    line: "Aartis, pujas and prayers, with a good place to stand.",
    picks: [
      { dest: "kashi", name: "Ganga Aarti, front row", image: "/images/journal/kashi-aarti-priests.jpg", alt: "Priests raising lamps at the Ganga Aarti, Varanasi" },
      { dest: "nepal", name: "Aarti on the Bagmati", image: "/images/journal/pashupatinath-bagmati.jpg", alt: "Pashupatinath on the Bagmati, Kathmandu" },
      { dest: "sri-lanka", name: "Evening puja in Kandy", image: "/images/journal/temple-of-the-tooth-moat.jpg", alt: "The Temple of the Sacred Tooth Relic, Kandy" },
      { dest: "ladakh", name: "Morning puja at Thiksey", image: "/images/journal/thiksey-monastery-hill.jpg", alt: "Thiksey Monastery on its hill, Ladakh" },
      { dest: "thailand", name: "The dawn alms round", image: "/images/journal/chiang-mai-chedi-luang-monks.jpg", alt: "Monks walking past Wat Chedi Luang, Chiang Mai" },
      { dest: "bodh-gaya", name: "Dawn under the Bodhi Tree", image: "/images/journal/mahabodhi-temple.jpg", alt: "The Mahabodhi Temple, Bodh Gaya" },
      { dest: "amritsar", name: "Seva in the langar", image: "/images/journal/golden-temple-pool.jpg", alt: "The Golden Temple, Amritsar" },
      { dest: "rishikesh", name: "Riverside aarti", image: "/images/journal/rishikesh-triveni-aarti.jpg", alt: "Evening aarti on the Ganga, Rishikesh" },
      { dest: "java-bali", name: "Tirta Empul", image: "/images/journal/bali-tirta-empul-melukat.jpg", alt: "Pilgrims at the spouts of Tirta Empul, Bali" },
    ],
  },
  {
    id: "first-light",
    kicker: "Rare access",
    title: "First light",
    line: "Great places at the hour before anyone else.",
    picks: [
      { dest: "greece", name: "The Acropolis at opening", image: "/images/journal/parthenon-blue-sky.jpg", alt: "The Parthenon, Athens" },
      { dest: "sri-lanka", name: "Sigiriya, early", image: "/images/journal/sigiriya-drone.jpg", alt: "Sigiriya rock above the forest, Sri Lanka" },
      { dest: "odisha", name: "Konark at sunrise", image: "/images/journal/konark-jagamohana.jpg", alt: "The Sun Temple at Konark" },
      { dest: "hampi", name: "Sunrise on Matanga Hill", image: "/images/journal/hampi-virupaksha-aerial.jpg", alt: "Virupaksha Temple and the ruins of Hampi" },
    ],
  },
  {
    id: "makers",
    kicker: "Curiosity",
    title: "Makers & crafts",
    line: "Time at the loom, the wheel and the bench with families who have done it for generations.",
    picks: [
      { dest: "nepal", name: "Bhaktapur's potters", image: "/images/journal/bhaktapur-potter-wheel.jpg", alt: "Hands shaping clay on a potter's wheel, Bhaktapur" },
      { dest: "kashi", name: "The Silk Walk", image: "/images/journal/loom-weaver-mono.jpg", alt: "A weaver at a handloom" },
      { dest: "kolkata", name: "Kumartuli workshops", image: "/images/journal/kumartuli-artisan.jpg", alt: "An artisan at work in Kumartuli, Kolkata" },
      { dest: "agra", name: "Pietra dura with a craftsman", image: "/images/journal/agra-itimad-ud-daulah.jpg", alt: "The inlaid marble of Itimad-ud-Daulah, Agra" },
      { dest: "morocco", name: "A zellige workshop", image: "/images/journal/bab-bou-jeloud.jpg", alt: "Zellige tiles on Bab Bou Jeloud, Fes" },
      { dest: "khajuraho", name: "Sculpture walk", image: "/images/journal/khajuraho-lakshmana.jpg", alt: "The Lakshmana Temple, Khajuraho" },
    ],
  },
  {
    id: "evenings",
    kicker: "Indulgence",
    title: "Evenings & tables",
    line: "Dinners, dances and the hour when the stone turns gold.",
    picks: [
      { dest: "jordan", name: "A Bedouin dinner", image: "/images/journal/wadi-rum-campfire-bedouin.jpg", alt: "A campfire in Wadi Rum" },
      { dest: "java-bali", name: "Ramayana Ballet", image: "/images/journal/prambanan-temples.jpg", alt: "The temples of Prambanan, Java" },
      { dest: "greece", name: "A taverna evening", image: "/images/journal/acropolis-night-aerial.jpg", alt: "The Acropolis lit at night above Athens" },
      { dest: "temple-country", name: "Bharatanatyam evening", image: "/images/journal/brihadeeswarar-vimana-thanjavur.jpg", alt: "The Brihadeeswarar Temple, Thanjavur" },
      { dest: "ajanta-ellora", name: "Kailasa in the evening", image: "/images/journal/ellora-kailasa.jpg", alt: "The Kailasa Temple, Ellora" },
    ],
  },
  {
    id: "stillness",
    kicker: "Stillness",
    title: "Quiet moments",
    line: "Meditation, water and silence.",
    picks: [
      { dest: "kyoto", name: "Zazen at dawn", image: "/images/journal/kyoto-yasaka-snow-lanterns.jpg", alt: "A Kyoto shrine under snow" },
      { dest: "rishikesh", name: "Sunrise yoga", image: "/images/journal/rishikesh-valley-sunset.jpg", alt: "The Ganga through the hills at Rishikesh" },
      { dest: "kerala", name: "Backwater canoe at dawn", image: "/images/journal/kerala-backwater-village.jpg", alt: "A village on the Kerala backwaters" },
      { dest: "bhutan", name: "Hot stone bath", image: "/images/journal/bhutan-temple-mountains.jpg", alt: "A temple in the mountains of Bhutan" },
    ],
  },
];

const label = (slug: string, name: string) => (slug === "rajputana" ? "Rajasthan" : slug === "kashi" ? "Varanasi" : name);

/** Resolve a pick against its destination, so names, lines and feelings come from the data. */
function resolve(p: Pick) {
  const d = getDestination(p.dest);
  const e = d?.experiences.find((x) => x.name === p.name);
  if (!d || !e) return null;
  return { ...p, place: label(d.slug, d.name), country: d.group === "india" ? "India" : d.country, line: e.line, feeling: feelingLabel[e.feeling], href: `/plan?destination=${d.slug}&moment=${encodeURIComponent(e.name)}` };
}
type Resolved = NonNullable<ReturnType<typeof resolve>>;
const ok = (x: Resolved | null): x is Resolved => Boolean(x);

const day = [...experiences].sort((a, b) => a.time.localeCompare(b.time));
/** Where a photograph shows the way there rather than the place itself, say so. */
const dayAlt: Record<string, string> = { "ramnagar-fort": "Boats on the Ganga, the crossing to Ramnagar" };

export default function ExperiencesPage() {
  const lead = featured.map(resolve).filter(ok);
  const all = [...lead, ...rows.flatMap((r) => r.picks.map(resolve).filter(ok))];
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "WanderMate experiences",
      url: abs("/experiences"),
      itemListElement: [
        ...all.map((e) => ({ name: e.name, description: e.line, place: `${e.place}, ${e.country}`, image: e.image })),
        ...day.map((e) => ({ name: e.title, description: e.body, place: "Varanasi, India", image: e.image })),
      ].map((e, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: { "@type": "TouristTrip", name: e.name, description: e.description, image: abs(e.image), provider: { "@id": ORG_ID }, itinerary: { "@type": "Place", name: e.place } },
      })),
    },
    breadcrumbs([["Experiences", "/experiences"]]),
  ];

  return (
    <>
      <JsonLd data={schema} />
      <PageHero
        image="/images/journal/cappadocia-balloons-valley.jpg"
        position="50% 45%"
        label="Signature experiences · India and the world"
        title="Hours you will keep"
        intro="Private moments, each led by someone who knows its story."
      />

      {/* ---------- Featured ---------- */}
      <section className="bg-bone py-16 md:py-28">
        <div className="wrap">
          <SectionHead kicker="Signature experiences" lines={["Moments worth", "the journey"]} />
          <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-3 md:grid-rows-[repeat(3,minmax(0,19rem))] md:gap-4 md:overflow-visible md:px-0">
            {lead.map((e, i) => (
              <li key={e.name} className={`w-[80%] shrink-0 snap-start md:w-auto ${i === 0 ? "md:col-span-2 md:row-span-2" : ""}`}>
                <Link href={e.href} data-cursor="Add" className="group relative block aspect-[4/5] overflow-hidden bg-ink md:aspect-auto md:h-full">
                  <Image
                    src={e.image}
                    alt={e.alt}
                    fill
                    sizes={i === 0 ? "(min-width:768px) 66vw, 80vw" : "(min-width:768px) 33vw, 80vw"}
                    className="object-cover transition-transform duration-[1400ms] ease-[var(--ease-expo)] group-hover:scale-[1.05]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-bone md:p-7">
                    <p className="label text-bone/80">
                      {e.place} · {e.country}
                    </p>
                    <h3 className={`display mt-2 leading-[1.02] ${i === 0 ? "text-[2.4rem] md:text-[3.8rem]" : "text-[2.1rem] md:text-[2.2rem]"}`}>{e.name}</h3>
                    <p className={`mt-2 max-w-md text-[0.92rem] leading-relaxed text-bone/80 ${i === 0 ? "" : "md:hidden"}`}>{e.line}</p>
                    <p className="label mt-3 text-gold">Add to a journey</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- By mood ---------- */}
      <div className="bg-ivory">
        <div className="wrap">
          {rows.map((r) => {
            const list = r.picks.map(resolve).filter(ok);
            return (
              <section key={r.id} id={r.id} aria-labelledby={`${r.id}-title`} className="scroll-mt-28 border-t border-ink/10 py-14 first:border-t-0 md:py-20">
                <Rise className="mb-8 flex flex-col gap-3 md:mb-10 md:flex-row md:items-end md:justify-between">
                  <div>
                    <p className="label text-gold">{r.kicker}</p>
                    <h2 id={`${r.id}-title`} className="display mt-3 text-[2.2rem] leading-[1.04] text-ink md:text-[3.4rem]">
                      {r.title}
                    </h2>
                  </div>
                  <p className="max-w-sm text-[0.95rem] leading-relaxed text-smoke md:text-right">{r.line}</p>
                </Rise>
                <Rail label={r.title}>
                  {list.map((e) => (
                    <li key={`${e.place}-${e.name}`} className="w-[72%] shrink-0 snap-start sm:w-[44%] md:w-[30%] lg:w-[23%]">
                      <Link href={e.href} data-cursor="Add" className="group block cursor-pointer">
                        <div className="relative aspect-[4/5] overflow-hidden bg-stone/40">
                          <Image src={e.image} alt={e.alt} fill sizes="(min-width:1024px) 23vw, (min-width:768px) 30vw, 72vw" className="object-cover transition-transform duration-[1400ms] ease-[var(--ease-expo)] group-hover:scale-[1.06]" />
                        </div>
                        <p className="label mt-5 text-gold">
                          {e.place} · {e.country}
                        </p>
                        <h3 className="display mt-2 text-[1.9rem] leading-[1.06] text-ink md:text-[2.1rem]">{e.name}</h3>
                        <p className="mt-2 text-[0.92rem] leading-relaxed text-smoke">{e.line}</p>
                        <p className="label mt-3 inline-block border-b border-gold pb-1 text-ink">Add to a journey</p>
                      </Link>
                    </li>
                  ))}
                </Rail>
              </section>
            );
          })}
        </div>
      </div>

      <Statement>Each experience is private, and each is led by someone who knows its story: the priest, the weaver, the boatman, the cook.</Statement>

      {/* ---------- A day in Varanasi ---------- */}
      <section id="varanasi" className="scroll-mt-28 border-t border-ink/10 bg-ivory py-16 md:py-28">
        <div className="wrap">
          <SectionHead kicker="A day in Varanasi" lines={["From first light", "to midnight"]} sub="Eight hours in the oldest living city on the Ganga. Add any of them to a journey, or weave several into one unhurried day." />
          <Rail label="A day in Varanasi">
            {day.map((e) => (
              <li key={e.slug} id={e.slug} className="w-[78%] shrink-0 snap-start scroll-mt-28 sm:w-[46%] md:w-[31%] lg:w-[24%]">
                <Link href={`/plan?experience=${e.slug}`} data-cursor="Add" className="group block cursor-pointer">
                  <div className="relative aspect-[4/5] overflow-hidden bg-stone/40">
                    <Image src={e.image} alt={dayAlt[e.slug] ?? e.title} fill sizes="(min-width:1024px) 24vw, (min-width:768px) 31vw, 78vw" className="object-cover transition-transform duration-[1400ms] ease-[var(--ease-expo)] group-hover:scale-[1.06]" />
                  </div>
                  <div className="mt-5 flex items-baseline justify-between border-b border-gold/40 pb-3">
                    <span className="display text-4xl text-gold tabular-nums">{e.time}</span>
                    <span className="label text-smoke">{e.duration}</span>
                  </div>
                  <p className="label mt-4 text-gold">{e.kicker}</p>
                  <h3 className="display mt-2 text-[1.8rem] leading-[1.06] text-ink">{e.title}</h3>
                  <p className="mt-2 line-clamp-3 text-[0.92rem] leading-relaxed text-smoke">{e.body}</p>
                  <p className="label mt-4 inline-block border-b border-gold pb-1 text-ink">Add to a journey</p>
                </Link>
              </li>
            ))}
          </Rail>
        </div>
      </section>
    </>
  );
}
