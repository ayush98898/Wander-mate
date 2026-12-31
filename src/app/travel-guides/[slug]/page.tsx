import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BlockView } from "@/components/journal/block-view";
import { RichText } from "@/components/journal/rich-text";
import { Btn } from "@/components/site/ui";
import { site } from "@/lib/content";
import { allTrips, getDestination, tripHref } from "@/lib/destinations";
import { formatDate, getPost, headingId, isLive, plain, type Block } from "@/lib/journal";
import { abs, breadcrumbs, JsonLd, ORG_ID, pageMeta } from "@/lib/seo";
import { getTravelGuide, liveTravelGuides } from "@/lib/travel-guides";

// Every page is built at deploy time (each new guide is a new deploy), so no route
// needs a server function: the Vercel Hobby plan allows only 12 per deployment.
export const dynamicParams = false;


export function generateStaticParams() {
  return liveTravelGuides().map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const g = getTravelGuide(slug);
  if (!g || !liveTravelGuides().includes(g)) return {};
  return {
    ...pageMeta({ title: g.seo.title, absolute: true, description: g.seo.description, path: `/travel-guides/${g.slug}`, image: g.image, type: "article" }),
    keywords: g.seo.keywords,
  };
}

export default async function TravelGuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = getTravelGuide(slug);
  if (!g || !liveTravelGuides().includes(g)) notFound();

  const dest = g.destination ? getDestination(g.destination) : undefined;
  const tours = (g.tours ?? []).map((t) => allTrips.find((x) => x.slug === t)).filter((t) => t !== undefined);
  const stories = (g.journal ?? []).map(getPost).filter((p) => p !== undefined && isLive(p));
  const headings = g.body.filter((b): b is Extract<Block, { t: "h" }> => b.t === "h");
  const firstP = g.body.findIndex((b) => b.t === "p");
  const others = liveTravelGuides().filter((x) => x.slug !== g.slug && x.state === g.state).slice(0, 4);

  const url = abs(`/travel-guides/${g.slug}`);
  const qa = [...g.questions, ...(g.faqs ?? [])];
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      "@id": `${url}#article`,
      headline: `${g.name} travel guide`,
      description: g.seo.description,
      abstract: g.answer,
      image: abs(g.image),
      url,
      mainEntityOfPage: url,
      keywords: g.seo.keywords.join(", "),
      datePublished: g.published,
      dateModified: g.updated ?? g.published,
      author: { "@id": ORG_ID },
      publisher: { "@id": ORG_ID },
      inLanguage: "en-IN",
      about: {
        "@type": "TouristDestination",
        name: g.name,
        ...(g.altNames?.length && { alternateName: g.altNames }),
        containedInPlace: { "@type": "State", name: g.state, containedInPlace: { "@type": "Country", name: "India" } },
        includesAttraction: g.topPlaces.map((t) => ({ "@type": "TouristAttraction", name: t.name })),
      },
      citation: g.sources.map((c) => ({ "@type": "CreativeWork", name: c.name, url: c.url })),
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "@id": `${url}#top-places`,
      name: `Top 10 places to visit in ${g.name}`,
      numberOfItems: g.topPlaces.length,
      itemListOrder: "https://schema.org/ItemListOrderAscending",
      itemListElement: g.topPlaces.map((t, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "TouristAttraction",
          name: t.name,
          description: plain(t.line),
          ...(t.image && { image: abs(t.image) }),
          containedInPlace: { "@type": "City", name: g.name },
        },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: qa.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: plain(f.a) } })),
    },
    breadcrumbs([
      ["India travel guides", "/travel-guides"],
      [`${g.name} travel guide`, `/travel-guides/${g.slug}`],
    ]),
  ];

  return (
    <>
      <JsonLd data={schema} />

      {/* ---------- Hero ---------- */}
      <header className="grain relative isolate flex min-h-[78svh] flex-col items-center justify-center overflow-hidden text-bone md:min-h-[88svh]">
        <Image src={g.image} alt={g.imageAlt} fill priority sizes="100vw" style={{ objectPosition: g.imagePosition }} className="-z-20 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/55 via-black/25 to-black/75" />
        <div className="wrap flex flex-col items-center pt-32 pb-16 text-center">
          <p className="label text-bone/75">
            <Link href="/travel-guides" className="hover:text-bone">
              India travel guides
            </Link>{" "}
            · {g.state} · <time dateTime={g.updated ?? g.published}>Updated {formatDate(g.updated ?? g.published)}</time>
          </p>
          <span aria-hidden className="mt-5 block h-px w-16 bg-gold" />
          <h1 className="display mt-6 max-w-5xl text-[2.9rem] leading-[1.02] md:text-[5.4rem] md:leading-[0.98]">{g.name} travel guide</h1>
        </div>
      </header>

      <article className="py-20 md:py-28">
        <div className="wrap grid gap-14 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:gap-20">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="border-t border-gold pt-5">
              <p className="label text-ochre">{g.name} at a glance</p>
              <dl className="mt-4">
                {g.glance.map((f) => (
                  <div key={f.k} className="border-b border-ink/12 py-3.5">
                    <dt className="label text-smoke">{f.k}</dt>
                    <dd className="mt-1.5 leading-snug text-ink">{f.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            {headings.length > 1 ? (
              <nav aria-label="In this guide" className="mt-8 hidden border-t border-ink/15 pt-5 lg:block">
                <p className="label text-smoke">In this guide</p>
                <ol className="mt-3 space-y-2">
                  {[
                    ["highlights", "Highlights"],
                    ["top-places", `Top 10 places in ${g.name}`],
                    ["quick-answers", "Quick answers"],
                  ].map(([id, label]) => (
                    <li key={id}>
                      <a href={`#${id}`} className="text-sm leading-snug text-ink-2 underline-offset-4 hover:text-ochre hover:underline">
                        {label}
                      </a>
                    </li>
                  ))}
                  {headings.map((h) => (
                    <li key={h.text}>
                      <a href={`#${headingId(h.text)}`} className="text-sm leading-snug text-ink-2 underline-offset-4 hover:text-ochre hover:underline">
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            ) : null}
          </aside>

          <div className="min-w-0">
            <div className="max-w-[68ch] border-l-2 border-ochre bg-paper px-6 py-6 md:px-8">
              <p className="label text-ochre">The short answer</p>
              <p className="mt-3 text-lg leading-relaxed text-ink">{g.answer}</p>
            </div>

            {/* ---------- Highlights ---------- */}
            <section aria-labelledby="highlights" className="mt-14 max-w-[68ch]">
              <h2 id="highlights" className="display scroll-mt-28 text-[clamp(2rem,3.2vw,2.75rem)] leading-[1.1]">
                {g.name} highlights
              </h2>
              <p className="mt-3 text-ink-2">The moments not to miss.</p>
              <ul className="mt-6 grid gap-x-8 border-t border-ink/15 sm:grid-cols-2">
                {g.highlights.map((h) => (
                  <li key={h} className="flex gap-3 border-b border-ink/12 py-4 leading-snug text-ink">
                    <span aria-hidden className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-ochre" />
                    <span>
                      <RichText text={h} />
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            {/* ---------- Top 10 places ---------- */}
            <section aria-labelledby="top-places" className="mt-16">
              <h2 id="top-places" className="display max-w-[68ch] scroll-mt-28 text-[clamp(2rem,3.2vw,2.75rem)] leading-[1.1]">
                Top {g.topPlaces.length} places to visit in {g.name}
              </h2>
              <ol className="mt-8 border-t border-ink/15">
                {g.topPlaces.map((t, i) => (
                  <li key={t.name} className="grid gap-6 border-b border-ink/12 py-8 md:grid-cols-[minmax(0,1fr)_14rem] md:gap-10">
                    <div className="flex gap-5">
                      <span className="display w-12 shrink-0 text-5xl leading-none text-ochre tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                      <div className="min-w-0">
                        <p className="label text-smoke">{t.kind}</p>
                        <h3 className="mt-1.5 font-display text-3xl leading-tight">{t.name}</h3>
                        <p className="mt-3 leading-relaxed text-ink-2">
                          <RichText text={t.line} />
                        </p>
                        <p className="label mt-4 text-smoke">
                          Allow {t.time}
                          {t.tip ? <span className="normal-case tracking-normal"> · {t.tip}</span> : null}
                        </p>
                      </div>
                    </div>
                    {t.image ? (
                      <div className="relative aspect-[4/3] overflow-hidden bg-ink md:aspect-[4/5]">
                        <Image
                          src={t.image}
                          alt={t.imageAlt ?? t.name}
                          fill
                          sizes="(min-width:768px) 14rem, 100vw"
                          style={{ objectPosition: t.imagePosition }}
                          className="object-cover"
                        />
                      </div>
                    ) : null}
                  </li>
                ))}
              </ol>
            </section>

            {/* ---------- Quick answers ---------- */}
            <section aria-labelledby="quick-answers" className="mt-14 max-w-[68ch]">
              <h2 id="quick-answers" className="display scroll-mt-28 text-[clamp(2rem,3.2vw,2.75rem)] leading-[1.1]">
                Quick answers
              </h2>
              <dl className="mt-6 border-t border-ink/15">
                {g.questions.map((f) => (
                  <div key={f.q} className="border-b border-ink/12 py-6">
                    <dt className="font-display text-2xl leading-snug">{f.q}</dt>
                    <dd className="mt-3 leading-relaxed text-ink-2">
                      <RichText text={f.a} />
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            {/* ---------- The full guide ---------- */}
            <div className="mt-14 max-w-[68ch] border-t border-ink/15 pt-12">
              {g.body.map((b, i) => (
                <BlockView key={i} b={b} first={i === firstP} />
              ))}
            </div>

            {g.faqs?.length ? (
              <section aria-labelledby="faqs" className="mt-16 max-w-[68ch] border-t border-ink/15 pt-12">
                <h2 id="faqs" className="display scroll-mt-28 text-[clamp(2rem,3.2vw,2.75rem)] leading-[1.1]">
                  More questions people ask
                </h2>
                <dl className="mt-8">
                  {g.faqs.map((f) => (
                    <div key={f.q} className="border-b border-ink/12 py-6">
                      <dt className="display text-2xl leading-snug">{f.q}</dt>
                      <dd className="mt-3 leading-relaxed text-ink-2">{f.a}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ) : null}

            <section aria-label="About this guide" className="mt-16 max-w-[68ch] border-y border-ink/15 py-8">
              <p className="label text-ochre">About this guide</p>
              <p className="mt-3 leading-relaxed text-ink-2">
                Written by the {site.name} team, a heritage travel company. We check facts against official and published
                sources, listed below, and revise guides when timings, prices or dates change. Last updated {formatDate(g.updated ?? g.published)}.
              </p>
              <p className="mt-3 text-sm text-smoke">
                Spotted something out of date?{" "}
                <a href={`mailto:${site.email}?subject=${encodeURIComponent(`Travel guide: ${g.name}`)}`} className="text-ochre underline underline-offset-4">
                  Tell us
                </a>
                .
              </p>
            </section>
            <section aria-label="Sources" className="mt-10 max-w-[68ch]">
              <p className="label text-smoke">Sources</p>
              <ul className="mt-3 space-y-1.5 text-sm">
                {g.sources.map((c) => (
                  <li key={c.url}>
                    <a href={c.url} target="_blank" rel="noopener" className="text-ink-2 underline underline-offset-4 hover:text-ochre">
                      {c.name}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </article>

      {/* ---------- Travel there, and read more ---------- */}
      {tours.length || stories.length || others.length ? (
        <section className="bg-ink py-20 text-bone md:py-28">
          <div className="wrap grid gap-14 lg:grid-cols-2">
            {tours.length ? (
              <div>
                <p className="label text-bone/55">Travel with {site.name}</p>
                <h2 className="display mt-4 text-4xl md:text-5xl">
                  Journeys to {dest?.name ?? g.name}
                </h2>
                <ul className="mt-8 divide-y divide-bone/15 border-y border-bone/15">
                  {tours.map((t) => (
                    <li key={t.slug}>
                      <Link href={tripHref(t)} className="group flex items-start justify-between gap-6 py-5">
                        <span>
                          <span className="font-display text-2xl group-hover:text-ochre-lit">{t.name}</span>
                          <span className="mt-1 block text-bone/65">{t.summary}</span>
                        </span>
                        <ArrowUpRight aria-hidden className="mt-2 size-4 shrink-0" />
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="mt-8">
                  <Btn href="/plan" variant="light">
                    Plan a journey
                  </Btn>
                </div>
              </div>
            ) : null}
            {stories.length || others.length ? (
              <div>
                <p className="label text-bone/55">Read next</p>
                <ul className="mt-6 space-y-5">
                  {stories.map((p) => (
                    <li key={p!.slug}>
                      <Link href={`/journal/${p!.slug}`} className="ul font-display text-2xl">
                        {p!.title}
                      </Link>
                    </li>
                  ))}
                  {others.map((o) => (
                    <li key={o.slug}>
                      <Link href={`/travel-guides/${o.slug}`} className="ul font-display text-2xl">
                        {o.name} travel guide
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}
    </>
  );
}

