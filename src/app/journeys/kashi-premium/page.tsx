import { BedDouble, Car, Check, Landmark, Minus, Sailboat, UserRound, UtensilsCrossed } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";

import { BookSheet } from "@/components/premium/book-sheet";
import { BookingBar } from "@/components/premium/booking-bar";
import { ChapterNav, type Chapter } from "@/components/premium/chapter-nav";
import { DayTabs } from "@/components/premium/day-tabs";
import { ReviewRail } from "@/components/premium/review-rail";
import { Rail } from "@/components/site/lux/rail";
import { SectionHead } from "@/components/site/lux/section-head";
import { Reveal } from "@/components/site/reveal";
import { Btn } from "@/components/site/ui";
import { site, whatsappLink } from "@/lib/content";
import { addOns, boatRoute, days, dayTrips, exclusions, inclusions, places, premium, reviews, stays } from "@/lib/premium";
import { abs, breadcrumbs, JsonLd, ORG_ID, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Varanasi 2 Nights 3 Days Premium Tour | WanderMate",
  absolute: true,
  description:
    "Our most popular Varanasi tour: a boutique heritage stay, VIP darshan at Kashi Vishwanath, a private boat and reserved seats beside the Ganga Aarti.",
  path: "/journeys/kashi-premium",
});

const premiumUrl = abs("/journeys/kashi-premium");
const premiumSchema = [
  {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    "@id": `${premiumUrl}#trip`,
    name: premium.name,
    description: premium.intro,
    url: premiumUrl,
    image: abs("/images/premium/stock/hero-aarti.jpg"),
    provider: { "@id": ORG_ID },
    itinerary: {
      "@type": "ItemList",
      itemListElement: days.flatMap((d) => d.moments.map((m) => ({ day: d.n, m }))).map(({ day, m }, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: { "@type": "TouristAttraction", name: m.title, description: `Day ${day}${m.points[0] ? `: ${m.points[0]}` : ""}` },
      })),
    },
  },
  breadcrumbs([
    ["All tours", "/journeys"],
    [premium.name, "/journeys/kashi-premium"],
  ]),
];

const enquire = whatsappLink("Namaste WanderMate! I'd like to book WanderMate Premium (2N3D) in Varanasi.");
const plan = "/plan?journey=kashi-premium";
/** Opens the booking form (see BookSheet). */
const BOOK_HREF = "#book";
const PRICE = "Tailored on request";
const SEASON = "October to March";

const chapters: Chapter[] = [
  { id: "itinerary", label: "Itinerary" },
  { id: "stay", label: "Stay" },
  { id: "included", label: "Included" },
  { id: "places", label: "Places" },
  { id: "add-ons", label: "Add-ons" },
  { id: "reviews", label: "Reviews" },
  { id: "faq", label: "FAQ" },
];

/** A photograph for each group of places. */
const placePhotos: Record<string, { src: string; alt: string }> = {
  Temples: { src: "/images/journal/kashi-vishwanath-spire.jpg", alt: "The golden spire of Kashi Vishwanath above the trees" },
  Ghats: { src: "/images/journal/kashi-ghat-palaces.jpg", alt: "Palaces and steps along the ghats in morning light" },
  Neighbourhoods: { src: "/images/journal/varanasi-lane.jpg", alt: "A narrow lane of the old city with a painted Ganesha on the wall" },
};

/** Six things that matter most, each one already part of the journey. */
const highlights = [
  { icon: BedDouble, t: "Boutique heritage stay", s: "Two nights, daily breakfast" },
  { icon: UserRound, t: "Your own Kashi guide", s: "With you throughout" },
  { icon: Sailboat, t: "Private wooden boat", s: "Never shared" },
  { icon: Landmark, t: "VIP darshan", s: "At Kashi Vishwanath" },
  { icon: UtensilsCrossed, t: "Three food walks", s: "Night, morning, farewell" },
  { icon: Car, t: "Private AC transfers", s: "Airport or station" },
];

/** Plain answers, each drawn from what this page already states. */
const faqs: { q: string; a: string }[] = [
  { q: "Where will we stay?", a: `Two nights at ${stays.map((x) => x.name).join(" or ")}, or a similar boutique property, with daily breakfast.` },
  { q: "Is the boat private?", a: "Yes. A private wooden boat for every ghat experience, never shared." },
  { q: "When is the best time to go?", a: `${SEASON}. Dev Deepawali, when every ghat is lit with lamps, falls in November.` },
  { q: "Can the days be changed?", a: "Yes. A slower day, a different hotel or an add-on: every detail can change." },
  { q: "How do I book and pay?", a: "Send us your dates and group size. You get a tailored itinerary and quote within 24 hours. A 50% advance confirms your booking; the balance is due 7 days before you travel." },
  { q: "What if I need to cancel?", a: "Cancel 30 days or more before and we refund 75% of the trip price; 15 to 29 days, 50%; 7 to 14 days, 25%; less than 7 days, nothing. You can move to new dates once, free, if you ask at least 15 days before. The full policy is on our booking terms page." },
];

