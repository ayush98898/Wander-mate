import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Clock,
  Globe,
  Headset,
  HeartHandshake,
  MapPin,
  MessageCircle,
  PartyPopper,
  PenLine,
  Route,
  Search,
  Star,
  User,
  Users,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { HeroSlides, type Slide } from "@/components/site/hero-slides";
import { WhatsAppIcon } from "@/components/site/icons";
import { site, testimonials, whatsappLink } from "@/lib/content";
import { allTrips, beyond, destinations, festivals, getDestination, india, type TripWithPlace, tripHref } from "@/lib/destinations";
import { pageMeta } from "@/lib/seo";
import { liveTravelGuides } from "@/lib/travel-guides";

export const metadata: Metadata = pageMeta({
  title: "WanderMate: Heritage Tours Across India & the World",
  absolute: true,
  description:
    "Private and small-group heritage tours across India and the world, planned by local experts from Varanasi: Kashi, Rajasthan, Kerala, Ladakh, Kyoto, Petra, Angkor and more.",
  path: "/",
});

const countries = new Set(destinations.map((d) => d.country)).size;

const slides: Slide[] = [
  { src: "/images/journal/kashi-golden-hour-ghats.jpg", alt: "The ghats of Varanasi at golden hour", place: "Varanasi, India", position: "50% 60%" },
  { src: "/images/journal/agra-taj-dawn.jpg", alt: "The Taj Mahal at dawn", place: "Agra, India" },
  { src: "/images/journal/kyoto-kiyomizu-autumn.jpg", alt: "Kiyomizu-dera in Kyoto in autumn", place: "Kyoto, Japan" },
  { src: "/images/journal/amber-fort-from-maota.jpg", alt: "Amber Fort above Maota Lake, Jaipur", place: "Jaipur, India" },
  { src: "/images/journal/petra-treasury.jpg", alt: "The Treasury at Petra", place: "Petra, Jordan" },
];

/** Stronger photographs for the destination cards than the catalogue defaults. */
const placeImage: Record<string, string> = {
  kashi: "/images/journal/kashi-golden-hour-ghats.jpg",
  rajputana: "/images/journal/amber-fort-from-maota.jpg",
  agra: "/images/journal/agra-taj-dawn.jpg",
  kerala: "/images/journal/alleppey-houseboat-sunset.jpg",
  ladakh: "/images/journal/ladakh-pangong-reflection.jpg",
  amritsar: "/images/journal/golden-temple-evening.jpg",
  rishikesh: "/images/journal/rishikesh-triveni-aarti.jpg",
  hampi: "/images/journal/hampi-virupaksha-aerial.jpg",
  kyoto: "/images/journal/kyoto-kiyomizu-autumn.jpg",
  jordan: "/images/journal/petra-treasury.jpg",
  "java-bali": "/images/journal/bali-ulun-danu-beratan.jpg",
  cambodia: "/images/journal/bayon-temple-angkor-thom.jpg",
  istanbul: "/images/journal/cappadocia-balloons-valley.jpg",
  egypt: "/images/journal/abu-simbel-statues-sky.jpg",
  peru: "/images/journal/machu-picchu-huayna.jpg",
  bhutan: "/images/journal/tigers-nest-cliff-valley.jpg",
};
const pick = (slugs: string[]) =>
  slugs
    .map((s) => getDestination(s))
    .filter((d) => d !== undefined)
    .map((d) => ({ ...d, name: d.slug === "kashi" ? "Varanasi" : d.name, photo: placeImage[d.slug] ?? d.image ?? "/images/hero-ghats.jpg" }));
const indiaPlaces = pick(["kashi", "rajputana", "agra", "kerala", "ladakh", "amritsar", "rishikesh", "hampi"]);
const worldPlaces = pick(["kyoto", "jordan", "java-bali", "cambodia", "istanbul", "egypt", "peru", "bhutan"]);

const tourImage: Record<string, string> = {
  "banaras-unfiltered": "/images/journal/kashi-boatman-sunrise.jpg",
  "kashi-premium": "/images/journal/kashi-traveller-boat.jpg",
  "rajputana-in-private": "/images/journal/udaipur-lake-palace.jpg",
  "taj-at-first-light": "/images/journal/agra-taj-dawn.jpg",
  "angkor-in-depth": "/images/journal/bayon-stone-faces.jpg",
  "temples-of-kyoto": "/images/journal/kyoto-fushimi-torii-umbrellas.jpg",
  "petra-by-night": "/images/journal/petra-by-night.jpg",
  "silk-road-cities": "/images/journal/registan-night.jpg",
};
const tours = Object.keys(tourImage)
  .map((slug) => allTrips.find((t) => t.slug === slug))
  .filter((t): t is TripWithPlace => t !== undefined);

