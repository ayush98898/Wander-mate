import { BedDouble, Car, Compass, Headset, Search } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { HeroSlides, type Slide } from "@/components/site/hero-slides";
import { DestinationTabs, type Place } from "@/components/site/home/destination-tabs";
import { WhatsAppIcon } from "@/components/site/icons";
import { site, testimonials, whatsappLink } from "@/lib/content";
import { allTrips, beyond, festivals, getDestination, india, type TripWithPlace, tripHref } from "@/lib/destinations";
import { livePosts } from "@/lib/journal";
import { pageMeta } from "@/lib/seo";
import { liveTravelGuides } from "@/lib/travel-guides";

export const metadata: Metadata = pageMeta({
  title: "WanderMate: Luxury Heritage Journeys Across India & the World",
  absolute: true,
  description:
    "Private, tailor-made heritage journeys across India and the world, designed by WanderMate's travel designers: Rajasthan, Kerala, Ladakh, Varanasi, Kyoto, Petra, Angkor and more.",
  path: "/",
});

const slides: Slide[] = [
  { src: "/images/journal/amber-fort-from-maota.jpg", alt: "Amber Fort above Maota Lake, Jaipur", place: "Jaipur, India" },
  { src: "/images/journal/kyoto-kiyomizu-autumn.jpg", alt: "Kiyomizu-dera in Kyoto in autumn", place: "Kyoto, Japan" },
  { src: "/images/journal/agra-taj-dawn.jpg", alt: "The Taj Mahal at dawn", place: "Agra, India" },
  { src: "/images/journal/petra-treasury.jpg", alt: "The Treasury at Petra", place: "Petra, Jordan" },
  { src: "/images/journal/kashi-golden-hour-ghats.jpg", alt: "The ghats of Varanasi at golden hour", place: "Varanasi, India", position: "50% 60%" },
];

/* ---------- Content (photographs chosen per place, not catalogue defaults) ---------- */

const photo: Record<string, string> = {
  rajputana: "/images/journal/jaipur-hawa-mahal-facade.jpg",
  kerala: "/images/journal/alleppey-houseboat-sunset.jpg",
  ladakh: "/images/journal/ladakh-pangong-reflection.jpg",
  kashi: "/images/journal/kashi-golden-hour-ghats.jpg",
  agra: "/images/journal/agra-taj-dawn.jpg",
  amritsar: "/images/journal/golden-temple-evening.jpg",
  kyoto: "/images/journal/kyoto-kiyomizu-autumn.jpg",
  jordan: "/images/journal/petra-treasury.jpg",
  "java-bali": "/images/journal/bali-ulun-danu-beratan.jpg",
  cambodia: "/images/journal/bayon-temple-angkor-thom.jpg",
  egypt: "/images/journal/abu-simbel-statues-sky.jpg",
  peru: "/images/journal/machu-picchu-huayna.jpg",
};
const places = (slugs: string[]): Place[] =>
  slugs
    .map((s) => getDestination(s))
    .filter((d) => d !== undefined)
    .map((d) => ({
      slug: d.slug,
      name: d.slug === "kashi" ? "Varanasi" : d.slug === "rajputana" ? "Rajasthan" : d.name,
      country: d.country,
      photo: photo[d.slug] ?? d.image ?? "/images/hero-ghats.jpg",
    }));
const indiaPlaces = places(["rajputana", "kerala", "ladakh", "kashi", "agra"]);
const worldPlaces = places(["kyoto", "jordan", "java-bali", "cambodia", "egypt"]);

const journeyPhoto: Record<string, string> = {
  "rajputana-in-private": "/images/journal/jodhpur-mehrangarh-arches.jpg",
  "temples-of-kyoto": "/images/journal/kyoto-fushimi-torii-umbrellas.jpg",
  "kashi-premium": "/images/journal/kashi-traveller-boat.jpg",
  "petra-by-night": "/images/journal/petra-by-night.jpg",
  "angkor-in-depth": "/images/journal/bayon-stone-faces.jpg",
  "taj-at-first-light": "/images/journal/agra-taj-gardens.jpg",
};
const journeys = Object.keys(journeyPhoto)
  .map((slug) => allTrips.find((t) => t.slug === slug))
  .filter((t): t is TripWithPlace => t !== undefined);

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

/* ---------- Building blocks ---------- */

