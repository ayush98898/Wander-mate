import { Check, Minus } from "lucide-react";
import Image from "next/image";

import { BookingTerms } from "@/components/package/booking-terms";
import { KashiStories } from "@/components/package/kashi-stories";
import { SeatBooker } from "@/components/package/seat-booker";
import { StayTiers } from "@/components/package/stay-tiers";
import { BookSheet } from "@/components/premium/book-sheet";
import { BookingBar } from "@/components/premium/booking-bar";
import { ChapterNav, type Chapter } from "@/components/premium/chapter-nav";
import { DayTabs } from "@/components/premium/day-tabs";
import { ReviewRail } from "@/components/premium/review-rail";
import { HeritageStore } from "@/components/site/heritage-store";
import { SectionHead } from "@/components/site/lux/section-head";
import { Btn } from "@/components/site/ui";
import { site, whatsappLink } from "@/lib/content";
import type { Post } from "@/lib/journal";
import type { TourPackage } from "@/lib/packages";
import type { Day } from "@/lib/premium";
import type { Shelf } from "@/lib/store";

const BOOK_HREF = "#book";

/** A Varanasi package on the Kashi Premium design, keeping its own prices, hotels, dates and terms. */
export function PackageTourPage({ p, shelf, stories }: { p: TourPackage; shelf?: Shelf; stories: Post[] }) {
  const open = !p.closed;
  const cta = open ? "Book now" : "Register interest";
  const group = Boolean(p.booking);
  const price = p.booking ? `${p.booking.price} ${p.booking.per}` : "Tailored on request";
  const enquire = whatsappLink(`Namaste WanderMate! I'd like to ${open ? "book" : "know more about"} ${p.name} (${p.length}).`);
  const plan = `/plan?journey=${p.slug}`;
  const length = p.length.replace(" · ", ", ");

  // The river, ghat by ghat, sits inside the first moment on the water.
  const boat = p.days.flatMap((d) => d.stops.map((s) => ({ d, s }))).find(({ s }) => s.icon === "boat");
  const extra = p.river && boat ? { [`${boat.d.n}:${boat.s.title}`]: <GhatRoute ghats={p.river.ghats} caption={p.river.caption} /> } : undefined;

  const days: Day[] = p.days.map((d) => ({
    n: d.n,
    title: d.title,
    summary: d.line,
    image: d.image,
    alt: d.imageAlt,
    position: d.position,
    moments: d.stops.map((s) => ({ title: s.title, points: [s.note] })),
  }));

  const glance: [string, string][] = [
    ["Length", length],
    ...p.stats.slice(0, 3).map((x) => [x.label.replace(/^INR /, ""), x.value] as [string, string]),
    ["Price", p.booking ? p.booking.price : "Tailored on request"],
  ];

  const chapters: Chapter[] = [
    { id: "itinerary", label: "Itinerary" },
    ...(p.features?.length ? [{ id: "highlights", label: "Highlights" }] : []),
    { id: "stay", label: "Stay" },
    { id: "included", label: "Included" },
    ...(group ? [{ id: "dates", label: "Dates & prices" }] : []),
    ...(p.reviews?.length ? [{ id: "reviews", label: "Reviews" }] : []),
    { id: "faq", label: "FAQ" },
  ];

  const hotels = p.stays.filter((t) => !t.soldOut).map((t) => t.name);
  const terms = p.closed ?? p.booking?.note ?? "Availability and your final price within 24 hours. A 50% advance confirms the booking.";

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="grain relative isolate flex min-h-[86svh] flex-col justify-end overflow-hidden bg-ink text-bone md:min-h-svh">
        <Image src={p.hero.image} alt={p.hero.alt} fill priority sizes="100vw" style={{ objectPosition: p.hero.position }} className="animate-kenburns -z-20 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/40 via-black/20 to-black/85 md:bg-gradient-to-r md:from-black/75 md:via-black/30 md:to-black/10" />
        <div className="wrap pt-32 pb-10 text-center md:pb-0 md:text-left">
          <p className="label text-bone/75">
            {group ? "Small group · fixed dates" : "Private journey"} · Varanasi
          </p>
          <span aria-hidden className="mx-auto mt-5 block h-px w-16 bg-gold md:mx-0" />
          <h1 className="display mt-6 text-[2.9rem] leading-[1] md:max-w-4xl md:text-[5.6rem] md:leading-[0.96]">{p.name}</h1>
          <p className="mx-auto mt-5 max-w-md text-[0.98rem] leading-relaxed text-bone/80 md:mx-0 md:max-w-xl md:text-lg">{p.tagline}</p>
          {p.closed ? <p className="mx-auto mt-4 max-w-md border border-bone/30 px-4 py-3 text-[0.92rem] text-bone/90 md:mx-0">{p.closed}</p> : null}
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
              <SectionHead align="left" kicker="Itinerary" lines={[`${p.days.length} days in Kashi`]} sub={p.goodFor.length ? `Good for ${p.goodFor.join(", ").toLowerCase()}.` : undefined} className="mb-8 md:mb-12" />
              <DayTabs days={days} extra={extra} />
            </section>

            {/* ---------- Highlights ---------- */}
            {p.features?.length ? (
              <section id="highlights" className="scroll-mt-14 border-t border-ink/10 py-14 md:py-24">
                <SectionHead align="left" kicker="Highlights" lines={["The moments it is built around"]} className="mb-8 md:mb-12" />
                <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-2 md:gap-8 md:overflow-visible md:px-0">
                  {p.features.map((f) => (
                    <li key={f.title} className="w-[82%] shrink-0 snap-start md:w-auto">
                      <div className="relative aspect-[4/3] overflow-hidden bg-stone/40">
                        <Image src={f.image} alt={f.alt} fill sizes="(min-width:768px) 35vw, 82vw" className="object-cover" />
                      </div>
                      <p className="label mt-4 text-gold">{f.kicker}</p>
                      <p className="display mt-2 text-[1.6rem] leading-tight text-ink">
                        {f.title} {f.italic}
                      </p>
                      <p className="mt-2 text-[0.93rem] leading-relaxed text-smoke">{f.line}</p>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {/* ---------- Gallery ---------- */}
            {p.gallery?.length ? (
              <section id="gallery" className="scroll-mt-14 border-t border-ink/10 py-14 md:py-24">
                <SectionHead align="left" kicker="Gallery" lines={["From our journeys in Kashi"]} className="mb-8 md:mb-12" />
                <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0">
                  {p.gallery.map((g, i, all) => {
                    // The first photo is large; when the rest leave a gap in the last row, the last one widens to fill it.
                    const wide = i > 0 && i === all.length - 1 && (all.length - 1) % 3 === 1;
                    return (
                    <li key={g.src} className={`w-[78%] shrink-0 snap-start md:w-auto ${i === 0 ? "md:col-span-2 md:row-span-2" : wide ? "md:col-span-2" : ""}`}>
                      <div className={`relative overflow-hidden bg-stone/40 ${i === 0 ? "aspect-[4/3] md:aspect-auto md:h-full" : wide ? "aspect-[4/3] md:aspect-[8/3]" : "aspect-[4/3]"}`}>
                        <Image src={g.src} alt={g.alt} fill sizes={i === 0 ? "(min-width:768px) 45vw, 78vw" : "(min-width:768px) 22vw, 78vw"} className="object-cover" />
                      </div>
                    </li>
                    );
                  })}
                </ul>
              </section>
            ) : null}

            {/* ---------- Stay ---------- */}
            <section id="stay" className="scroll-mt-14 border-t border-ink/10 py-14 md:py-24">
              <SectionHead
                align="left"
                kicker="Where you'll stay"
                lines={[p.stays.length > 1 ? "Choose your stay" : "Your stay"]}
                sub={p.stays.length > 1 ? "The stay is the biggest thing that changes the price." : "One stay for the whole group, chosen and checked by us."}
                className="mb-8 md:mb-12"
              />
              <StayTiers tiers={p.stays} />
            </section>

            {/* ---------- Included ---------- */}
            <section id="included" className="scroll-mt-14 border-t border-ink/10 py-14 md:py-24">
              <SectionHead align="left" kicker="Included" lines={["In the price"]} className="mb-8 md:mb-12" />
              <ul className="divide-y divide-ink/10 border-y border-ink/10 md:grid md:grid-cols-2 md:gap-x-10 md:divide-y-0">
                {p.included.map((it) => (
                  <li key={it} className="flex items-start gap-3 py-4 md:border-b md:border-ink/10">
                    <Check aria-hidden strokeWidth={1.5} className="mt-0.5 size-5 shrink-0 text-gold" />
                    <span className="text-[0.97rem] leading-relaxed text-ink">{it}</span>
                  </li>
                ))}
              </ul>
              {p.excluded.length ? (
                <details className="group mt-8">
                  <summary className="label inline-flex min-h-11 cursor-pointer list-none items-center border-b border-gold text-ink">
                    <span className="group-open:hidden">What isn&rsquo;t included</span>
                    <span className="hidden group-open:inline">Hide</span>
                  </summary>
                  <ul className="mt-4 space-y-2 text-[0.93rem] text-smoke">
                    {p.excluded.map((e) => (
                      <li key={e} className="grid grid-cols-[1.25rem_1fr] gap-2">
                        <Minus aria-hidden className="mt-1 size-4" />
                        {e}
                      </li>
                    ))}
                  </ul>
                </details>
              ) : null}
            </section>
          </div>

          {/* ---------- Booking card (desktop) ---------- */}
          <aside aria-label="Book this journey" className="hidden lg:block">
            <div className="sticky top-24 mt-24 border border-gold/40 bg-ivory p-8">
              <p className="label text-gold">{group ? "Small group · fixed dates" : "Private journey"}</p>
              <p className="display mt-3 text-[2rem] leading-tight text-ink">{p.name}</p>
              <dl className="mt-6 divide-y divide-ink/10 border-y border-ink/10 text-[0.95rem]">
                {glance.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-3 py-3">
                    <dt className="label pt-0.5 text-smoke">{k}</dt>
                    <dd className="text-ink">{k === "Price" ? price : v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-6 grid gap-3">
                <Btn href={BOOK_HREF}>{cta}</Btn>
                <Btn href={enquire} variant="line">
                  WhatsApp us
                </Btn>
              </div>
              <p className="mt-5 text-[0.85rem] leading-relaxed text-smoke">{terms}</p>
              {!group ? (
                <a href={plan} className="label mt-4 inline-flex min-h-11 items-center border-b border-gold text-ink">
                  Or tailor it with a travel designer
                </a>
              ) : null}
            </div>
          </aside>
        </div>
      </div>

      {/* ---------- Dates & prices (group trips) ---------- */}
      {p.booking && open ? (
        <section id="dates" className="scroll-mt-14 border-t border-ink/10 bg-ivory py-14 md:py-24">
          <div className="wrap">
            <SectionHead kicker={p.booking.kicker ?? "Dates & prices"} lines={["Reserve your seats"]} sub={`${p.booking.price} ${p.booking.per} · ${p.booking.group}`} className="mb-8 md:mb-14" />
            <SeatBooker name={p.name} length={p.length} booking={p.booking} included={p.included} />
          </div>
        </section>
      ) : null}

      {/* ---------- Reviews ---------- */}
      {p.reviews?.length ? (
        <section id="reviews" className="scroll-mt-14 bg-ink py-14 text-bone md:py-24">
          <div className="wrap">
            <SectionHead kicker="Guest reviews" lines={["Words from our guests"]} light className="mb-8 md:mb-14" />
            <ReviewRail reviews={p.reviews.map((r) => ({ quote: r.quote, name: r.name, meta: [r.from, r.trip].filter(Boolean).join(" · ") }))} />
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
            <p className="mt-4 max-w-sm leading-relaxed text-smoke">{terms}</p>
            <div className="mt-7 hidden max-w-xs gap-3 md:grid">
              <Btn href={BOOK_HREF}>{cta}</Btn>
              <Btn href={enquire} variant="line">
                WhatsApp {site.phoneDisplay}
              </Btn>
            </div>
          </div>
          <div>
            <div className="divide-y divide-ink/12 border-y border-ink/12">
              {p.faqs.map((f) => (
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
            {p.terms?.length ? (
              <div className="mt-10">
                <BookingTerms terms={p.terms} />
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {stories.length ? (
        <section className="border-t border-ink/10 bg-ivory py-14 md:py-24">
          <div className="wrap">
            <SectionHead kicker="Before you go" lines={["Stories from the Journal"]} className="mb-8 md:mb-14" />
            <KashiStories stories={stories} />
          </div>
        </section>
      ) : null}

      {shelf ? <HeritageStore shelf={shelf} /> : null}

      <BookingBar name={p.name} note={p.booking ? `${p.booking.price} ${p.booking.per}` : `${length} · Tailored on request`} book={BOOK_HREF} whatsapp={enquire} label={cta} />
      <BookSheet
        journey={p.name}
        duration={`${length}, Varanasi`}
        hotels={hotels.length ? hotels : p.stays.map((t) => t.name)}
        stayLabel={p.stays.length > 1 ? "Stay" : "Hotel"}
        title={open ? "Book this journey" : "Register interest"}
        dateLabel={open ? (group ? "Preferred weekend (arrive Friday)" : "Arrival date") : "Earliest date you could travel"}
        terms={terms}
        addOns={[]}
      />
    </>
  );
}

/** The boat's route, ghat by ghat. */
function GhatRoute({ ghats, caption }: { ghats: string[]; caption: string }) {
  return (
    <div className="mt-5 border border-ink/12 bg-ivory p-4">
      <p className="label text-smoke">{caption}</p>
      <ol className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-2 text-sm">
        {ghats.map((g, i) => (
          <li key={`${g}-${i}`} className="flex items-center gap-2">
            <span className={i === 0 || i === ghats.length - 1 ? "font-medium text-gold" : "text-ink-2"}>{g}</span>
            {i < ghats.length - 1 ? <span aria-hidden className="h-px w-4 bg-ink/30" /> : null}
          </li>
        ))}
      </ol>
    </div>
  );
}