const styles = [
  { title: "Small-group trips", line: "Fixed departures with like-minded travellers.", href: "/journeys?style=Solo+Series", Icon: Users },
  { title: "Private tours", line: "Your own guide, car and pace.", href: "/journeys?style=Private", Icon: User },
  { title: "Multi-city circuits", line: "Several places joined into one trip.", href: "/journeys?style=Circuit", Icon: Route },
  { title: "Festival journeys", line: "Arrive on the days that matter.", href: "/journeys?style=Festival", Icon: PartyPopper },
  { title: "Tailor-made", line: "Tell us your idea; we plan it end to end.", href: "/plan", Icon: PenLine },
];

const reasons = [
  { title: "Local experts", line: "Guides and companions who live where you travel.", Icon: BadgeCheck },
  { title: "Planned around you", line: "Private itineraries built on your dates and interests.", Icon: HeartHandshake },
  { title: "Fast replies", line: "Talk to a real person on WhatsApp, usually within two hours.", Icon: MessageCircle },
  { title: "Support throughout", line: "From pickup to farewell, we are a message away.", Icon: Headset },
];

const steps = [
  { title: "Tell us your plans", line: "Dates, places and what you love, on WhatsApp or our form." },
  { title: "Get your itinerary", line: "A day-by-day plan and a clear quote to review." },
  { title: "Travel with us", line: "Guides, stays and transfers arranged before you land." },
];

/* ---------- Small building blocks ---------- */

function SectionHead({ title, sub, href, cta }: { title: string; sub?: string; href?: string; cta?: string }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-6 md:mb-10">
      <div>
        <h2 className="font-sans text-2xl font-medium tracking-tight text-ink md:text-4xl">{title}</h2>
        {sub ? <p className="mt-1.5 text-sm text-smoke md:mt-2 md:text-base">{sub}</p> : null}
      </div>
      {href ? (
        <Link href={href} className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-ochre hover:underline">
          {cta ?? "View all"} <ArrowRight className="size-4" aria-hidden />
        </Link>
      ) : null}
    </div>
  );
}

/** Phone: a swipeable row. Desktop: a grid. */
function Rail({ children, cols = 4 }: { children: ReactNode; cols?: 3 | 4 }) {
  return (
    <ul
      className={`no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:gap-6 md:overflow-visible md:px-0 md:pb-0 ${cols === 4 ? "md:grid-cols-4" : "md:grid-cols-3"}`}
    >
      {children}
    </ul>
  );
}

function PlaceCard({ name, country, photo, slug, count }: { name: string; country: string; photo: string; slug: string; count: number }) {
  return (
    <li className="w-[68%] shrink-0 snap-start sm:w-[42%] md:w-auto">
      <Link href={`/destinations/${slug}`} className="group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-stone">
        <Image
          src={photo}
          alt={name}
          fill
          sizes="(min-width:768px) 24vw, 68vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
        />
        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent p-4 pt-16 text-bone">
          <span className="block text-lg leading-tight font-medium md:text-xl">{name}</span>
          <span className="mt-1 flex items-center gap-1.5 text-xs text-bone/80 md:text-sm">
            <MapPin className="size-3.5" aria-hidden /> {country} · {count} {count === 1 ? "tour" : "tours"}
          </span>
        </span>
      </Link>
    </li>
  );
}