export default function PremiumPage() {
  const glance: [string, string][] = [
    ["Length", "2 nights, 3 days"],
    ["Stay", "Boutique heritage hotel"],
    ["Guide", "Your own, throughout"],
    ["Best time", SEASON],
    ["Price", PRICE],
  ];
  return (
    <>
      <JsonLd data={premiumSchema} />

      {/* ---------- Hero: centred on phones, an editorial split on desktop ---------- */}
      <section className="grain relative isolate flex min-h-[86svh] flex-col justify-end overflow-hidden text-bone md:min-h-svh">
        <Image
          src="/images/premium/stock/hero-aarti.jpg"
          alt="The Aarti flame raised above the crowd on the ghats at night"
          fill
          priority
          sizes="100vw"
          style={{ objectPosition: "50% 22%" }}
          className="animate-kenburns -z-20 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/40 via-black/20 to-black/85 md:bg-gradient-to-r md:from-black/75 md:via-black/30 md:to-black/10" />
        <div className="wrap pt-32 pb-10 text-center md:pb-0 md:text-left">
          <p className="label text-bone/75">
            {premium.name} · {premium.duration}
          </p>
          <span aria-hidden className="mx-auto mt-5 block h-px w-16 bg-gold md:mx-0" />
          <h1 className="display mt-6 text-[3rem] leading-[1] md:max-w-3xl md:text-[6.2rem] md:leading-[0.95]">Varanasi, the eternal experience</h1>
          <p className="mx-auto mt-5 max-w-md text-[0.98rem] leading-relaxed text-bone/80 md:mx-0 md:text-lg">A guide of your own, a private boat and a seat beside the Aarti.</p>
          <div className="mt-9 hidden max-w-md grid-cols-2 gap-3 md:grid">
            <Btn href={BOOK_HREF} variant="light">
              Book now
            </Btn>
            <Btn href={enquire} variant="line-light">
              WhatsApp us
            </Btn>
          </div>
          {/* phones: facts as swipeable chips */}
          <ul className="no-scrollbar -mx-5 mt-8 flex gap-2 overflow-x-auto px-5 md:hidden">
            {glance.map(([k, v]) => (
              <li key={k} className="shrink-0 border border-bone/30 px-4 py-2.5 text-left">
                <span className="label block text-[0.62rem] text-bone/60">{k}</span>
                <span className="mt-0.5 block whitespace-nowrap font-display text-[1.05rem]">{v}</span>
              </li>
            ))}
          </ul>
          {/* desktop: facts along the foot of the hero */}
          <dl className="mt-14 hidden grid-cols-5 gap-8 border-t border-bone/25 py-8 md:grid">
            {glance.map(([k, v]) => (
              <div key={k}>
                <dt className="label text-bone/55">{k}</dt>
                <dd className="mt-2 font-display text-[1.45rem] leading-snug">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="hidden md:contents">
        <ChapterNav chapters={chapters} cta={{ href: BOOK_HREF, label: "Book now" }} />
      </div>

      {/* ---------- Itinerary, stay and inclusions, beside a booking card on desktop ---------- */}
      <div className="bg-bone">
        <div className="wrap lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16 xl:gap-24">
          <div className="min-w-0">
            <section id="itinerary" className="scroll-mt-14 py-14 md:py-24">
              <SectionHead
                align="left"
                kicker="Itinerary"
                lines={["Three days in Kashi"]}
                sub="A boutique heritage stay, your own guide and a private boat, with time to rest in between."
                className="mb-8 md:mb-12"
              />
              <DayTabs days={days} extra={{ "2:Banarasi breakfast & your private boat": <BoatRoute /> }} />
            </section>

            <section id="stay" className="scroll-mt-14 border-t border-ink/10 py-14 md:py-24">
              <SectionHead align="left" kicker="Where you'll stay" lines={["Two nights, beautifully kept"]} sub="Or a similar boutique property, depending on availability." className="mb-8 md:mb-12" />
              <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-2 md:gap-8 md:overflow-visible md:px-0">
                {stays.map((st) => (
                  <li key={st.name} className="w-[82%] shrink-0 snap-start md:w-auto">
                    <div className="relative aspect-[4/5] overflow-hidden bg-stone/40 md:aspect-[4/3]">
                      <Image src={st.image} alt={st.name} fill sizes="(min-width:768px) 35vw, 82vw" className="object-cover" />
                    </div>
                    <p className="display mt-3 text-[1.5rem] leading-tight text-ink md:mt-4 md:text-[1.8rem]">{st.name}</p>
                  </li>
                ))}
              </ul>
            </section>

            <section id="included" className="scroll-mt-14 border-t border-ink/10 py-14 md:py-24">
              <SectionHead align="left" kicker="Included" lines={["Everything taken care of"]} className="mb-8 md:mb-12" />
              {/* phones: a quiet list; desktop: a grid of six */}
              <ul className="divide-y divide-ink/10 border-y border-ink/10 md:grid md:grid-cols-3 md:gap-x-8 md:gap-y-12 md:divide-y-0 md:border-0">
                {highlights.map(({ icon: Icon, t, s }) => (
                  <li key={t} className="flex items-center gap-4 py-4 md:flex-col md:items-start md:gap-0 md:py-0">
                    <Icon aria-hidden strokeWidth={1.25} className="size-7 shrink-0 text-gold md:size-8" />
                    <div className="md:mt-4">
                      <p className="font-display text-[1.25rem] leading-snug text-ink md:text-[1.55rem]">{t}</p>
                      <p className="text-[0.88rem] text-smoke md:mt-1">{s}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <details className="group mt-8 md:mt-12 md:border-t md:border-gold/40">
                <summary className="label flex min-h-14 cursor-pointer list-none items-center justify-center gap-3 border border-ink/20 text-ink md:justify-start md:border-0">
                  <span className="group-open:hidden">See everything included</span>
                  <span className="hidden group-open:inline">Hide the full list</span>
                </summary>
                <div className="grid gap-x-10 gap-y-8 pt-6 sm:grid-cols-2">
                  {inclusions.map((g) => (
                    <div key={g.title}>
                      <p className="label text-gold">{g.title}</p>
                      <ul className="mt-3 space-y-2 text-[0.93rem] leading-relaxed text-smoke">
                        {g.items.map((it) => (
                          <li key={it} className="grid grid-cols-[1.25rem_1fr] gap-2">
                            <Check aria-hidden className="mt-1 size-4 text-gold" />
                            {it}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  <div>
                    <p className="label text-smoke">Not included</p>
                    <ul className="mt-3 space-y-2 text-[0.93rem] leading-relaxed text-smoke">
                      {exclusions.map((e) => (
                        <li key={e} className="grid grid-cols-[1.25rem_1fr] gap-2">
                          <Minus aria-hidden className="mt-1 size-4" />
                          {e}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </details>
            </section>

            <section id="places" className="scroll-mt-14 border-t border-ink/10 py-14 md:py-24">
              <SectionHead align="left" kicker="Places we cover" lines={["Across the sacred circuit"]} className="mb-8 md:mb-12" />
              <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-3 md:gap-8 md:overflow-visible md:px-0">
                {places.map((p) => (
                  <li key={p.title} className="w-[78%] shrink-0 snap-start md:w-auto">
                    <div className="relative aspect-[4/5] overflow-hidden bg-stone/40">
                      <Image src={placePhotos[p.title]?.src ?? days[0].image} alt={placePhotos[p.title]?.alt ?? ""} fill sizes="(min-width:768px) 22vw, 78vw" className="object-cover" />
                    </div>
                    <p className="display mt-4 text-[1.6rem] leading-tight text-ink">{p.title}</p>
                    <ul className="mt-3 space-y-1.5 border-t border-gold/40 pt-3 text-[0.93rem] text-smoke">
                      {p.items.map((it) => (
                        <li key={it}>{it}</li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
              <div className="mt-12 border-t border-ink/10 pt-8">
                <p className="label text-gold">Beyond Varanasi · as add-on day trips</p>
                <ul className="mt-5 grid gap-6 sm:grid-cols-3">
                  {dayTrips.map((t) => (
                    <li key={t.name}>
                      <p className="flex items-baseline gap-2">
                        <span className="display text-[1.5rem] text-ink">{t.name}</span>
                        <span className="label text-smoke">{t.km} km</span>
                      </p>
                      <p className="mt-1.5 text-[0.9rem] leading-relaxed text-smoke">{t.items.join(" · ")}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>

          {/* desktop: the booking card stays in view */}
          <aside aria-label="Book this journey" className="hidden lg:block">
            <div className="sticky top-24 mt-24 border border-gold/40 bg-ivory p-8">
              <p className="label text-gold">{premium.name}</p>
              <p className="display mt-3 text-[2rem] leading-tight text-ink">{premium.duration}</p>
              <dl className="mt-6 divide-y divide-ink/10 border-y border-ink/10 text-[0.95rem]">
                {glance.slice(1).map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[6rem_1fr] gap-3 py-3">
                    <dt className="label pt-0.5 text-smoke">{k}</dt>
                    <dd className="text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-6 grid gap-3">
                <Btn href={BOOK_HREF}>Book now</Btn>
                <Btn href={enquire} variant="line">
                  WhatsApp us
                </Btn>
              </div>
              <p className="mt-5 text-[0.85rem] leading-relaxed text-smoke">Availability and your final price within 24 hours.</p>
              <a href={plan} className="label mt-4 inline-flex min-h-11 items-center border-b border-gold text-ink">
                Or tailor it with a travel designer
              </a>
            </div>
          </aside>
        </div>
      </div>

      {/* ---------- Add-ons ---------- */}
      <section id="add-ons" className="scroll-mt-14 border-t border-ink/10 bg-ivory py-14 md:py-24">
        <div className="wrap">
          <SectionHead kicker="Add-ons" lines={["Make it yours"]} sub="Add any of these when you book, or during your stay." className="mb-8 md:mb-14" />
          <Rail label="Add-on experiences">
            {addOns.map((a) => (
              <li key={a.name} className="w-[72%] shrink-0 snap-start sm:w-[44%] md:w-[30%] lg:w-[23%]">
                <div className="flex h-full flex-col border-t border-gold/60 pt-5">
                  <h3 className="display text-[1.5rem] leading-[1.1] text-ink">{a.name}</h3>
                  <p className="mt-2 line-clamp-2 flex-1 text-[0.9rem] leading-relaxed text-smoke">{a.text}</p>
                  <p className="mt-4 flex items-baseline gap-2">
                    <span className="display text-2xl text-gold">{a.price}</span>
                    {a.unit ? <span className="label text-smoke">{a.unit}</span> : null}
                  </p>
                </div>
              </li>
            ))}
          </Rail>
        </div>
      </section>

      {/* ---------- Reviews ---------- */}
      <section id="reviews" className="scroll-mt-14 bg-ink py-14 text-bone md:py-24">
        <div className="wrap">
          <SectionHead kicker="Guest reviews" lines={["Words from our guests"]} light className="mb-8 md:mb-14" />
          <Reveal>
            <ReviewRail reviews={reviews} />
          </Reveal>
        </div>
      </section>

      {/* ---------- FAQ & booking ---------- */}
      <section id="faq" className="scroll-mt-14 bg-bone py-14 md:py-24">
        <div className="wrap grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-24">
          <div>
            <p className="label text-gold">Good to know</p>
            <span aria-hidden className="mt-4 block h-px w-12 bg-gold" />
            <h2 className="display mt-5 text-[2.2rem] leading-[1.04] text-ink md:text-[3.4rem]">Ready when you are</h2>
            <p className="mt-4 max-w-sm leading-relaxed text-smoke">Book in a minute. Availability and your final price within 24 hours; a 50% advance confirms.</p>
            <div className="mt-7 hidden max-w-xs gap-3 md:grid">
              <Btn href={BOOK_HREF}>Book now</Btn>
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
                  <span aria-hidden className="text-gold transition-transform duration-300 group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-[0.97rem] leading-relaxed text-smoke">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <BookingBar name={premium.duration} note={PRICE} book={BOOK_HREF} whatsapp={enquire} />
      <BookSheet journey={premium.name} duration="2 nights, 3 days in Varanasi" hotels={stays.map((x) => x.name)} addOns={addOns} />
    </>
  );
}

/** Day 2's boat route, ghat by ghat. */
function BoatRoute() {
  return (
    <div className="mt-5 border border-ink/12 bg-ivory p-4">
      <p className="label text-smoke">Your boat route</p>
      <ol className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-2 text-sm">
        {boatRoute.map((g, i) => (
          <li key={`${g}-${i}`} className="flex items-center gap-2">
            <span className={i === 0 || i === boatRoute.length - 1 ? "font-medium text-gold" : "text-ink-2"}>{g}</span>
            {i < boatRoute.length - 1 ? <span aria-hidden className="h-px w-4 bg-ink/30" /> : null}
          </li>
        ))}
      </ol>
    </div>
  );
}
