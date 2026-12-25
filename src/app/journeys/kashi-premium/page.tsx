import { ArrowDown, Check, Minus } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";

import { ChapterNav, type Chapter } from "@/components/premium/chapter-nav";
import { ReviewRail } from "@/components/premium/review-rail";
import { GoldRule, ParallaxImage, Rise } from "@/components/site/lux/effects";
import { Rail } from "@/components/site/lux/rail";
import { SectionHead } from "@/components/site/lux/section-head";
import { Reveal } from "@/components/site/reveal";
import { Btn } from "@/components/site/ui";
import { site, whatsappLink } from "@/lib/content";
import {
  addOns,
  bands,
  boatRoute,
  booking,
  days,
  dayTrips,
  exclusions,
  founders,
  inclusions,
  places,
  premium,
  reviews,
  stays,
  whyVaranasi,
} from "@/lib/premium";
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
  { id: "overview", label: "Overview" },
  { id: "itinerary", label: "Itinerary" },
  { id: "stay", label: "Stay & inclusions" },
  { id: "add-ons", label: "Add-ons" },
  { id: "places", label: "Places" },
  { id: "good-to-know", label: "Good to know" },
  { id: "booking", label: "Booking" },
  { id: "reviews", label: "Reviews" },
];

/** Plain answers, each drawn from what this page already states. */
const faqs: { q: string; a: string }[] = [
  { q: "How long is the journey?", a: `${premium.duration}, arriving on day one and leaving after a farewell breakfast on day three.` },
  { q: "Where will we stay?", a: `Two nights at ${stays.map((x) => x.name).join(" or ")}, or a similar boutique property, depending on availability, with daily breakfast.` },
  { q: "Is the boat private?", a: "Yes. A private wooden boat for every ghat experience, never shared." },
  { q: "When is the best time to go?", a: `${SEASON}, when the mornings are cool and the river is calm. Dev Deepawali falls in November.` },
  { q: "Can the days be changed?", a: "Yes. A slower day, a different hotel or an add-on: every detail can change. A tailored itinerary and quote follow within 24 hours." },
  { q: "How do I book and pay?", a: "Send your dates and group size. A 50% advance confirms your booking; the balance is due 7 days before you travel." },
];

function Kicker({ children, light }: { children: React.ReactNode; light?: boolean }) {
  return <p className={`label ${light ? "text-bone/70" : "text-gold"}`}>{children}</p>;
}

