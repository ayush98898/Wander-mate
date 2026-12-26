import { Check } from "lucide-react";
import Image from "next/image";

import { BookSheet } from "@/components/premium/book-sheet";
import { BookingBar } from "@/components/premium/booking-bar";
import { ChapterNav, type Chapter } from "@/components/premium/chapter-nav";
import { DayTabs } from "@/components/premium/day-tabs";
import { PhotoCard } from "@/components/site/lux/photo-card";
import { Rail } from "@/components/site/lux/rail";
import { SectionHead } from "@/components/site/lux/section-head";
import { Btn } from "@/components/site/ui";
import { site, whatsappLink } from "@/lib/content";
import { tripHref, type Format, type TripWithPlace } from "@/lib/destinations";
import { abs, breadcrumbs, JsonLd, ORG_ID } from "@/lib/seo";
import type { TourItinerary } from "@/lib/tours/types";

const BOOK_HREF = "#book";
const PRICE = "Tailored on request";

const formatLabel: Record<Format, string> = {
  Private: "Private journey",
  Circuit: "Private circuit",
  "Solo Series": "Solo Series · small group",
  Festival: "Festival journey",
};

const months: Record<string, string> = {
  Jan: "January",
  Feb: "February",
  Mar: "March",
  Apr: "April",
  May: "May",
  Jun: "June",
  Jul: "July",
  Aug: "August",
  Sep: "September",
  Oct: "October",
  Nov: "November",
  Dec: "December",
};
/** "Oct – Mar" reads as "October to March". */
const season = (s: string) => s.replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, (x) => months[x]).replace(/\s*–\s*/g, " to ");