function TourCard({ t }: { t: TripWithPlace }) {
  return (
    <li className="w-[78%] shrink-0 snap-start sm:w-[46%] md:w-auto">
      <Link
        href={tripHref(t)}
        className="group flex h-full flex-col overflow-hidden rounded-2xl border border-ink/8 bg-bone shadow-[0_1px_2px_rgba(7,34,104,0.04)] transition-shadow hover:shadow-[0_10px_30px_rgba(7,34,104,0.10)]"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-stone">
          <Image
            src={tourImage[t.slug] ?? t.image ?? "/images/hero-ghats.jpg"}
            alt={t.name}
            fill
            sizes="(min-width:768px) 24vw, 78vw"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />
          <span className="absolute top-3 left-3 rounded-full bg-bone/95 px-3 py-1 text-xs font-medium text-ink">{t.format}</span>
        </div>
        <div className="flex flex-1 flex-col p-4 md:p-5">
          <p className="flex items-center gap-1.5 text-xs text-smoke md:text-sm">
            <MapPin className="size-3.5" aria-hidden /> {t.destination.name}, {t.destination.country}
          </p>
          <h3 className="mt-1.5 text-lg leading-snug font-medium text-ink">{t.name}</h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-smoke">
            <Clock className="size-3.5" aria-hidden /> {t.duration}
          </p>
          <div className="mt-auto flex items-center justify-between gap-3 border-t border-ink/8 pt-4">
            <p className="text-sm">
              {t.price ? (
                <>
                  <span className="text-smoke">From </span>
                  <span className="font-medium text-ink">{t.price}</span>
                </>
              ) : (
                <span className="text-smoke">Price on request</span>
              )}
            </p>
            <span className="text-sm font-medium text-ochre group-hover:underline">View</span>
          </div>
        </div>
      </Link>
    </li>
  );
}