function Head({ kicker, title, children, center = true }: { kicker: string; title: ReactNode; children?: ReactNode; center?: boolean }) {
  return (
    <div className={center ? "mx-auto mb-10 max-w-2xl text-center md:mb-16" : "mb-10 md:mb-14"}>
      <p className="label text-gold">{kicker}</p>
      <h2 className="display mt-4 text-[2.4rem] leading-[1.05] text-ink md:text-6xl">{title}</h2>
      {children ? <p className="mt-4 text-[0.95rem] leading-relaxed text-smoke md:text-base">{children}</p> : null}
    </div>
  );
}

function More({ href, children }: { href: string; children: ReactNode }) {
  return (
    <div className="mt-10 text-center md:mt-14">
      <Link href={href} className="label inline-flex min-h-11 items-center border-b border-gold pb-1 text-ink hover:text-gold">
        {children}
      </Link>
    </div>
  );
}

export default function Home() {
  const guides = liveTravelGuides().slice(0, 2);
  const stories = livePosts()
    .filter((p) => p.index !== false)
    .slice(0, 2);
  const reads = [
    ...guides.map((g) => ({ href: `/travel-guides/${g.slug}`, image: g.image, alt: g.imageAlt, kind: "Travel guide", title: `${g.name} travel guide`, pos: g.imagePosition })),
    ...stories.map((p) => ({ href: `/journal/${p.slug}`, image: p.image, alt: p.imageAlt, kind: "Journal", title: p.title, pos: p.imagePosition })),
  ];

  return (
    <>
      {/* ---------- 1 · Hero ---------- */}
      <section className="relative isolate overflow-hidden bg-ink text-bone">
        <HeroSlides slides={slides} />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/50 via-black/20 to-black/70" />
        <div className="wrap flex min-h-[88svh] flex-col items-center justify-end pt-28 pb-14 text-center md:min-h-svh md:justify-center md:pb-20">
          <p className="label text-bone/80">India · The world</p>
          <h1 className="display mt-5 max-w-5xl text-[2.9rem] leading-[1] text-balance md:text-[5.6rem] md:leading-[0.98]">
            Journeys of a lifetime, across India and the <em>world</em>
          </h1>

          {/* Desktop: a discreet search */}
          <form action="/journeys" method="get" className="mt-12 hidden w-full max-w-2xl items-stretch border border-bone/40 bg-black/25 backdrop-blur-sm md:flex">
            <label className="flex flex-1 items-center gap-3 px-5">
              <Search className="size-4 shrink-0 text-bone/70" aria-hidden />
              <span className="sr-only">Where would you like to go?</span>
              <select name="dest" defaultValue="" className="h-14 w-full bg-transparent text-[0.95rem] text-bone outline-none [&>*]:text-ink">
                <option value="">Where would you like to go?</option>
                <optgroup label="India">
                  {india.map((d) => (
                    <option key={d.slug} value={d.slug}>
                      {d.slug === "kashi" ? "Varanasi" : d.name}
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
            <button type="submit" className="label bg-bone px-8 text-ink transition-colors hover:bg-gold hover:text-bone">
              Explore
            </button>
          </form>
          <Link href="/plan" className="label mt-6 hidden min-h-11 items-center border-b border-bone/50 pb-1 text-bone/90 hover:text-bone md:inline-flex">
            Speak to a travel designer
          </Link>

          {/* Phone: two clear actions */}
          <div className="mt-9 grid w-full gap-3 md:hidden">
            <Link href="/journeys" className="label flex h-12 items-center justify-center bg-bone text-ink">
              Explore journeys
            </Link>
            <Link href="/plan" className="label flex h-12 items-center justify-center border border-bone/60 text-bone">
              Speak to a travel designer
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- 2 · Signature destinations ---------- */}
      <section className="py-16 md:py-28">
        <div className="wrap">
          <Head kicker="Signature destinations" title={<>Where would you like <em>to go?</em></>} />
          <DestinationTabs india={indiaPlaces} world={worldPlaces} />
          <More href="/destinations">All destinations</More>
        </div>
      </section>

      {/* ---------- 3 · Signature journeys ---------- */}
      <section className="bg-ivory py-16 md:py-28">
        <div className="wrap">
          <Head kicker="Signature journeys" title={<>Journeys we love <em>to design</em></>}>
            Every journey is private and tailored to you. These are places to begin.
          </Head>
          <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 md:scroll-px-0 gap-4 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-3 md:gap-x-8 md:gap-y-14 md:overflow-visible md:px-0">
            {journeys.map((t) => (
              <li key={t.slug} className="w-[78%] shrink-0 snap-start md:w-auto">
                <Link href={tripHref(t)} className="group block">
                  <div className="relative aspect-[4/5] overflow-hidden bg-stone">
                    <Image
                      src={journeyPhoto[t.slug]}
                      alt={t.name}
                      fill
                      sizes="(min-width:768px) 31vw, 78vw"
                      className="object-cover transition-transform duration-[1.4s] group-hover:scale-[1.04]"
                    />
                  </div>
                  <p className="label mt-5 text-gold">
                    {t.destination.slug === "kashi" ? "Varanasi" : t.destination.slug === "rajputana" ? "Rajasthan" : t.destination.name} · {t.destination.country}
                  </p>
                  <h3 className="display mt-2 text-[1.9rem] leading-tight text-ink">{t.name}</h3>
                  <p className="mt-1 text-sm text-smoke">{t.duration.replace(/N/g, " nights").replace(/ · \d+D/, "")}</p>
                </Link>
              </li>
            ))}
          </ul>
          <More href="/journeys">All journeys</More>
        </div>
      </section>

      {/* ---------- 4 · Ways to travel ---------- */}
      <section className="py-16 md:py-28">
        <div className="wrap">
          <Head kicker="Ways to travel" title={<>Travel, <em>your way</em></>} />
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-6">
            {ways.map((w) => (
              <li key={w.title}>
                <Link href={w.href} className="group block">
                  <div className="relative aspect-[3/4] overflow-hidden bg-stone md:aspect-[4/5]">
                    <Image src={w.image} alt="" fill sizes="(min-width:768px) 24vw, 48vw" className="object-cover transition-transform duration-[1.4s] group-hover:scale-[1.04]" />
                  </div>
                  <h3 className="display mt-4 text-2xl leading-tight text-ink md:text-[1.75rem]">{w.title}</h3>
                  <p className="mt-1 text-sm text-smoke">{w.line}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- 5 · Moments ---------- */}
      <section className="bg-ink py-16 text-bone md:py-28">
        <div className="wrap">
          <div className="mx-auto mb-10 max-w-2xl text-center md:mb-16">
            <p className="label text-gold">Moments</p>
            <h2 className="display mt-4 text-[2.4rem] leading-[1.05] md:text-6xl">
              The moments you will <em>remember</em>
            </h2>
          </div>
          <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 md:scroll-px-0 gap-3 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-5 md:gap-4 md:overflow-visible md:px-0">
            {moments.map((m) => (
              <li key={m.line} className="w-[70%] shrink-0 snap-start md:w-auto">
                <Link href={m.href} className="group block">
                  <div className="relative aspect-[3/4] overflow-hidden bg-ink-2 md:aspect-[2/3]">
                    <Image src={m.image} alt={m.line} fill sizes="(min-width:768px) 19vw, 70vw" className="object-cover transition-transform duration-[1.4s] group-hover:scale-[1.04]" />
                  </div>
                  <p className="display mt-4 text-[1.45rem] leading-snug">{m.line}</p>
                  <p className="label mt-2 text-bone/55">{m.place}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- 6 · The WanderMate difference + 7 · How it works ---------- */}
      <section className="py-16 md:py-28">
        <div className="wrap">
          <Head kicker="The WanderMate difference" title={<>Designed for you, <em>looked after</em> throughout</>} />
          <ul className="grid grid-cols-1 gap-8 border-t border-ink/10 pt-10 sm:grid-cols-2 md:grid-cols-4 md:gap-10 md:pt-14">
            {promises.map(({ title, line, Icon }) => (
              <li key={title} className="flex gap-4 md:block md:text-center">
                <Icon className="size-7 shrink-0 text-gold md:mx-auto" strokeWidth={1.2} aria-hidden />
                <span className="md:mt-5 md:block">
                  <span className="display block text-2xl leading-tight text-ink">{title}</span>
                  <span className="mt-2 block text-sm leading-relaxed text-smoke">{line}</span>
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-16 bg-ivory px-6 py-12 md:mt-24 md:px-16 md:py-16">
            <p className="label text-center text-gold">How it works</p>
            <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-14">
              {steps.map((s, i) => (
                <li key={s.title} className="text-center">
                  <span className="display text-5xl text-gold">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="display mt-3 text-2xl text-ink md:text-[1.75rem]">{s.title}</h3>
                  <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-smoke">{s.line}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ---------- 8 · Where to go, when ---------- */}
      <section className="border-t border-ink/10 py-16 md:py-28">
        <div className="wrap">
          <Head kicker="Where to go, when" title={<>A year of <em>celebrations</em></>}>
            Plan around the festivals that bring a place to life.
          </Head>
          <ul className="mx-auto max-w-4xl border-t border-ink/10">
            {festivals.slice(0, 8).map((f) => (
              <li key={f.name} className="border-b border-ink/10">
                <Link href={`/destinations/${f.dest}`} className="group grid grid-cols-[5.5rem_1fr] items-baseline gap-4 py-5 md:grid-cols-[9rem_1fr_auto] md:py-6">
                  <span className="label text-gold">{f.month}</span>
                  <span className="display text-2xl leading-tight text-ink group-hover:text-gold md:text-3xl">{f.name}</span>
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
          <Head kicker="Guest stories" title={<>{site.rating.score} out of 5, from <em>{site.rating.count} guests</em></>} />
          <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 md:scroll-px-0 gap-4 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-3 md:gap-12 md:overflow-visible md:px-0">
            {testimonials.slice(0, 3).map((t) => (
              <li key={t.name} className="w-[85%] shrink-0 snap-start md:w-auto">
                <figure className="h-full border-t border-gold pt-8 text-center md:text-left">
                  <blockquote className="display text-[1.45rem] leading-snug text-ink md:text-[1.6rem]">&ldquo;{t.quote}&rdquo;</blockquote>
                  <figcaption className="label mt-6 text-smoke">
                    {t.name} · {t.place}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- 10 · Travel guides and Journal ---------- */}
      <section className="py-16 md:py-28">
        <div className="wrap">
          <Head kicker="Inspiration" title={<>Read before <em>you go</em></>} />
          <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 md:scroll-px-0 gap-4 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-4 md:gap-8 md:overflow-visible md:px-0">
            {reads.map((r) => (
              <li key={r.href} className="w-[70%] shrink-0 snap-start md:w-auto">
                <Link href={r.href} className="group block">
                  <div className="relative aspect-[4/5] overflow-hidden bg-stone">
                    <Image src={r.image} alt={r.alt} fill sizes="(min-width:768px) 24vw, 70vw" style={{ objectPosition: r.pos }} className="object-cover transition-transform duration-[1.4s] group-hover:scale-[1.04]" />
                  </div>
                  <p className="label mt-4 text-gold">{r.kind}</p>
                  <h3 className="display mt-2 text-[1.6rem] leading-tight text-ink">{r.title}</h3>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap justify-center gap-x-10 gap-y-2 md:mt-14">
            <Link href="/travel-guides" className="label inline-flex min-h-11 items-center border-b border-gold pb-1 text-ink hover:text-gold">
              Travel guides
            </Link>
            <Link href="/journal" className="label inline-flex min-h-11 items-center border-b border-gold pb-1 text-ink hover:text-gold">
              The Journal
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- 11 · Speak to a travel designer ---------- */}
      <section className="relative isolate overflow-hidden bg-ink text-bone">
        <Image src="/images/journal/udaipur-lake-palace.jpg" alt="" fill sizes="100vw" className="-z-20 object-cover" />
        <div className="absolute inset-0 -z-10 bg-ink/75" />
        <div className="wrap flex flex-col items-center py-20 text-center md:py-32">
          <p className="label text-gold">Begin your journey</p>
          <h2 className="display mt-4 max-w-3xl text-[2.4rem] leading-[1.05] md:text-6xl">
            Speak to a <em>travel designer</em>
          </h2>
          <p className="mt-4 max-w-lg text-[0.95rem] text-bone/75 md:text-base">
            Tell us where you would like to go. We usually reply within two hours.
          </p>
          <div className="mt-10 grid w-full max-w-md gap-3 sm:max-w-none sm:grid-flow-col sm:justify-center">
            <Link href="/plan" className="label flex h-12 items-center justify-center bg-bone px-8 text-ink hover:bg-gold hover:text-bone">
              Plan your journey
            </Link>
            <a
              href={whatsappLink("Namaste WanderMate! I'd like to speak to a travel designer.")}
              target="_blank"
              rel="noreferrer"
              className="label flex h-12 items-center justify-center gap-2 border border-bone/50 px-8 hover:bg-bone/10"
            >
              <WhatsAppIcon className="size-4" aria-hidden /> WhatsApp
            </a>
            <a href={`tel:+${site.whatsapp}`} className="label flex h-12 items-center justify-center border border-bone/50 px-8 hover:bg-bone/10">
              {site.phoneDisplay}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
