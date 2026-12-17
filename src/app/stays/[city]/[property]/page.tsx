import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { BookingPanel } from "@/components/stays/booking-panel";
import { ShortlistBar, ShortlistButton } from "@/components/stays/shortlist";
import { SampleNotice, StaysBand, Tag } from "@/components/stays/ui";
import { propertyBySlug } from "@/lib/stays/catalog";
import { MEAL_PLANS, STAY_TYPES } from "@/lib/stays/labels";
import { formatINR, isYmd } from "@/lib/stays/money";
import { WANDERMATE_TOUCH } from "@/lib/stays/tiers";
import { abs, breadcrumbs, JsonLd, ORG_ID, pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ city: string; property: string }>; searchParams: Promise<Record<string, string | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city, property } = await params;
  const p = await propertyBySlug(city, property);
  if (!p) return {};
  const img = p.media.find((m) => m.type === "image");
  return pageMeta({
    title: p.seo_title ?? `${p.name}, ${p.city_name}`,
    description: p.seo_description ?? `${p.tagline}. ${p.description}`,
    path: `/stays/${p.city_slug}/${p.slug}`,
    image: img?.src,
  });
}

export default async function PropertyPage({ params, searchParams }: Props) {
  await connection();
  const { city, property } = await params;
  const sp = await searchParams;
  const p = await propertyBySlug(city, property);
  if (!p) notFound();

  const images = p.media.filter((m) => m.type === "image");
  const videos = p.media.filter((m) => m.type === "video");
  const url = abs(`/stays/${p.city_slug}/${p.slug}`);
  const firstPolicy = p.rooms[0]?.plans[0]?.policy;
  const intParam = (v?: string) => (v && /^\d{1,2}$/.test(v) ? Number(v) : undefined);
  const chosenTier = p.tiers.find((t) => t.id === sp.tier)?.id ?? p.tiers[0]?.id;
  const keep = new URLSearchParams(Object.entries(sp).filter((e): e is [string, string] => typeof e[1] === "string" && e[0] !== "tier"));
  const dateQuery = (() => {
    const qs = new URLSearchParams();
    for (const k of ["checkIn", "checkOut", "adults", "children"]) if (sp[k] && /^[\d-]{1,10}$/.test(sp[k]!)) qs.set(k, sp[k]!);
    return qs.size ? `?${qs}` : "";
  })();
  const tierHref = (id: string) => `?${new URLSearchParams([...keep, ["tier", id]])}#book`;

  const schema = [
    breadcrumbs([
      ["Curated Stays", "/stays"],
      [p.city_name, `/stays/${p.city_slug}`],
      [p.name, `/stays/${p.city_slug}/${p.slug}`],
    ]),
    {
      "@context": "https://schema.org",
      "@type": "Hotel",
      name: p.name,
      description: p.description,
      url,
      image: images.map((i) => abs(i.src)),
      address: { "@type": "PostalAddress", streetAddress: p.address, addressLocality: p.city_name, addressCountry: "IN" },
      ...(p.lat && p.lng ? { geo: { "@type": "GeoCoordinates", latitude: p.lat, longitude: p.lng } } : {}),
      ...(p.star_category ? { starRating: { "@type": "Rating", ratingValue: p.star_category } } : {}),
      checkinTime: p.check_in_time.slice(0, 5),
      checkoutTime: p.check_out_time.slice(0, 5),
      amenityFeature: p.amenities.map((a) => ({ "@type": "LocationFeatureSpecification", name: a, value: true })),
      ...(p.from_price
        ? {
            makesOffer: {
              "@type": "Offer",
              priceSpecification: { "@type": "UnitPriceSpecification", price: (p.from_price / 100).toFixed(0), priceCurrency: "INR", unitText: "night", valueAddedTaxIncluded: true },
              seller: { "@id": ORG_ID },
              url,
            },
          }
        : {}),
    },
    ...(p.faqs.length
      ? [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: p.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          },
        ]
      : []),
  ];

  return (
    <>
      <JsonLd data={schema} />
      <StaysBand label={`${STAY_TYPES[p.type]} · ${p.area ?? p.city_name}`} title={p.name} intro={p.tagline}>
        <div className="mt-6 flex flex-wrap gap-2 text-bone">
          {p.sponsored ? <Tag tone="solid">Sponsored</Tag> : null}
          {p.star_category ? <Tag>{p.star_category}-star</Tag> : null}
          {p.from_price ? <Tag>From {formatINR(p.from_price)} a night incl. taxes</Tag> : null}
        </div>
        <div className="mt-6">
          <ShortlistButton item={{ slug: p.slug, city: p.city_slug, name: p.name }} />
        </div>
      </StaysBand>
      {p.sample_data ? <SampleNotice /> : null}
      <ShortlistBar query={dateQuery} />

      {/* Gallery: the real rooms and views */}
      <section aria-label="Photos and video" className="bg-ink pb-2">
        <div className="no-scrollbar flex snap-x gap-2 overflow-x-auto">
          {images.map((m, i) => (
            <div key={m.src} className="relative aspect-[4/3] w-[85vw] shrink-0 snap-start sm:w-[55vw] lg:w-[40vw]">
              <Image src={m.src} alt={m.alt} fill sizes="(min-width: 1024px) 40vw, 85vw" className="object-cover" priority={i === 0} />
            </div>
          ))}
          {videos.map((v) => (
            <video key={v.src} controls preload="none" poster={v.poster} className="aspect-[4/3] w-[85vw] shrink-0 snap-start bg-black sm:w-[55vw] lg:w-[40vw]">
              <source src={v.src} type="video/mp4" />
              <track kind="captions" />
            </video>
          ))}
        </div>
      </section>

      <div className="wrap grid gap-14 py-14 md:py-20 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        <div className="space-y-14">
          <section>
            <p className="text-lg leading-relaxed text-ink-2">{p.description}</p>
            {p.best_for.length || p.room_to_ask_for ? (
              <div className="mt-8 border-l-2 border-ochre bg-paper p-5">
                <p className="label text-ochre">WanderMate&apos;s notes</p>
                {p.best_for.length ? (
                  <p className="mt-3">
                    <strong className="font-medium">Best for:</strong> {p.best_for.join(" · ")}
                  </p>
                ) : null}
                {p.room_to_ask_for ? (
                  <p className="mt-2">
                    <strong className="font-medium">Room to ask for:</strong> {p.room_to_ask_for}
                  </p>
                ) : null}
              </div>
            ) : null}
          </section>

          {p.tiers.length ? (
            <section aria-labelledby="tiers">
              <h2 id="tiers" className="display text-4xl md:text-5xl">
                Three ways to stay
              </h2>
              <p className="mt-4 max-w-prose text-ink-2">
                Every booking comes with the WanderMate Touch. Choose how much of Kashi you&apos;d like arranged for you. Prices are for one night for two,
                taxes included; your dates and party size set the final price.
              </p>
              <ol className="mt-8 grid gap-4 md:grid-cols-3">
                {p.tiers.map((t, n) => (
                  <li key={t.id} className={`flex flex-col border p-5 ${t.id === chosenTier ? "border-ink bg-paper" : "border-ink/15"}`}>
                    <p className="label text-ochre">{String(n + 1).padStart(2, "0")}</p>
                    <h3 className="display mt-2 text-3xl">{t.name}</h3>
                    {t.tagline ? <p className="mt-2 text-sm text-ink-2">{t.tagline}</p> : null}
                    <p className="mt-4 text-sm">
                      {n === 0 ? `Your room${p.signature ? `, ${p.signature.name.toLowerCase()}` : ""} and the WanderMate Touch, including:` : `Everything in ${p.tiers[n - 1].name}, plus:`}
                    </p>
                    {t.adds.length ? (
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-2">
                        {t.adds.map((a) => (
                          <li key={a}>{a}</li>
                        ))}
                      </ul>
                    ) : null}
                    <div className="mt-auto pt-5">
                      {t.from_price ? (
                        <p className="text-sm">
                          From <strong className="font-medium">{formatINR(t.from_price)}</strong> incl. taxes
                        </p>
                      ) : null}
                      <a href={tierHref(t.id)} className="label ul mt-3 inline-block" aria-current={t.id === chosenTier ? "true" : undefined}>
                        {t.id === chosenTier ? "Selected" : `Choose ${t.name}`}
                      </a>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-8 grid gap-6 border-l-2 border-ochre bg-paper p-5 sm:grid-cols-2">
                <div>
                  <p className="label text-ochre">The WanderMate Touch, in every booking</p>
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-ink-2">
                    {WANDERMATE_TOUCH.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </div>
                {p.signature ? (
                  <div>
                    <p className="label text-ochre">This hotel&apos;s signature moment</p>
                    <p className="mt-3 font-medium">{p.signature.name}</p>
                    <p className="mt-1 text-sm text-ink-2">{p.signature.description}</p>
                  </div>
                ) : null}
              </div>
            </section>
          ) : null}

          <section aria-labelledby="rooms">
            <h2 id="rooms" className="display text-4xl md:text-5xl">
              Rooms
            </h2>
            <ul className="mt-8 space-y-10">
              {p.rooms.map((r) => {
                const img = r.media.find((m) => m.type === "image");
                return (
                  <li key={r.id} className="grid gap-5 sm:grid-cols-[14rem_1fr]">
                    {img ? (
                      <div className="relative aspect-[4/3] bg-stone">
                        <Image src={img.src} alt={img.alt} fill sizes="14rem" className="object-cover" />
                      </div>
                    ) : null}
                    <div>
                      <h3 className="display text-3xl">{r.name}</h3>
                      <p className="mt-2 text-ink-2">{r.description}</p>
                      <p className="mt-2 text-sm text-smoke">
                        Up to {r.max_adults} adults and {r.max_children} children ({r.max_occupancy} guests)
                        {r.bed_type ? ` · ${r.bed_type}` : ""}
                        {r.size_sqm ? ` · ${r.size_sqm} m²` : ""}
                        {r.view ? ` · ${r.view} view` : ""}
                      </p>
                      {r.amenities.length ? <p className="mt-1 text-sm text-smoke">{r.amenities.join(" · ")}</p> : null}
                      <p className="mt-2 text-sm">Rates: {r.plans.map((x) => MEAL_PLANS[x.meal_plan] ?? x.name).join(", ")}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="location" className="grid gap-8 sm:grid-cols-2">
            <div>
              <h2 id="location" className="display text-4xl">
                Getting there
              </h2>
              <p className="mt-4 text-ink-2">{p.address}</p>
              {p.lat && p.lng ? (
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="label ul mt-3 inline-block"
                >
                  Open in Google Maps
                </a>
              ) : null}
              <ul className="mt-6 space-y-2">
                {p.walking_times.map((w) => (
                  <li key={w.place} className="flex justify-between gap-4 border-b border-ink/10 pb-2 text-sm">
                    <span>{w.place}</span>
                    <span className="shrink-0 text-smoke">
                      {w.minutes} min {w.mode === "walk" ? "walk" : `by ${w.mode}`}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="display text-4xl">Access</h2>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-ink-2">
                {p.accessibility_notes.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </div>
          </section>

          <section className="grid gap-8 sm:grid-cols-2">
            <div>
              <h2 className="display text-4xl">House rules</h2>
              <p className="mt-4 text-sm">
                Check-in from <strong className="font-medium">{p.check_in_time.slice(0, 5)}</strong> · check-out by{" "}
                <strong className="font-medium">{p.check_out_time.slice(0, 5)}</strong>
              </p>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-ink-2">
                {p.house_rules.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="display text-4xl">Amenities</h2>
              <ul className="mt-4 grid grid-cols-2 gap-2 text-sm text-ink-2">
                {p.amenities.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </div>
          </section>

          {firstPolicy ? (
            <section>
              <h2 className="display text-4xl">Cancellation</h2>
              <p className="mt-4 text-ink-2">{firstPolicy.summary}</p>
              <p className="mt-2 text-sm text-smoke">
                Each rate shows its own policy. The exact policy and refund for your dates are shown before you pay, on your voucher and in Manage booking.
              </p>
            </section>
          ) : null}

          {p.faqs.length ? (
            <section>
              <h2 className="display text-4xl">Questions</h2>
              {p.faqs.map((f) => (
                <details key={f.q} className="mt-6 border-b border-ink/12 pb-4">
                  <summary className="cursor-pointer text-lg">{f.q}</summary>
                  <p className="mt-3 leading-relaxed text-ink-2">{f.a}</p>
                </details>
              ))}
            </section>
          ) : null}
        </div>

        <aside id="book" aria-label="Book this stay" className="scroll-mt-24 lg:sticky lg:top-24 lg:self-start">
          <BookingPanel
            key={chosenTier}
            citySlug={p.city_slug}
            rooms={p.rooms}
            tiers={p.tiers.map((t) => ({ id: t.id, name: t.name }))}
            initial={{
              checkIn: isYmd(sp.checkIn) ? sp.checkIn : undefined,
              checkOut: isYmd(sp.checkOut) ? sp.checkOut : undefined,
              adults: intParam(sp.adults),
              children: intParam(sp.children),
              plan: sp.plan,
              tier: chosenTier,
            }}
          />
        </aside>
      </div>
    </>
  );
}
