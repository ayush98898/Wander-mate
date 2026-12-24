import { BedDouble, Car, Compass, Headset, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";

import { DestinationTabs, type Place } from "@/components/site/home/destination-tabs";
import { WhatsAppIcon } from "@/components/site/icons";
import { GoldRule, ParallaxImage, PlaceBand, Rise } from "@/components/site/lux/effects";
import { JourneyDesigner } from "@/components/site/lux/journey-designer";
import { SeasonalEdit, type Season } from "@/components/site/lux/seasonal-edit";
import { LuxHero, MaskLines, type LuxSlide } from "@/components/site/lux/lux-hero";
import { PinnedJourneys, type JourneyItem } from "@/components/site/lux/pinned-journeys";
import { ScrollRevealImage } from "@/components/site/lux/scroll-reveal-image";
import { site, testimonials, whatsappLink } from "@/lib/content";
import { allTrips, beyond, festivals, getDestination, india, type TripWithPlace, tripHref } from "@/lib/destinations";
import { livePosts, readTime } from "@/lib/journal";
import { pageMeta } from "@/lib/seo";
import { liveTravelGuides } from "@/lib/travel-guides";

export const metadata: Metadata = pageMeta({
  title: "WanderMate: Luxury Heritage Journeys Across India & the World",
  absolute: true,
  description:
    "Private, tailor-made heritage journeys across India and the world, designed by WanderMate's travel designers: Rajasthan, Kerala, Ladakh, Varanasi, Kyoto, Petra, Angkor and more.",
  path: "/",
});

const slides: LuxSlide[] = [
  { src: "/images/journal/amber-fort-from-maota.jpg", alt: "Amber Fort above Maota Lake, Jaipur", place: "Jaipur, India" },
  { src: "/images/journal/kyoto-kiyomizu-autumn.jpg", alt: "Kiyomizu-dera in Kyoto in autumn", place: "Kyoto, Japan" },
  { src: "/images/journal/agra-taj-dawn.jpg", alt: "The Taj Mahal at dawn", place: "Agra, India" },
  { src: "/images/journal/petra-treasury.jpg", alt: "The Treasury at Petra", place: "Petra, Jordan" },
  { src: "/images/journal/kashi-ghat-palaces.jpg", alt: "Palaces and temples above the ghats of Varanasi", place: "Varanasi, India" },
];

/* ---------- Content ---------- */

const photo: Record<string, string> = {
  rajputana: "/images/journal/jaipur-hawa-mahal-facade.jpg",
  kerala: "/images/journal/alleppey-houseboat-sunset.jpg",
  ladakh: "/images/journal/ladakh-pangong-reflection.jpg",
  kashi: "/images/journal/darbhanga-ghat.jpg",
  agra: "/images/journal/agra-taj-dawn.jpg",
  amritsar: "/images/journal/golden-temple-evening.jpg",
  kyoto: "/images/journal/kyoto-kiyomizu-autumn.jpg",
  jordan: "/images/journal/petra-treasury.jpg",
  "java-bali": "/images/journal/bali-ulun-danu-beratan.jpg",
  cambodia: "/images/journal/bayon-temple-angkor-thom.jpg",
  egypt: "/images/journal/abu-simbel-statues-sky.jpg",
  peru: "/images/journal/machu-picchu-huayna.jpg",
};
const nameOf = (slug: string, name: string) => (slug === "kashi" ? "Varanasi" : slug === "rajputana" ? "Rajasthan" : name);
const places = (slugs: string[]): Place[] =>
  slugs
    .map((s) => getDestination(s))
    .filter((d) => d !== undefined)
    .map((d) => ({ slug: d.slug, name: nameOf(d.slug, d.name), country: d.country, photo: photo[d.slug] ?? d.image ?? "/images/hero-ghats.jpg" }));
const indiaPlaces = places(["rajputana", "kerala", "ladakh", "kashi", "agra", "amritsar"]);
const worldPlaces = places(["kyoto", "jordan", "java-bali", "cambodia", "egypt", "peru"]);

const journeyPhoto: Record<string, string> = {
  "rajputana-in-private": "/images/journal/jodhpur-mehrangarh-arches.jpg",
  "temples-of-kyoto": "/images/journal/kyoto-fushimi-torii-umbrellas.jpg",
  "kashi-premium": "/images/journal/kashi-traveller-boat.jpg",
  "petra-by-night": "/images/journal/petra-by-night.jpg",
  "angkor-in-depth": "/images/journal/bayon-stone-faces.jpg",
  "taj-at-first-light": "/images/journal/agra-taj-gardens.jpg",
};
const nights = (d: string) => d.replace(/N/g, " nights").replace(/ · \d+D/, "");
const journeys: JourneyItem[] = Object.keys(journeyPhoto)
  .map((slug) => allTrips.find((t) => t.slug === slug))
  .filter((t): t is TripWithPlace => t !== undefined)
  .map((t) => ({
    href: tripHref(t),
    image: journeyPhoto[t.slug],
    name: t.name,
    place: `${nameOf(t.destination.slug, t.destination.name)} · ${t.destination.country}`,
    length: nights(t.duration),
  }));

const ways = [
  { title: "Private journeys", line: "Your own guide, car and pace.", href: "/journeys?style=Private", image: "/images/journal/udaipur-jag-mandir.jpg" },
  { title: "Small-group departures", line: "Fixed dates with a few like-minded travellers.", href: "/journeys?style=Solo+Series", image: "/images/journal/kashi-boatman-sunrise.jpg" },
  { title: "Festival journeys", line: "Arrive on the days that matter.", href: "/journeys?style=Festival", image: "/images/journal/kashi-aarti-priests.jpg" },
  { title: "Tailor-made", line: "Your idea, designed end to end.", href: "/plan", image: "/images/journal/kerala-kettuvallam.jpg" },
];

const moments = [
  { line: "A private boat on the Ganga at dawn", place: "Varanasi", image: "/images/journal/kashi-mist-boat.jpg", href: "/destinations/kashi" },
  { line: "A night under the stars in Wadi Rum", place: "Jordan", image: "/images/journal/wadi-rum-dome-camp.jpg", href: "/destinations/jordan" },
  { line: "Drifting the backwaters by houseboat", place: "Kerala", image: "/images/journal/alleppey-houseboat-vembanad.jpg", href: "/destinations/kerala" },
  { line: "Sunrise balloons over the fairy chimneys", place: "Cappadocia", image: "/images/journal/cappadocia-balloons-valley.jpg", href: "/destinations/istanbul" },
  { line: "First light at the Taj Mahal", place: "Agra", image: "/images/journal/agra-taj-dawn.jpg", href: "/destinations/agra" },
];

const promises = [
  { title: "A personal travel designer", line: "One person who knows your journey from first message to journey home.", Icon: Compass },
  { title: "Hand-picked stays", line: "Heritage hotels, palaces and boutique stays we would choose ourselves.", Icon: BedDouble },
  { title: "Private guides and chauffeurs", line: "Local experts and your own car, at your pace.", Icon: Car },
  { title: "With you throughout", line: "A message away on WhatsApp, every day of your journey.", Icon: Headset },
];

const steps = [
  { title: "Share your idea", line: "Where, when and what you love. A travel designer replies, usually within two hours." },
  { title: "Receive your itinerary", line: "A day-by-day journey designed around you, refined until it is right." },
  { title: "Travel", line: "Stays, guides and transfers arranged. You simply arrive." },
];

const j = (f: string) => `/images/journal/${f}.jpg`;
const seasons: Season[] = [
  {
    id: "winter",
    label: "The Winter Edit",
    months: "December – February",
    places: [
      { slug: "rajputana", name: "Rajasthan", why: "Cool, sunny days for forts, palaces and the desert.", image: j("amber-fort-sunset-aravallis") },
      { slug: "kerala", name: "Kerala", why: "Dry, warm days on the backwaters and in the hills.", image: j("kerala-backwater-village") },
      { slug: "kashi", name: "Varanasi", why: "Misty sunrises on the Ganga and the evening Aarti.", image: j("kashi-boat-mist-tall") },
      { slug: "egypt", name: "Egypt", why: "Mild days on the Nile, from Cairo to Abu Simbel.", image: j("abu-simbel-great-temple-palm") },
    ],
  },
  {
    id: "spring",
    label: "The Spring Edit",
    months: "March – May",
    places: [
      { slug: "kyoto", name: "Kyoto", why: "Cherry blossom, from late March into early April.", image: j("kyoto-yasaka-night-lanterns") },
      { slug: "bhutan", name: "Bhutan", why: "The Paro Tshechu festival and clear mountain days.", image: j("bhutan-temple-mountains") },
      { slug: "braj", name: "Braj", why: "Holi in Barsana, Nandgaon and Vrindavan.", image: "/images/holi.jpg" },
      { slug: "rishikesh", name: "Rishikesh", why: "Warm days on the Ganga before the monsoon.", image: j("rishikesh-suspension-bridge") },
    ],
  },
  {
    id: "summer",
    label: "The Summer Edit",
    months: "June – August",
    places: [
      { slug: "ladakh", name: "Ladakh", why: "The high passes open and the skies are clear.", image: j("ladakh-nubra-valley") },
      { slug: "peru", name: "Machu Picchu", why: "The dry season in the Andes.", image: j("machu-picchu-terraces") },
      { slug: "java-bali", name: "Bali", why: "Dry, bright days among the rice terraces.", image: j("bali-jatiluwih-terraces") },
      { slug: "istanbul", name: "Cappadocia", why: "Long, dry days in the rock-cut valleys.", image: j("cappadocia-rock-cut-church") },
    ],
  },
  {
    id: "autumn",
    label: "The Autumn Edit",
    months: "September – November",
    places: [
      { slug: "kashi", name: "Varanasi", why: "Dev Deepawali lights every ghat in November.", image: j("kashi-ghat-palaces") },
      { slug: "kyoto", name: "Kyoto", why: "Maple colour in the temple gardens.", image: j("kyoto-temple-gate-autumn") },
      { slug: "rajputana", name: "Pushkar", why: "The great camel fair, usually in November.", image: j("pushkar-fair-camels") },
      { slug: "jordan", name: "Petra", why: "Mild days for Petra and Wadi Rum.", image: j("petra-monastery") },
    ],
  },
];
const month = new Date().getMonth();
const currentSeason = month === 11 || month <= 1 ? "winter" : month <= 4 ? "spring" : month <= 7 ? "summer" : "autumn";

const band = ["Rajasthan", "Kyoto", "Kerala", "Petra", "Ladakh", "Angkor", "Varanasi", "Bali", "Agra", "Machu Picchu"];

/* ---------- Building blocks ---------- */

function Head({ kicker, lines, sub, light = false }: { kicker: string; lines: ReactNode[]; sub?: string; light?: boolean }) {
  return (
    <div className="mx-auto mb-10 flex max-w-3xl flex-col items-center text-center md:mb-16">
      <p className="label text-gold">{kicker}</p>
      <GoldRule className="mt-4" />
      <MaskLines lines={lines} className={`display mt-5 text-[2.5rem] leading-[1.02] md:text-[4.2rem] ${light ? "text-bone" : "text-ink"}`} />
      {sub ? <p className={`mt-5 max-w-xl text-[0.95rem] leading-relaxed md:text-base ${light ? "text-bone/70" : "text-smoke"}`}>{sub}</p> : null}
    </div>
  );
}

function More({ href, children, light = false }: { href: string; children: ReactNode; light?: boolean }) {
  return (
    <div className="mt-10 text-center md:mt-14">
      <Link
        href={href}
        className={`label group relative inline-flex min-h-11 cursor-pointer items-center pb-1 ${light ? "text-bone" : "text-ink"}`}
      >
        {children}
        <span aria-hidden className="absolute inset-x-0 bottom-1 h-px origin-left bg-gold transition-transform duration-500 group-hover:scale-x-50" />
      </Link>
    </div>
  );
}

export default function Home() {
  const guides = liveTravelGuides().slice(0, 4);
  const [feature, ...stories] = livePosts()
    .filter((p) => p.index !== false)
    .slice(0, 4);

  return (
    <>
      {/* ---------- 1 · Hero ---------- */}
      <LuxHero slides={slides} film={{ src: "/videos/journeys-film.mp4", poster: "/videos/journeys-film-poster.jpg", mobileSrc: "/videos/journeys-film-mobile.mp4", mobilePoster: "/videos/journeys-film-mobile-poster.jpg", place: "Agra · Cappadocia · Petra · Varanasi", alt: "A short film: the Taj Mahal through morning mist, balloons over Cappadocia at sunrise, the Treasury at Petra, camels crossing desert dunes, the Ganga Aarti and the ghats of Varanasi at night" }}>
        <div className="wrap flex min-h-[88svh] flex-col items-center justify-end pt-28 pb-14 text-center md:min-h-svh md:justify-center md:pb-28">
          <Rise>
            <p className="label text-bone/80">India · The world</p>
          </Rise>
          <MaskLines
            as="h1"
            onLoad
            delay={0.25}
            lines={["Journeys of a lifetime,", <Fragment key="l1">across India and the <em>world</em></Fragment>]}
            className="display mt-5 max-w-5xl text-[2.7rem] leading-[1.02] md:text-[5.8rem] md:leading-[0.98]"
          />

          {/* Desktop: a discreet search */}
          <Rise delay={0.8} className="mt-12 hidden w-full max-w-2xl md:block">
            <form action="/journeys" method="get" className="flex items-stretch border border-bone/40 bg-black/25 backdrop-blur-md">
              <label className="flex flex-1 items-center gap-3 px-5">
                <Search className="size-4 shrink-0 text-bone/70" aria-hidden />
                <span className="sr-only">Where would you like to go?</span>
                <select name="dest" defaultValue="" className="h-14 w-full cursor-pointer bg-transparent text-[0.95rem] text-bone outline-none [&>*]:text-ink">
                  <option value="">Where would you like to go?</option>
                  <optgroup label="India">
                    {india.map((d) => (
                      <option key={d.slug} value={d.slug}>
                        {nameOf(d.slug, d.name)}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="The world">
                    {beyond.map((d) => (
                      <option key={d.slug} value={d.slug}>
                        {d.name}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </label>
              <button type="submit" className="label cursor-pointer bg-bone px-8 text-ink transition-colors duration-300 hover:bg-gold hover:text-bone">
                Explore
              </button>
            </form>
            <Link href="/plan" className="label mt-6 inline-flex min-h-11 items-center border-b border-bone/50 pb-1 text-bone/90 hover:border-gold hover:text-bone">
              Speak to a travel designer
            </Link>
          </Rise>

          {/* Phone: two clear actions */}
          <Rise delay={0.7} className="mt-9 grid w-full gap-3 md:hidden">
            <Link href="/journeys" className="label flex h-12 items-center justify-center bg-bone text-ink">
              Explore journeys
            </Link>
            <Link href="/plan" className="label flex h-12 items-center justify-center border border-bone/60 text-bone">
              Speak to a travel designer
            </Link>
          </Rise>
        </div>
      </LuxHero>

      {/* ---------- 2 · Statement + a photograph that opens as you scroll ---------- */}
      <section className="pt-20 pb-4 md:pt-36 md:pb-8">
        <div className="wrap flex flex-col items-center text-center">
          <GoldRule />
          <MaskLines
            as="p"
            lines={["Private journeys, designed around you,", <Fragment key="l2">with the people who keep each place <em>alive.</em></Fragment>]}
            className="display mt-8 max-w-4xl text-[1.9rem] leading-[1.15] text-ink md:text-[3.4rem]"
          />
        </div>
      </section>

      {/* ---------- 3 · Signature destinations ---------- */}
      <section className="py-16 md:py-28">
        <div className="wrap">
          <Head kicker="Signature destinations" lines={[<Fragment key="l3">Where would you like <em>to go?</em></Fragment>]} />
          <DestinationTabs india={indiaPlaces} world={worldPlaces} />
          <More href="/destinations">All destinations</More>
        </div>
      </section>

      <PlaceBand names={band} />

      {/* ---------- 4 · Signature journeys (pinned sideways scroll on desktop) ---------- */}
      <PinnedJourneys
        items={journeys}
        intro={
          <div>
            <p className="label text-gold">Signature journeys</p>
            <GoldRule className="mt-4 origin-left" />
            <MaskLines lines={["Journeys we love", <Fragment key="l4"><em>to design</em></Fragment>]} className="display mt-5 text-[2.5rem] leading-[1.02] text-ink md:text-[4.2rem]" />
            <p className="mt-5 max-w-sm text-[0.95rem] leading-relaxed text-smoke">
              Every journey is private and tailored to you. These are places to begin.
            </p>
            <Link href="/journeys" className="label group relative mt-8 inline-flex min-h-11 items-center pb-1 text-ink">
              All journeys
              <span aria-hidden className="absolute inset-x-0 bottom-1 h-px origin-left bg-gold transition-transform duration-500 group-hover:scale-x-50" />
            </Link>
          </div>
        }
      />

      {/* ---------- Seasonal edits ---------- */}
      <section className="py-16 md:py-28">
        <div className="wrap">
          <Head kicker="Where to go now" lines={[<Fragment key="se">The season&rsquo;s <em>edit</em></Fragment>]} sub="Our travel designers' picks for each time of year." />
          <SeasonalEdit seasons={seasons} initial={currentSeason} />
        </div>
      </section>

      {/* ---------- 5 · Ways to travel ---------- */}
      <section className="py-16 md:py-28">
        <div className="wrap">
          <Head kicker="Ways to travel" lines={[<Fragment key="l5">Travel, <em>your way</em></Fragment>]} />
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-6">
            {ways.map((w, i) => (
              <li key={w.title}>
                <Rise delay={i * 0.08}>
                  <Link href={w.href} data-cursor="View" className="group block cursor-pointer">
                    <ParallaxImage src={w.image} alt="" sizes="(min-width:768px) 24vw, 48vw" className="aspect-[3/4] md:aspect-[4/5]" amount={8} />
                    <h3 className="display mt-4 text-2xl leading-tight text-ink transition-colors duration-300 group-hover:text-gold md:text-[1.75rem]">
                      {w.title}
                    </h3>
                    <p className="mt-1 text-sm text-smoke">{w.line}</p>
                  </Link>
                </Rise>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- 6 · Moments ---------- */}
      <section className="bg-ink py-16 text-bone md:py-28">
        <div className="wrap">
          <Head kicker="Moments" lines={["The moments", <Fragment key="l6">you will <em>remember</em></Fragment>]} light />
          <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-5 md:gap-4 md:overflow-visible md:px-0">
            {moments.map((m, i) => (
              <li key={m.line} className={`w-[70%] shrink-0 snap-start md:w-auto ${i % 2 ? "md:mt-16" : ""}`}>
                <Link href={m.href} data-cursor="View" className="group block cursor-pointer">
                  <ParallaxImage src={m.image} alt={m.line} sizes="(min-width:768px) 19vw, 70vw" className="aspect-[3/4] bg-ink-2 md:aspect-[2/3]" amount={12} />
                  <p className="display mt-4 text-[1.45rem] leading-snug transition-colors duration-300 group-hover:text-gold">{m.line}</p>
                  <p className="label mt-2 text-bone/55">{m.place}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- 7 · The WanderMate difference + How it works ---------- */}
      <section className="py-16 md:py-28">
        <div className="wrap">
          <Head kicker="The WanderMate difference" lines={["Designed for you,", <Fragment key="l7"><em>looked after</em> throughout</Fragment>]} />
          <ul className="grid grid-cols-1 gap-8 border-t border-ink/10 pt-10 sm:grid-cols-2 md:grid-cols-4 md:gap-10 md:pt-14">
            {promises.map(({ title, line, Icon }, i) => (
              <li key={title}>
                <Rise delay={i * 0.08} className="flex gap-4 md:block md:text-center">
                  <Icon className="size-7 shrink-0 text-gold md:mx-auto" strokeWidth={1.2} aria-hidden />
                  <span className="md:mt-5 md:block">
                    <span className="display block text-2xl leading-tight text-ink">{title}</span>
                    <span className="mt-2 block text-sm leading-relaxed text-smoke">{line}</span>
                  </span>
                </Rise>
              </li>
            ))}
          </ul>

          <div className="mt-16 bg-ivory px-6 py-12 md:mt-24 md:px-16 md:py-16">
            <p className="label text-center text-gold">How it works</p>
            <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-14">
              {steps.map((s, i) => (
                <li key={s.title} className="text-center">
                  <Rise delay={i * 0.12}>
                    <span className="display text-6xl text-gold">{String(i + 1).padStart(2, "0")}</span>
                    <h3 className="display mt-3 text-2xl text-ink md:text-[1.75rem]">{s.title}</h3>
                    <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-smoke">{s.line}</p>
                  </Rise>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ---------- A pause: Varanasi opens as you scroll ---------- */}
      <section className="pb-16 md:pb-28">
        <ScrollRevealImage src="/images/journal/kashi-golden-hour-ghats.jpg" alt="The ghats of Varanasi at golden hour, boats resting on the Ganga" caption="The ghats of Varanasi" />
      </section>

      {/* ---------- 8 · Where to go, when ---------- */}
      <section className="border-t border-ink/10 py-16 md:py-28">
        <div className="wrap">
          <Head kicker="Where to go, when" lines={[<Fragment key="l8">A year of <em>celebrations</em></Fragment>]} sub="Plan around the festivals that bring a place to life." />
          <ul className="mx-auto max-w-4xl border-t border-ink/10">
            {festivals.slice(0, 8).map((f) => (
              <li key={f.name} className="border-b border-ink/10">
                <Link
                  href={`/destinations/${f.dest}`}
                  className="group grid cursor-pointer grid-cols-[5.5rem_1fr] items-baseline gap-4 py-5 transition-[padding] duration-500 md:grid-cols-[9rem_1fr_auto] md:py-6 md:hover:pl-4"
                >
                  <span className="label text-gold">{f.month}</span>
                  <span className="display text-2xl leading-tight text-ink transition-colors duration-300 group-hover:text-gold md:text-3xl">{f.name}</span>
                  <span className="col-start-2 text-sm text-smoke md:col-start-auto">{f.place}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- 9 · Guest stories ---------- */}
      <section className="bg-ivory py-16 md:py-28">
        <div className="wrap">
          <Head kicker="Guest stories" lines={[<Fragment key="l9">{site.rating.score} out of 5, from <em>{site.rating.count} guests</em></Fragment>]} />
          <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-3 md:gap-12 md:overflow-visible md:px-0">
            {testimonials.slice(0, 3).map((t, i) => (
              <li key={t.name} className="w-[85%] shrink-0 snap-start md:w-auto">
                <Rise delay={i * 0.1} className="h-full">
                  <figure className="h-full border-t border-gold pt-8 text-center md:text-left">
                    <blockquote className="display text-[1.45rem] leading-snug text-ink md:text-[1.6rem]">&ldquo;{t.quote}&rdquo;</blockquote>
                    <figcaption className="label mt-6 text-smoke">
                      {t.name} · {t.place}
                    </figcaption>
                  </figure>
                </Rise>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- 10 · Travel guides ---------- */}
      <section className="py-16 md:py-28">
        <div className="wrap">
          <Head kicker="Travel guides" lines={[<Fragment key="l10">Know before <em>you go</em></Fragment>]} sub="When to go, how long to stay and what not to miss, place by place." />
          <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-4 md:gap-8 md:overflow-visible md:px-0">
            {guides.map((g, i) => (
              <li key={g.slug} className="w-[70%] shrink-0 snap-start md:w-auto">
                <Rise delay={i * 0.08}>
                  <Link href={`/travel-guides/${g.slug}`} data-cursor="Read" className="group block cursor-pointer">
                    <ParallaxImage src={g.image} alt={g.imageAlt} position={g.imagePosition} sizes="(min-width:768px) 24vw, 70vw" className="aspect-[4/5]" amount={8} />
                    <p className="label mt-4 text-gold">{g.state}</p>
                    <h3 className="display mt-2 text-[1.7rem] leading-tight text-ink transition-colors duration-300 group-hover:text-gold">{g.name}</h3>
                  </Link>
                </Rise>
              </li>
            ))}
          </ul>
          <More href="/travel-guides">All travel guides</More>
        </div>
      </section>

      {/* ---------- 11 · From the Journal ---------- */}
      {feature ? (
        <section className="border-t border-ink/10 py-16 md:py-28">
          <div className="wrap">
            <Head kicker="The Journal" lines={[<Fragment key="l11">Stories from <em>the road</em></Fragment>]} />
            <div className="grid gap-10 md:grid-cols-12 md:gap-14">
              <Rise className="md:col-span-7">
                <Link href={`/journal/${feature.slug}`} data-cursor="Read" className="group block cursor-pointer">
                  <ParallaxImage src={feature.image} alt={feature.imageAlt} position={feature.imagePosition} sizes="(min-width:768px) 58vw, 100vw" className="aspect-[4/3]" amount={8} />
                  <p className="label mt-5 text-gold">
                    {feature.place} · {readTime(feature)}
                  </p>
                  <h3 className="display mt-2 text-[2.2rem] leading-tight text-ink transition-colors duration-300 group-hover:text-gold md:text-5xl">{feature.title}</h3>
                </Link>
              </Rise>
              <ul className="grid content-start gap-8 md:col-span-5 md:gap-10">
                {stories.map((p, i) => (
                  <li key={p.slug}>
                    <Rise delay={0.1 + i * 0.08}>
                      <Link href={`/journal/${p.slug}`} className="group grid cursor-pointer grid-cols-[7rem_1fr] items-center gap-5 md:grid-cols-[10rem_1fr]">
                        <ParallaxImage src={p.image} alt={p.imageAlt} position={p.imagePosition} sizes="10rem" className="aspect-square" amount={6} />
                        <span>
                          <span className="label block text-gold">{p.place}</span>
                          <span className="display mt-1 block text-[1.5rem] leading-tight text-ink transition-colors duration-300 group-hover:text-gold md:text-[1.75rem]">
                            {p.title}
                          </span>
                        </span>
                      </Link>
                    </Rise>
                  </li>
                ))}
              </ul>
            </div>
            <More href="/journal">The Journal</More>
          </div>
        </section>
      ) : null}

      {/* ---------- 12 · Design your journey ---------- */}
      <section className="relative isolate overflow-hidden bg-ivory py-16 md:py-28">
        <div className="wrap">
          <Head kicker="Design your journey" lines={[<Fragment key="dj">Three questions to <em>begin</em></Fragment>]} />
          <JourneyDesigner />
          <div className="mt-14 flex flex-col items-center gap-4 border-t border-ink/10 pt-10 text-center md:mt-20">
            <p className="label text-smoke">Prefer to talk to a travel designer?</p>
            <div className="flex flex-wrap justify-center gap-3">
              <a
                href={whatsappLink("Namaste WanderMate! I'd like to speak to a travel designer.")}
                target="_blank"
                rel="noreferrer"
                className="label flex h-12 items-center justify-center gap-2 border border-ink/20 px-7 text-ink transition-colors duration-300 hover:border-gold hover:text-gold"
              >
                <WhatsAppIcon className="size-4" aria-hidden /> WhatsApp
              </a>
              <a
                href={`tel:+${site.whatsapp}`}
                className="label flex h-12 items-center justify-center border border-ink/20 px-7 text-ink transition-colors duration-300 hover:border-gold hover:text-gold"
              >
                {site.phoneDisplay}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