function DestinationOptions() {
  return (
    <>
      <optgroup label="India">
        {india.map((d) => (
          <option key={d.slug} value={d.slug}>
            {d.name}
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
    </>
  );
}

const lengthOptions = [
  ["short", "Up to 2 nights"],
  ["mid", "3 – 4 nights"],
  ["long", "5 – 6 nights"],
  ["week", "A week or more"],
];
const styleOptions = [
  ["Private", "Private"],
  ["Solo Series", "Small group"],
  ["Circuit", "Multi-city"],
  ["Festival", "Festival"],
];

export default function Home() {
  const guides = liveTravelGuides().slice(0, 4);
  const field =
    "h-12 w-full rounded-xl border border-ink/12 bg-bone px-3 text-[0.95rem] text-ink outline-none focus:border-ochre md:h-12 md:rounded-none md:border-0 md:bg-transparent md:px-4";

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="relative isolate overflow-hidden bg-ink text-bone">
        <HeroSlides slides={slides} />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/45 via-black/25 to-black/65" />
        <div className="wrap flex min-h-[64svh] flex-col justify-end pt-28 pb-12 md:min-h-[82vh] md:justify-center md:pb-24">
          <p className="text-sm font-medium text-bone/85 md:text-base">
            {destinations.length} destinations · {countries} countries
          </p>
          <h1 className="mt-3 max-w-3xl font-sans text-[2.4rem] leading-[1.05] font-medium tracking-tight md:text-7xl">
            Explore India and the world with local experts
          </h1>
          <p className="mt-4 max-w-xl text-base text-bone/85 md:text-lg">Private and small-group heritage tours, planned from Varanasi.</p>

          {/* Desktop search: one bar */}
          <form
            action="/journeys"
            method="get"
            className="mt-10 hidden max-w-4xl items-stretch overflow-hidden rounded-2xl bg-bone text-ink shadow-xl md:flex"
          >
            <label className="flex flex-1 flex-col border-r border-ink/10 pt-3">
              <span className="px-4 text-xs font-medium text-smoke">Where to?</span>
              <select name="dest" defaultValue="" className={field}>
                <option value="">Anywhere</option>
                <DestinationOptions />
              </select>
            </label>
            <label className="flex w-52 flex-col border-r border-ink/10 pt-3">
              <span className="px-4 text-xs font-medium text-smoke">How long?</span>
              <select name="len" defaultValue="" className={field}>
                <option value="">Any length</option>
                {lengthOptions.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex w-52 flex-col pt-3">
              <span className="px-4 text-xs font-medium text-smoke">Trip style</span>
              <select name="style" defaultValue="" className={field}>
                <option value="">Any style</option>
                {styleOptions.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="submit"
              className="m-2 inline-flex items-center gap-2 rounded-xl bg-ochre px-7 font-medium text-bone transition-colors hover:bg-ink"
            >
              <Search className="size-5" aria-hidden /> Search
            </button>
          </form>
        </div>
      </section>

      {/* Phone search: a card that overlaps the photo */}
      <section className="wrap relative z-10 -mt-6 md:hidden">
        <form action="/journeys" method="get" className="rounded-2xl bg-bone p-4 shadow-[0_10px_30px_rgba(7,34,104,0.14)]">
          <p className="mb-3 text-base font-medium text-ink">Find your trip</p>
          <div className="grid gap-3">
            <select name="dest" defaultValue="" className={field} aria-label="Destination">
              <option value="">Where to? Anywhere</option>
              <DestinationOptions />
            </select>
            <div className="grid grid-cols-2 gap-3">
              <select name="len" defaultValue="" className={field} aria-label="Trip length">
                <option value="">Any length</option>
                {lengthOptions.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
              <select name="style" defaultValue="" className={field} aria-label="Trip style">
                <option value="">Any style</option>
                {styleOptions.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-ochre font-medium text-bone">
              <Search className="size-5" aria-hidden /> Search tours
            </button>
          </div>
        </form>
      </section>

      {/* ---------- Trust bar ---------- */}
      <section className="wrap py-8 md:py-10">
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-6">
          {[
            { Icon: Star, big: `${site.rating.score}/5`, small: `${site.rating.count} reviews` },
            { Icon: MapPin, big: `${destinations.length}`, small: "destinations" },
            { Icon: Globe, big: `${countries}`, small: "countries" },
            { Icon: MessageCircle, big: "24/7", small: "WhatsApp support" },
          ].map(({ Icon, big, small }) => (
            <li key={small} className="flex items-center gap-3 rounded-2xl bg-paper p-4 md:p-5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-bone text-ochre md:size-12">
                <Icon className="size-5" aria-hidden />
              </span>
              <span>
                <span className="block text-lg leading-none font-medium text-ink md:text-2xl">{big}</span>
                <span className="mt-1 block text-xs text-smoke md:text-sm">{small}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- Popular in India ---------- */}
      <section className="wrap py-8 md:py-14">
        <SectionHead title="Popular in India" sub="From the ghats of Varanasi to the lakes of Ladakh" href="/destinations" />
        <Rail>
          {indiaPlaces.map((d) => (
            <PlaceCard key={d.slug} name={d.name} country={d.country} photo={d.photo} slug={d.slug} count={d.trips.length} />
          ))}
        </Rail>
      </section>

      {/* ---------- Featured tours ---------- */}
      <section className="bg-paper py-12 md:py-20">
        <div className="wrap">
          <SectionHead title="Featured tours" sub="Hand-picked journeys across India and abroad" href="/journeys" cta="All tours" />
          <Rail>
            {tours.map((t) => (
              <TourCard key={t.slug} t={t} />
            ))}
          </Rail>
        </div>
      </section>

      {/* ---------- International ---------- */}
      <section className="wrap py-12 md:py-20">
        <SectionHead
          title="Explore the world"
          sub="Private journeys across Asia, the Middle East, Africa, Europe and the Americas"
          href="/destinations"
        />
        <Rail>
          {worldPlaces.map((d) => (
            <PlaceCard key={d.slug} name={d.name} country={d.country} photo={d.photo} slug={d.slug} count={d.trips.length} />
          ))}
        </Rail>
      </section>

      {/* ---------- Travel your way ---------- */}
      <section className="bg-paper py-12 md:py-20">
        <div className="wrap">
          <SectionHead title="Travel your way" sub="Choose how you want to travel" />
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-5 md:gap-6">
            {styles.map(({ title, line, href, Icon }, i) => (
              <li key={title} className={i === styles.length - 1 ? "col-span-2 md:col-span-1" : undefined}>
                <Link
                  href={href}
                  className="group flex h-full flex-col rounded-2xl bg-bone p-4 transition-shadow hover:shadow-[0_10px_30px_rgba(7,34,104,0.10)] md:p-6"
                >
                  <span className="flex size-10 items-center justify-center rounded-full bg-paper text-ochre md:size-12">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="mt-4 block font-medium text-ink md:text-lg">{title}</span>
                  <span className="mt-1 block text-sm text-smoke">{line}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Why WanderMate + How it works ---------- */}
      <section className="wrap py-12 md:py-20">
        <SectionHead title="Why travel with WanderMate" />
        <ul className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4 md:gap-8">
          {reasons.map(({ title, line, Icon }) => (
            <li key={title}>
              <Icon className="size-7 text-ochre" strokeWidth={1.5} aria-hidden />
              <h3 className="mt-3 font-medium text-ink md:text-lg">{title}</h3>
              <p className="mt-1 text-sm text-smoke">{line}</p>
            </li>
          ))}
        </ul>

        <div className="mt-12 rounded-3xl bg-ink p-6 text-bone md:mt-16 md:p-12">
          <h2 className="font-sans text-2xl font-medium tracking-tight md:text-3xl">How it works</h2>
          <ol className="mt-6 grid gap-6 md:mt-8 md:grid-cols-3 md:gap-10">
            {steps.map((s, i) => (
              <li key={s.title} className="flex gap-4 md:block">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-bone/12 text-sm font-medium md:size-11">
                  {i + 1}
                </span>
                <span className="md:mt-4 md:block">
                  <span className="block font-medium md:text-lg">{s.title}</span>
                  <span className="mt-1 block text-sm text-bone/70">{s.line}</span>
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row md:mt-10">
            <Link href="/plan" className="inline-flex h-12 items-center justify-center rounded-full bg-bone px-6 font-medium text-ink hover:bg-ochre-lit">
              Start planning
            </Link>
            <a
              href={whatsappLink("Namaste WanderMate! I'd like to plan a trip.")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-bone/30 px-6 font-medium hover:bg-bone/10"
            >
              <WhatsAppIcon className="size-5" aria-hidden /> Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* ---------- Festivals ---------- */}
      <section className="bg-paper py-12 md:py-20">
        <div className="wrap">
          <SectionHead title="Festival calendar" sub="Plan around the year's great celebrations" href="/journeys#festivals" cta="See all" />
          <ul className="no-scrollbar -mx-5 flex snap-x gap-3 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-4 md:gap-4 md:overflow-visible md:px-0">
            {festivals.slice(0, 8).map((f) => (
              <li key={f.name} className="w-[60%] shrink-0 snap-start sm:w-[38%] md:w-auto">
                <Link
                  href={`/destinations/${f.dest}`}
                  className="flex h-full items-start gap-3 rounded-2xl bg-bone p-4 hover:shadow-[0_10px_30px_rgba(7,34,104,0.10)]"
                >
                  <CalendarDays className="mt-0.5 size-5 shrink-0 text-ochre" aria-hidden />
                  <span>
                    <span className="block text-xs font-medium tracking-wide text-ochre uppercase">{f.month}</span>
                    <span className="mt-1 block font-medium text-ink">{f.name}</span>
                    <span className="mt-0.5 block text-sm text-smoke">{f.place}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Reviews ---------- */}
      <section className="wrap py-12 md:py-20">
        <SectionHead title="What travellers say" sub={`Rated ${site.rating.score} out of 5 from ${site.rating.count} reviews`} />
        <Rail cols={3}>
          {testimonials.slice(0, 3).map((t) => (
            <li key={t.name} className="w-[85%] shrink-0 snap-start md:w-auto">
              <figure className="flex h-full flex-col rounded-2xl border border-ink/8 p-5 md:p-7">
                <span className="flex gap-0.5 text-[#f5a524]" role="img" aria-label="5 stars">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="size-4 fill-current" aria-hidden />
                  ))}
                </span>
                <blockquote className="mt-4 flex-1 text-[0.95rem] leading-relaxed text-ink-2">&ldquo;{t.quote}&rdquo;</blockquote>
                <figcaption className="mt-5 text-sm">
                  <span className="font-medium text-ink">{t.name}</span>
                  <span className="text-smoke"> · {t.place}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </Rail>
      </section>

      {/* ---------- Travel guides ---------- */}
      <section className="bg-paper py-12 md:py-20">
        <div className="wrap">
          <SectionHead title="Travel guides" sub="Plan smarter with our destination guides" href="/travel-guides" />
          <Rail>
            {guides.map((g) => (
              <li key={g.slug} className="w-[68%] shrink-0 snap-start sm:w-[42%] md:w-auto">
                <Link href={`/travel-guides/${g.slug}`} className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-stone">
                    <Image
                      src={g.image}
                      alt={g.imageAlt}
                      fill
                      sizes="(min-width:768px) 24vw, 68vw"
                      style={{ objectPosition: g.imagePosition }}
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                  </div>
                  <h3 className="mt-3 font-medium text-ink md:text-lg">{g.name} travel guide</h3>
                  <p className="mt-0.5 text-sm text-smoke">{g.state}</p>
                </Link>
              </li>
            ))}
          </Rail>
        </div>
      </section>
    </>
  );
}