export default function PremiumPage() {
  const glance: [string, string][] = [...premium.facts.map((f) => [f.k, f.v] as [string, string]), ["Price", PRICE]];
  return (
    <>
      <JsonLd data={premiumSchema} />
      {/* ---------- Hero ---------- */}
      <section className="grain relative isolate flex min-h-svh flex-col items-center justify-center overflow-hidden text-bone">
        <Image
          src="/images/premium/stock/hero-aarti.jpg"
          alt="The Aarti flame raised above the crowd on the ghats at night"
          fill
          priority
          sizes="100vw"
          style={{ objectPosition: "50% 22%" }}
          className="animate-kenburns -z-20 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/55 via-black/25 to-black/80" />
        <div className="wrap flex flex-col items-center pt-32 pb-12 text-center md:pb-14">
          <Kicker light>
            {premium.name} · {premium.duration}
          </Kicker>
          <span aria-hidden className="mt-5 block h-px w-16 bg-gold" />
          <h1 className="display mt-6 max-w-5xl text-[3rem] leading-[1] md:text-[6rem] md:leading-[0.96]">Varanasi, the eternal experience</h1>
          <p className="mt-6 max-w-xl text-[0.98rem] leading-relaxed text-bone/80 md:text-lg">
            {premium.tagline}. Three days with a guide who knows every lane, a boat of your own, and a seat beside the Aarti.
          </p>
          <div className="mt-9 grid w-full max-w-md gap-3 sm:grid-cols-2">
            <Btn href={plan} variant="light">
              Plan this journey
            </Btn>
            <Btn href={enquire} variant="line-light">
              WhatsApp us
            </Btn>
          </div>
          <a href="#itinerary" className="label mt-6 inline-flex min-h-11 items-center gap-3 text-bone/80 hover:text-bone">
            See the three days <ArrowDown aria-hidden className="size-4" />
          </a>
          <dl className="mt-8 grid w-full max-w-4xl grid-cols-2 gap-x-8 gap-y-6 border-t border-bone/25 pt-6 sm:grid-cols-3">
            {glance.map(([k, v]) => (
              <div key={k}>
                <dt className="label text-bone/55">{k}</dt>
                <dd className="mt-2 font-display text-xl md:text-2xl">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <ChapterNav chapters={chapters} cta={{ href: plan, label: "Plan this journey" }} />

      {/* ---------- Overview, with a summary card that stays in view ---------- */}
      <section id="overview" className="scroll-mt-14 bg-ivory py-16 md:py-28">
        <div className="wrap grid gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-20">
          <div className="min-w-0">
            <Kicker>The journey</Kicker>
            <GoldRule className="mt-4 origin-left" />
            <p className="display mt-7 text-[1.9rem] leading-[1.16] text-ink md:text-[2.8rem]">{premium.intro}</p>
            <Rise className="mt-12">
              <div className="relative aspect-[8/5] overflow-hidden bg-stone/40">
                <Image src="/images/premium/group.jpg" alt="A WanderMate group in the lanes of old Varanasi" fill sizes="(min-width:1024px) 55vw, 100vw" className="object-cover" />
              </div>
              <p className="mt-3 text-sm text-smoke">A WanderMate group in the old city lanes.</p>
            </Rise>

            <div className="mt-16 border-t border-gold/40 pt-10 md:mt-24">
              <Kicker>Why Varanasi</Kicker>
              <h2 className="display mt-4 text-[2.2rem] leading-[1.04] text-ink md:text-[3.2rem]">The city that transcends time</h2>
              <p className="mt-5 max-w-2xl text-[0.98rem] leading-relaxed text-smoke md:text-lg">{whyVaranasi.text}</p>
              <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-8 md:grid-cols-4">
                {whyVaranasi.stats.map((st) => (
                  <div key={st.l} className="flex flex-col-reverse">
                    <dt className="mt-2 text-sm leading-snug text-smoke">{st.l}</dt>
                    <dd className="display text-5xl text-gold tabular-nums">{st.n}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-16 border-t border-gold/40 pt-10 md:mt-24">
              <Kicker>From the founders</Kicker>
              <h2 className="display mt-4 max-w-2xl text-[2.2rem] leading-[1.04] text-ink md:text-[3.2rem]">Hosted the way we&rsquo;d host our closest friends</h2>
              <div className="mt-10 grid gap-12 md:grid-cols-2 md:gap-10">
                {founders.map((f) => (
                  <figure key={f.name} className="grid grid-cols-[6rem_1fr] gap-5">
                    <div className="relative aspect-[4/5] overflow-hidden bg-stone/40">
                      <Image src={f.image} alt={f.name} fill sizes="6rem" className="object-cover" />
                    </div>
                    <div>
                      <blockquote className="space-y-3 text-[0.98rem] leading-relaxed text-smoke">
                        {f.quote.map((q) => (
                          <p key={q}>&ldquo;{q}&rdquo;</p>
                        ))}
                      </blockquote>
                      <figcaption className="mt-5">
                        <span className="display block text-2xl text-ink">{f.name}</span>
                        <span className="label mt-1 block text-gold">{f.role}</span>
                      </figcaption>
                    </div>
                  </figure>
                ))}
              </div>
            </div>
          </div>

          <aside className="lg:sticky lg:top-32 lg:self-start" aria-label="At a glance">
            <div className="border border-gold/40 bg-bone p-7 md:p-8">
              <p className="label text-gold">At a glance</p>
              <span aria-hidden className="mt-4 block h-px w-12 bg-gold" />
              <dl className="mt-5 divide-y divide-ink/10 border-y border-ink/10 text-[0.95rem]">
                {[...glance, ["Best time", SEASON] as [string, string]].map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-3 py-3">
                    <dt className="label pt-0.5 text-smoke">{k}</dt>
                    <dd className="text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-6 grid gap-3">
                <Btn href={plan}>Plan this journey</Btn>
                <Btn href={enquire} variant="line">
                  WhatsApp us
                </Btn>
              </div>
              <p className="mt-5 text-[0.85rem] leading-relaxed text-smoke">A tailored itinerary and quote within 24 hours. No payment until you are happy with the plan.</p>
            </div>
          </aside>
        </div>
      </section>

      <PhotoBand band={bands.aarti} />

      {/* ---------- Itinerary: one card per day, details on request ---------- */}
      <section id="itinerary" className="scroll-mt-14 bg-bone py-16 md:py-28">
        <div className="wrap">
          <SectionHead
            kicker="Itinerary"
            lines={["Three days,", "hour by hour"]}
            sub="A rhythm built around the river: the Aarti at dusk, temples before dawn, and real rest in between."
          />
          <ol className="space-y-16 md:space-y-24">
            {days.map((d) => (
              <li key={d.n} id={`day-${d.n}`} className="grid scroll-mt-28 gap-8 md:grid-cols-12 md:gap-12">
                <div className="md:col-span-5">
                  <div className="md:sticky md:top-32">
                    <ParallaxImage src={d.image} alt={d.alt} position={d.position} sizes="(min-width:768px) 40vw, 100vw" className="aspect-[4/5] md:aspect-[5/6]" amount={5} />
                  </div>
                </div>
                <div className="min-w-0 md:col-span-7">
                  <p className="label text-gold">Day {String(d.n).padStart(2, "0")}</p>
                  <h3 className="display mt-3 text-[2.3rem] leading-[1.04] text-ink md:text-[3.2rem]">{d.title}</h3>
                  <ol className="mt-8 border-t border-gold/40">
                    {d.moments.map((m) => (
                      <li key={m.title} className="grid grid-cols-[5.5rem_1fr] gap-4 border-b border-ink/10 py-5 md:grid-cols-[7rem_1fr]">
                        <p className="label pt-1.5 text-gold">{m.time ?? "·"}</p>
                        <div>
                          <h4 className="font-display text-[1.45rem] leading-snug text-ink md:text-[1.65rem]">
                            {m.title}
                            {m.optional ? <span className="label ml-3 align-middle text-smoke">Optional</span> : null}
                          </h4>
                          {m.points[0] ? <p className="mt-1.5 text-[0.95rem] leading-relaxed text-smoke">{m.points[0]}</p> : null}
                        </div>
                      </li>
                    ))}
                  </ol>
                  <details className="group mt-6">
                    <summary className="label inline-flex min-h-11 cursor-pointer list-none items-center gap-3 border-b border-gold pb-1 text-ink">
                      <span className="group-open:hidden">See every detail of day {d.n}</span>
                      <span className="hidden group-open:inline">Hide the details</span>
                    </summary>
                    <div className="mt-6 space-y-8">
                      {d.moments.map((m) => (
                        <div key={m.title}>
                          <p className="font-display text-xl text-ink">{m.title}</p>
                          <ul className="mt-3 space-y-2 text-[0.95rem] text-smoke">
                            {m.points.map((pt) => (
                              <li key={pt} className="grid grid-cols-[1rem_1fr] gap-2 leading-relaxed">
                                <span aria-hidden className="mt-[0.7em] h-px w-2.5 bg-gold" />
                                {pt}
                              </li>
                            ))}
                          </ul>
                          {d.n === 2 && m.title.startsWith("Banarasi breakfast") ? <BoatRoute /> : null}
                          {m.image ? (
                            <div className="relative mt-5 aspect-[4/3] max-w-sm overflow-hidden bg-stone/40">
                              <Image src={m.image.src} alt={m.image.alt} fill sizes="24rem" style={{ objectPosition: m.image.position }} className="object-cover" />
                            </div>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </details>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-16 flex flex-col items-center border-t border-ink/10 pt-12 text-center">
            <p className="display max-w-2xl text-[1.8rem] leading-[1.15] text-ink md:text-[2.4rem]">Want a slower day, or a different hotel? Every detail can change.</p>
            <div className="mt-7">
              <Btn href={plan}>Tailor these days</Btn>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Stay & inclusions ---------- */}
      <section id="stay" className="scroll-mt-14 border-t border-ink/10 bg-ivory py-16 md:py-28">
        <div className="wrap">
          <SectionHead kicker="Stay & inclusions" lines={["Everything,", "taken care of"]} />
          <div>
            <h3 className="label text-gold">Where you&rsquo;ll stay</h3>
            <div className="mt-5 grid gap-6 sm:grid-cols-2">
              {stays.map((st) => (
                <figure key={st.name}>
                  <div className="relative aspect-[4/3] overflow-hidden bg-stone/40">
                    <Image src={st.image} alt={st.name} fill sizes="(min-width:640px) 45vw, 100vw" className="object-cover" />
                  </div>
                  <figcaption className="display mt-4 text-[1.8rem] text-ink">{st.name}</figcaption>
                </figure>
              ))}
            </div>
            <p className="mt-4 text-[0.9rem] text-smoke">Or a similar boutique property, depending on availability.</p>
          </div>

          <div className="mt-16 grid gap-14 lg:grid-cols-[1.7fr_1fr] lg:gap-20">
            <div>
              <h3 className="label text-gold">Included</h3>
              <div className="mt-5 grid gap-x-10 gap-y-8 border-t border-gold/40 pt-6 sm:grid-cols-2">
                {inclusions.map((g) => (
                  <div key={g.title}>
                    <p className="display text-[1.6rem] text-ink">{g.title}</p>
                    <ul className="mt-3 space-y-2.5 text-[0.93rem] leading-relaxed text-smoke">
                      {g.items.map((it) => (
                        <li key={it} className="grid grid-cols-[1.25rem_1fr] gap-2">
                          <Check aria-hidden className="mt-1 size-4 text-gold" />
                          {it}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="label text-gold">Not included</h3>
              <ul className="mt-5 border-t border-gold/40">
                {exclusions.map((e) => (
                  <li key={e} className="grid grid-cols-[1.25rem_1fr] gap-3 border-b border-ink/10 py-4 text-[0.95rem] text-smoke">
                    <Minus aria-hidden className="mt-1 size-4 text-smoke" />
                    {e}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Add-ons ---------- */}
      <section id="add-ons" className="scroll-mt-14 bg-ink py-16 text-bone md:py-28">
        <div className="wrap">
          <SectionHead kicker="Add-on experiences" lines={["Make it yours"]} sub="Add any of these when you book, or during your stay. Prices are per session or per car." light />
          <Rail label="Add-on experiences">
            {addOns.map((a) => (
              <li key={a.name} className="w-[78%] shrink-0 snap-start sm:w-[46%] md:w-[31%] lg:w-[24%]">
                <div className="flex h-full flex-col border-t border-gold/50 pt-6">
                  <h3 className="display text-[1.8rem] leading-[1.08]">{a.name}</h3>
                  <p className="mt-3 flex-1 text-[0.93rem] leading-relaxed text-bone/70">{a.text}</p>
                  <p className="mt-6 flex items-baseline gap-2">
                    <span className="display text-3xl text-gold">{a.price}</span>
                    {a.unit ? <span className="label text-bone/55">{a.unit}</span> : null}
                  </p>
                </div>
              </li>
            ))}
          </Rail>
        </div>
      </section>

      {/* ---------- Places ---------- */}
      <section id="places" className="scroll-mt-14 bg-bone py-16 md:py-28">
        <div className="wrap">
          <SectionHead kicker="Places we cover" lines={["Across the sacred circuit"]} />
          <div className="grid gap-10 md:grid-cols-3">
            {places.map((p) => (
              <div key={p.title}>
                <p className="display border-b border-gold/50 pb-3 text-[1.8rem] text-ink">{p.title}</p>
                <p className="mt-4 text-[0.95rem] leading-[1.9] text-smoke">{p.items.join(" · ")}</p>
              </div>
            ))}
          </div>
          <div className="mt-16 border-t border-ink/10 pt-12 md:mt-20">
            <p className="label text-gold">Beyond Varanasi · as add-on day trips</p>
            <div className="mt-6 grid gap-10 md:grid-cols-3 md:gap-8">
              {dayTrips.map((t) => (
                <div key={t.name}>
                  <p className="display text-5xl text-gold tabular-nums">
                    {t.km}
                    <span className="label ml-2 text-smoke">km away</span>
                  </p>
                  <p className="display mt-4 text-[1.9rem] text-ink">{t.name}</p>
                  <ul className="mt-3 space-y-1.5 text-[0.93rem] text-smoke">
                    {t.items.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Good to know ---------- */}
      <section id="good-to-know" className="scroll-mt-14 border-t border-ink/10 bg-ivory py-16 md:py-28">
        <div className="wrap">
          <SectionHead kicker="Good to know" lines={["Before you travel"]} />
          <div className="mx-auto max-w-3xl divide-y divide-ink/12 border-y border-ink/12">
            {faqs.map((f) => (
              <details key={f.q} className="group py-6">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 font-display text-[1.45rem] leading-snug text-ink md:text-[1.7rem]">
                  {f.q}
                  <span aria-hidden className="mt-1 text-gold transition-transform duration-300 group-open:rotate-45">+</span>
                </summary>
                <p className="mt-4 text-[0.98rem] leading-relaxed text-smoke">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Booking ---------- */}
      <section id="booking" className="scroll-mt-14 bg-bone py-16 md:py-28">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-24">
          <div>
            <Kicker>How to book</Kicker>
            <GoldRule className="mt-4 origin-left" />
            <h2 className="display mt-6 text-[2.4rem] leading-[1.04] text-ink md:text-[3.6rem]">Five easy steps</h2>
            <p className="mt-5 max-w-sm leading-relaxed text-smoke">A tailored itinerary and quote within 24 hours. A 50% advance confirms; the balance is due 7 days before you travel.</p>
            <div className="mt-8 grid max-w-xs gap-3">
              <Btn href={plan}>Plan this journey</Btn>
              <Btn href={enquire} variant="line">
                WhatsApp {site.phoneDisplay}
              </Btn>
            </div>
          </div>
          <ol className="border-t border-gold/40">
            {booking.map((b, i) => (
              <li key={b.title} className="grid grid-cols-[3.5rem_1fr] gap-4 border-b border-ink/10 py-6 md:grid-cols-[5rem_1fr]">
                <span className="display text-5xl text-gold">{i + 1}</span>
                <div>
                  <h3 className="display text-[1.8rem] text-ink">{b.title}</h3>
                  <p className="mt-1.5 leading-relaxed text-smoke">{b.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- Reviews ---------- */}
      <section id="reviews" className="scroll-mt-14 bg-ink py-16 text-bone md:py-28">
        <div className="wrap">
          <SectionHead kicker="Guest reviews" lines={["Words from our guests"]} light />
          <Reveal>
            <ReviewRail reviews={reviews} />
          </Reveal>
        </div>
      </section>
    </>
  );
}

/** Day 2's boat route, ghat by ghat. */
function BoatRoute() {
  return (
    <div className="mt-6 border border-ink/12 bg-bone p-5">
      <p className="label text-smoke">Your boat route</p>
      <ol className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-3 text-sm">
        {boatRoute.map((g, i) => (
          <li key={`${g}-${i}`} className="flex items-center gap-2">
            <span className={i === 0 || i === boatRoute.length - 1 ? "font-medium text-gold" : "text-ink-2"}>{g}</span>
            {i < boatRoute.length - 1 ? <span aria-hidden className="h-px w-5 bg-ink/30" /> : null}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** A full-width photograph between chapters, with one line set over a black gradient. */
function PhotoBand({ band }: { band: (typeof bands)[keyof typeof bands] }) {
  return (
    <figure className="relative isolate flex min-h-[90svh] items-end overflow-hidden text-bone">
      <Image
        src={band.src}
        alt={band.alt}
        fill
        sizes="100vw"
        style={{ objectPosition: band.position }}
        className="-z-20 object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/20 to-black/10" />
      <div className="wrap pb-12 md:pb-16">
        <Reveal>
          <p className="display max-w-4xl text-[clamp(2.25rem,5vw,4.75rem)] leading-[1.05]">{band.line}</p>
          <figcaption className="label mt-6 text-bone/70">{band.caption}</figcaption>
        </Reveal>
      </div>
    </figure>
  );
}