/** One tour, on the same design as Kashi Premium: built from the trip and its sample itinerary. */
export function TourPage({
  trip,
  tour,
  related,
  parent,
}: {
  trip: TripWithPlace;
  tour: TourItinerary;
  related: TripWithPlace[];
  /** Where the page sits, when it is not under one destination (a signature route). */
  parent?: { name: string; href: string; more: string };
}) {
  const d = trip.destination;
  const open = d.status === "Now" || d.status === "On request";
  const cta = open ? "Book now" : "Register interest";
  const hero = trip.image ?? d.image ?? tour.route.find((s) => s.image)?.image ?? "";
  const n = tour.nights;
  const length = `${n} night${n === 1 ? "" : "s"}, ${n + 1} days`;
  const places = [...new Set(tour.route.map((s) => s.place))];
  const routeLine = places.length > 3 ? `${places.slice(0, 3).join(" · ")} …` : places.join(" · ");
  const url = abs(`/journeys/${trip.slug}`);
  const enquire = whatsappLink(`Namaste WanderMate! I'd like to know more about ${trip.name} (${d.name}).`);
  const plan = `/plan?trip=${trip.slug}&destination=${d.slug}`;
  const ranged = /–/.test(trip.duration);

  const glance: [string, string][] = [
    ["Length", length],
    ["Route", routeLine],
    ["Style", formatLabel[trip.format]],
    ["Best time", season(d.season)],
    ["Price", PRICE],
  ];

  const statusLine: Record<string, string> = {
    "Opening 2027": `${d.name} opens in 2027. Register interest and a travel designer will reach you first, with dates and a quote.`,
    "Coming later": `${d.name} is on our roadmap. Register interest and we will write as soon as the first dates are set.`,
  };

  const faqs: { q: string; a: string }[] = [
    {
      q: "Is this the exact itinerary?",
      a: `It is a sample, so you can see the shape of the days. Every WanderMate journey is tailored: the pace, the order and the stays are set with you${ranged ? `, and it runs ${trip.duration.replace("N", " nights")}` : ""}.`,
    },
    {
      q: "Where will we stay?",
      a: `Hand-picked hotels in ${places.join(", ")}, chosen with you for your dates, your taste and your budget. Your quote names each one.`,
    },
    ...(trip.format === "Solo Series"
      ? [{ q: "Is this a group journey?", a: "Yes. Solo Series journeys travel as a small group of independent travellers. Ask us for the next departure." }]
      : []),
    { q: "When is the best time to go?", a: `${season(d.season)} is the best season for ${d.name}.` },
    { q: "Can the days be changed?", a: "Yes. A slower day, another stop or a different hotel: every detail can change." },
    {
      q: open ? "How do I book?" : "When can I travel?",
      a: open
        ? "Send us your dates and group size with the booking form or on WhatsApp. A travel designer replies within 24 hours with your itinerary and quote."
        : statusLine[d.status],
    },
  ];

  const chapters: Chapter[] = [
    { id: "itinerary", label: "Itinerary" },
    { id: "route", label: "Route & stays" },
    { id: "highlights", label: "Highlights" },
    ...(d.experiences.length ? [{ id: "add-ons", label: "Add-ons" }] : []),
    { id: "faq", label: "FAQ" },
  ];

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "TouristTrip",
      "@id": `${url}#trip`,
      name: trip.name,
      description: trip.summary,
      url,
      image: hero ? abs(hero) : undefined,
      provider: { "@id": ORG_ID },
      itinerary: {
        "@type": "ItemList",
        itemListElement: tour.days.map((x, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: { "@type": "TouristAttraction", name: x.title, description: x.summary },
        })),
      },
    },
    breadcrumbs([
      ["All tours", "/journeys"],
      parent ? [parent.name, parent.href] : [d.name, `/destinations/${d.slug}`],
      [trip.name, `/journeys/${trip.slug}`],
    ]),
  ];

  return (
    <>
      <JsonLd data={schema} />

      {/* ---------- Hero ---------- */}
      <section className="grain relative isolate flex min-h-[86svh] flex-col justify-end overflow-hidden bg-ink text-bone md:min-h-svh">
        {hero ? <Image src={hero} alt={trip.name} fill priority sizes="100vw" className="animate-kenburns -z-20 object-cover" /> : null}
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/40 via-black/20 to-black/85 md:bg-gradient-to-r md:from-black/75 md:via-black/30 md:to-black/10" />
        <div className="wrap pt-32 pb-10 text-center md:pb-0 md:text-left">
          <p className="label text-bone/75">
            {formatLabel[trip.format]} · {d.name}
          </p>
          <span aria-hidden className="mx-auto mt-5 block h-px w-16 bg-gold md:mx-0" />
          <h1 className="display mt-6 text-[2.9rem] leading-[1] md:max-w-4xl md:text-[5.6rem] md:leading-[0.96]">{trip.name}</h1>
          <p className="mx-auto mt-5 max-w-md text-[0.98rem] leading-relaxed text-bone/80 md:mx-0 md:max-w-xl md:text-lg">{trip.summary}</p>
          <div className="mt-9 hidden max-w-md grid-cols-2 gap-3 md:grid">
            <Btn href={BOOK_HREF} variant="light">
              {cta}
            </Btn>
            <Btn href={enquire} variant="line-light">
              WhatsApp us
            </Btn>
          </div>
          <ul className="no-scrollbar -mx-5 mt-8 flex gap-2 overflow-x-auto px-5 md:hidden">
            {glance.map(([k, v]) => (
              <li key={k} className="shrink-0 border border-bone/30 px-4 py-2.5 text-left">
                <span className="label block text-[0.62rem] text-bone/60">{k}</span>
                <span className="mt-0.5 block font-display text-[1.05rem] whitespace-nowrap">{v}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-14 hidden grid-cols-5 gap-8 border-t border-bone/25 py-8 md:grid">
            {glance.map(([k, v]) => (
              <div key={k}>
                <dt className="label text-bone/55">{k}</dt>
                <dd className="mt-2 font-display text-[1.35rem] leading-snug">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="hidden md:contents">
        <ChapterNav chapters={chapters} cta={{ href: BOOK_HREF, label: cta }} />
      </div>

      <div className="bg-bone">
        <div className="wrap lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16 xl:gap-24">
          <div className="min-w-0">
            {/* ---------- Itinerary ---------- */}
            <section id="itinerary" className="scroll-mt-14 py-14 md:py-24">
              <SectionHead align="left" kicker={tour.days.some((x) => x.overnight) ? "Day by day · tailored to you" : "Sample itinerary · tailored to you"} lines={[`${n + 1} days in ${d.name}`]} sub={tour.intro} className="mb-8 md:mb-12" />
              <DayTabs days={tour.days} />
            </section>

            {/* ---------- Route & stays ---------- */}
            <section id="route" className="scroll-mt-14 border-t border-ink/10 py-14 md:py-24">
              <SectionHead
                align="left"
                kicker="Route & stays"
                lines={[tour.route.length > 1 ? `${tour.route.length} stops, ${n} nights` : `${n} nights in ${places[0]}`]}
                sub="Hand-picked hotels in each place, chosen with you for your dates and taste. Your quote names each one."
                className="mb-8 md:mb-12"
              />
              <ol className={`no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 md:mx-0 md:grid md:gap-8 md:overflow-visible md:px-0 ${tour.route.length % 2 === 0 && tour.route.length !== 6 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
                {tour.route.map((s, i) => (
                  <li key={`${s.place}-${i}`} className="w-[78%] shrink-0 snap-start md:w-auto">
                    <div className="relative aspect-[4/5] overflow-hidden bg-ink">
                      {s.image ? (
                        <Image src={s.image} alt={s.alt ?? s.place} fill sizes="(min-width:768px) 22vw, 78vw" className="object-cover" />
                      ) : (
                        <span className="display absolute inset-0 flex items-center justify-center p-6 text-center text-[2rem] text-bone/90">{s.place}</span>
                      )}
                      <span className="label absolute top-4 left-4 bg-bone/95 px-3 py-1.5 text-ink">
                        {String(i + 1).padStart(2, "0")} · {s.nights ? `${s.nights} night${s.nights === 1 ? "" : "s"}` : "Day visit"}
                      </span>
                    </div>
                    <p className="display mt-4 text-[1.6rem] leading-tight text-ink">{s.place}</p>
                    <p className="mt-2 border-t border-gold/40 pt-3 text-[0.93rem] leading-relaxed text-smoke">{s.line}</p>
                  </li>
                ))}
              </ol>
            </section>

            {/* ---------- Highlights ---------- */}
            <section id="highlights" className="scroll-mt-14 border-t border-ink/10 py-14 md:py-24">
              <SectionHead align="left" kicker="Highlights" lines={["At the heart of it"]} className="mb-8 md:mb-12" />
              <ul className="divide-y divide-ink/10 border-y border-ink/10">
                {trip.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-4 py-5">
                    <Check aria-hidden strokeWidth={1.5} className="size-6 shrink-0 text-gold" />
                    <span className="font-display text-[1.35rem] leading-snug text-ink md:text-[1.6rem]">{h}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-6 max-w-xl text-[0.93rem] leading-relaxed text-smoke">
                Private transfers, guides and stays are arranged for you. Your quote lists exactly what is included.
              </p>
            </section>
          </div>

          {/* ---------- Booking card (desktop) ---------- */}
          <aside aria-label="Book this journey" className="hidden lg:block">
            <div className="sticky top-24 mt-24 border border-gold/40 bg-ivory p-8">
              <p className="label text-gold">{formatLabel[trip.format]}</p>
              <p className="display mt-3 text-[2rem] leading-tight text-ink">{trip.name}</p>
              <dl className="mt-6 divide-y divide-ink/10 border-y border-ink/10 text-[0.95rem]">
                {glance.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[6rem_1fr] gap-3 py-3">
                    <dt className="label pt-0.5 text-smoke">{k}</dt>
                    <dd className="text-ink">{k === "Route" ? places.join(" · ") : v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-6 grid gap-3">
                <Btn href={BOOK_HREF}>{cta}</Btn>
                <Btn href={enquire} variant="line">
                  WhatsApp us
                </Btn>
              </div>
              <p className="mt-5 text-[0.85rem] leading-relaxed text-smoke">{open ? "Your itinerary and quote within 24 hours." : statusLine[d.status]}</p>
              <a href={plan} className="label mt-4 inline-flex min-h-11 items-center border-b border-gold text-ink">
                Or tailor it with a travel designer
              </a>
            </div>
          </aside>
        </div>
      </div>

      {/* ---------- Add-ons ---------- */}
      {d.experiences.length ? (
        <section id="add-ons" className="scroll-mt-14 border-t border-ink/10 bg-ivory py-14 md:py-24">
          <div className="wrap">
            <SectionHead kicker="Add-ons" lines={["Make it yours"]} sub="Add any of these when you book. Each is arranged privately, on request." className="mb-8 md:mb-14" />
            <Rail label="Add-on experiences">
              {d.experiences.map((x) => (
                <li key={x.name} className="w-[72%] shrink-0 snap-start sm:w-[44%] md:w-[30%] lg:w-[23%]">
                  <div className="flex h-full flex-col border-t border-gold/60 pt-5">
                    <h3 className="display text-[1.5rem] leading-[1.1] text-ink">{x.name}</h3>
                    <p className="mt-2 flex-1 text-[0.9rem] leading-relaxed text-smoke">{x.line}</p>
                    <p className="label mt-4 text-gold">On request</p>
                  </div>
                </li>
              ))}
            </Rail>
          </div>
        </section>
      ) : null}

      {/* ---------- FAQ & booking ---------- */}
      <section id="faq" className="scroll-mt-14 bg-bone py-14 md:py-24">
        <div className="wrap grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-24">
          <div>
            <p className="label text-gold">Good to know</p>
            <span aria-hidden className="mt-4 block h-px w-12 bg-gold" />
            <h2 className="display mt-5 text-[2.2rem] leading-[1.04] text-ink md:text-[3.4rem]">Ready when you are</h2>
            <p className="mt-4 max-w-sm leading-relaxed text-smoke">{open ? "Your itinerary and quote within 24 hours." : statusLine[d.status]}</p>
            <div className="mt-7 hidden max-w-xs gap-3 md:grid">
              <Btn href={BOOK_HREF}>{cta}</Btn>
              <Btn href={enquire} variant="line">
                WhatsApp {site.phoneDisplay}
              </Btn>
            </div>
          </div>
          <div className="divide-y divide-ink/12 border-y border-ink/12">
            {faqs.map((f) => (
              <details key={f.q} className="group py-4 md:py-5">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-6 font-display text-[1.25rem] leading-snug text-ink md:text-[1.6rem]">
                  {f.q}
                  <span aria-hidden className="text-gold transition-transform duration-300 group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-[0.97rem] leading-relaxed text-smoke">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- More from this place ---------- */}
      {related.length ? (
        <section className="border-t border-ink/10 bg-ivory py-14 md:py-24">
          <div className="wrap">
            <SectionHead kicker={parent?.more ?? `More in ${d.name}`} lines={["Other ways to travel"]} className="mb-8 md:mb-14" />
            <Rail label={parent?.more ?? `More journeys in ${d.name}`}>
              {related.map((t) => (
                <li key={t.slug} className="w-[72%] shrink-0 snap-start sm:w-[44%] md:w-[30%] lg:w-[23%]">
                  <PhotoCard href={tripHref(t)} image={t.image ?? d.image} alt={t.name} kicker={formatLabel[t.format]} title={t.name} line={t.summary} />
                </li>
              ))}
            </Rail>
          </div>
        </section>
      ) : null}

      <BookingBar name={trip.name} note={`${length} · ${PRICE}`} book={BOOK_HREF} whatsapp={enquire} label={cta} />
      <BookSheet
        journey={trip.name}
        duration={`${length}, ${d.name}`}
        hotels={["Heritage and palace hotels", "Boutique hotels", "The finest luxury"]}
        stayLabel="Stay style"
        title={open ? "Book this journey" : "Register interest"}
        terms={open ? "Your itinerary and quote within 24 hours. Nothing is confirmed until you approve them." : statusLine[d.status]}
        addOns={d.experiences.map((x) => ({ name: x.name, price: "On request" }))}
      />
    </>
  );
}
