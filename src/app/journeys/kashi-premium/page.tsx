import { BedDouble, Car, Check, Landmark, Minus, Sailboat, UserRound, UtensilsCrossed } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";

import { ChapterNav, type Chapter } from "@/components/premium/chapter-nav";
import { DayTabs } from "@/components/premium/day-tabs";
import { ReviewRail } from "@/components/premium/review-rail";
import { Rail } from "@/components/site/lux/rail";
import { SectionHead } from "@/components/site/lux/section-head";
import { Reveal } from "@/components/site/reveal";
import { Btn } from "@/components/site/ui";
import { site, whatsappLink } from "@/lib/content";
import { addOns, boatRoute, days, exclusions, inclusions, premium, reviews, stays } from "@/lib/premium";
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
const PRICE = "Tailored on request";
const SEASON = "October to March";

const chapters: Chapter[] = [
  { id: "itinerary", label: "Itinerary" },
  { id: "stay", label: "Stay" },
  { id: "included", label: "Included" },
  { id: "add-ons", label: "Add-ons" },
  { id: "reviews", label: "Reviews" },
  { id: "faq", label: "FAQ" },
];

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
      {/* ---------- Hero ---------- */}
      <section className="grain relative isolate flex min-h-[88svh] flex-col items-center justify-end overflow-hidden text-bone md:min-h-svh md:justify-center">
        <Image
          src="/images/premium/stock/hero-aarti.jpg"
          alt="The Aarti flame raised above the crowd on the ghats at night"
          fill
          priority
          sizes="100vw"
          style={{ objectPosition: "50% 22%" }}
          className="animate-kenburns -z-20 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/45 via-black/25 to-black/80" />
        <div className="wrap flex flex-col items-center pt-32 pb-14 text-center">
          <p className="label text-bone/75">
            {premium.name} · {premium.duration}
          </p>
          <span aria-hidden className="mt-5 block h-px w-16 bg-gold" />
          <h1 className="display mt-6 max-w-5xl text-[3rem] leading-[1] md:text-[6rem] md:leading-[0.96]">Varanasi, the eternal experience</h1>
          <p className="mt-5 max-w-md text-[0.98rem] leading-relaxed text-bone/80 md:text-lg">A guide of your own, a private boat and a seat beside the Aarti.</p>
          <div className="mt-8 grid w-full max-w-md gap-3 sm:grid-cols-2">
            <Btn href={plan} variant="light">
              Plan this journey
            </Btn>
            <Btn href={enquire} variant="line-light">
              WhatsApp us
            </Btn>
          </div>
        </div>
      </section>

      {/* ---------- Key facts ---------- */}
      <section aria-label="At a glance" className="border-b border-ink/10 bg-ivory">
        <dl className="wrap grid grid-cols-2 gap-x-6 gap-y-5 py-7 md:grid-cols-5 md:py-9">
          {glance.map(([k, v], i) => (
            <div key={k} className={i === glance.length - 1 ? "col-span-2 md:col-span-1" : undefined}>
              <dt className="label text-smoke">{k}</dt>
              <dd className="mt-1.5 font-display text-[1.3rem] leading-snug text-ink md:text-[1.5rem]">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <ChapterNav chapters={chapters} cta={{ href: plan, label: "Plan this journey" }} />

      {/* ---------- Itinerary ---------- */}
      <section id="itinerary" className="scroll-mt-14 bg-bone py-16 md:py-24">
        <div className="wrap">
          <SectionHead kicker="Itinerary" lines={["Three days in Kashi"]} sub="A boutique heritage stay, your own guide and a private boat, with time to rest in between." />
          <DayTabs days={days} extra={{ "2:Banarasi breakfast & your private boat": <BoatRoute /> }} />
        </div>
      </section>

      {/* ---------- Stay ---------- */}
      <section id="stay" className="scroll-mt-14 border-t border-ink/10 bg-ivory py-16 md:py-24">
        <div className="wrap">
          <SectionHead kicker="Where you'll stay" lines={["Two nights, beautifully kept"]} sub="Or a similar boutique property, depending on availability." />
          <div className="mx-auto grid max-w-5xl grid-cols-2 gap-4 md:gap-8">
            {stays.map((st) => (
              <figure key={st.name}>
                <div className="relative aspect-[4/5] overflow-hidden bg-stone/40 md:aspect-[4/3]">
                  <Image src={st.image} alt={st.name} fill sizes="(min-width:768px) 40vw, 50vw" className="object-cover" />
                </div>
                <figcaption className="display mt-3 text-[1.3rem] leading-tight text-ink md:mt-4 md:text-[1.8rem]">{st.name}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Included ---------- */}
      <section id="included" className="scroll-mt-14 bg-bone py-16 md:py-24">
        <div className="wrap">
          <SectionHead kicker="Included" lines={["Everything taken care of"]} />
          <ul className="mx-auto grid max-w-5xl grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 md:gap-y-14">
            {highlights.map(({ icon: Icon, t, s }) => (
              <li key={t} className="flex flex-col items-center text-center">
                <Icon aria-hidden strokeWidth={1.25} className="size-8 text-gold" />
                <p className="mt-4 font-display text-[1.3rem] leading-snug text-ink md:text-[1.6rem]">{t}</p>
                <p className="mt-1 text-[0.88rem] text-smoke">{s}</p>
              </li>
            ))}
          </ul>
          <details className="group mx-auto mt-12 max-w-4xl border-t border-gold/40">
            <summary className="label flex min-h-14 cursor-pointer list-none items-center justify-center gap-3 text-ink">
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
        </div>
      </section>

      {/* ---------- Add-ons ---------- */}
      <section id="add-ons" className="scroll-mt-14 border-t border-ink/10 bg-ivory py-16 md:py-24">
        <div className="wrap">
          <SectionHead kicker="Add-ons" lines={["Make it yours"]} sub="Add any of these when you book, or during your stay." />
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
      <section id="reviews" className="scroll-mt-14 bg-ink py-16 text-bone md:py-24">
        <div className="wrap">
          <SectionHead kicker="Guest reviews" lines={["Words from our guests"]} light />
          <Reveal>
            <ReviewRail reviews={reviews} />
          </Reveal>
        </div>
      </section>

      {/* ---------- FAQ & booking ---------- */}
      <section id="faq" className="scroll-mt-14 bg-bone py-16 md:py-24">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-24">
          <div>
            <p className="label text-gold">Good to know</p>
            <span aria-hidden className="mt-4 block h-px w-12 bg-gold" />
            <h2 className="display mt-5 text-[2.4rem] leading-[1.04] text-ink md:text-[3.4rem]">Ready when you are</h2>
            <p className="mt-4 max-w-sm leading-relaxed text-smoke">A tailored itinerary and quote within 24 hours.</p>
            <div className="mt-7 grid max-w-xs gap-3">
              <Btn href={plan}>Plan this journey</Btn>
              <Btn href={enquire} variant="line">
                WhatsApp {site.phoneDisplay}
              </Btn>
            </div>
          </div>
          <div className="divide-y divide-ink/12 border-y border-ink/12">
            {faqs.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-6 font-display text-[1.35rem] leading-snug text-ink md:text-[1.6rem]">
                  {f.q}
                  <span aria-hidden className="text-gold transition-transform duration-300 group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-[0.97rem] leading-relaxed text-smoke">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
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
