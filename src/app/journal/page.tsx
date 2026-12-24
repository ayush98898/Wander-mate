import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { JournalBrowser } from "@/components/journal/journal-browser";
import { GoldRule, Rise } from "@/components/site/lux/effects";
import { PhotoCard } from "@/components/site/lux/photo-card";
import { Rail } from "@/components/site/lux/rail";
import { MoreLink, SectionHead } from "@/components/site/lux/section-head";
import { glossary, livePosts, readTime, type Post } from "@/lib/journal";
import { abs, breadcrumbs, JsonLd, ORG_ID, pageMeta } from "@/lib/seo";

const meta = pageMeta({
  title: "The Journal — Heritage, Rituals & Festivals",
  description:
    "Stories of heritage, culture and tradition from India and the world — from the Ganga Aarti and Dev Deepawali to the gates of Fushimi Inari.",
  path: "/journal",
});
export const metadata: Metadata = {
  ...meta,
  alternates: { ...meta.alternates, types: { "application/rss+xml": [{ url: "/journal/feed.xml", title: "The WanderMate Journal" }] } },
};


/** Better listing photographs for a few stories, used on this page only. */
const covers: Record<string, string> = {
  "/images/journal/bali-tirta-empul-spouts.jpg": "/images/journal/bali-tirta-empul-melukat.jpg",
};
const cover = (p: Post) => covers[p.image] ?? p.image;

/** The first sentence of a standfirst: enough for a cover, never a paragraph. */
const firstSentence = (s: string) => s.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? s;

function Row({ id, kicker, title, line, posts, more }: { id: string; kicker: string; title: string; line: string; posts: Post[]; more?: { href: string; label: string } }) {
  if (!posts.length) return null;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28 border-t border-ink/10 py-14 first:border-t-0 md:py-20">
      <Rise className="mb-8 flex flex-col gap-3 md:mb-10 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="label text-gold">{kicker}</p>
          <h2 id={`${id}-title`} className="display mt-3 text-[2.2rem] leading-[1.04] text-ink md:text-[3.4rem]">
            {title}
          </h2>
          <p className="mt-3 text-[0.95rem] text-smoke">{line}</p>
        </div>
        {more ? (
          <Link href={more.href} className="label group relative inline-flex min-h-11 shrink-0 cursor-pointer items-center self-start pb-1 text-ink md:self-auto">
            {more.label}
            <span aria-hidden className="absolute inset-x-0 bottom-1 h-px origin-left bg-gold transition-transform duration-500 group-hover:scale-x-50" />
          </Link>
        ) : null}
      </Rise>
      <Rail label={title}>
        {posts.map((p) => (
          <li key={p.slug} className="w-[72%] shrink-0 snap-start sm:w-[44%] md:w-[30%] lg:w-[23%]">
            <PhotoCard
              href={`/journal/${p.slug}`}
              image={cover(p)}
              alt={p.imageAlt}
              position={covers[p.image] ? undefined : p.imagePosition}
              kicker={p.place}
              title={p.title}
              line={p.excerpt}
              meta={readTime(p)}
              cursor="Read"
              sizes="(min-width:1024px) 23vw, (min-width:768px) 30vw, 72vw"
            />
          </li>
        ))}
      </Rail>
    </section>
  );
}

export default function JournalPage() {
  const posts = livePosts();
  const stories = posts.filter((p) => p.category !== "Guides");
  const guides = posts.filter((p) => p.category === "Guides" && p.index !== false);
  const featured = stories[0] ?? posts[0];
  const rest = stories.filter((p) => p.slug !== featured.slug);
  const festivals = rest.filter((p) => p.category === "Festivals");
  const heritage = rest.filter((p) => p.category === "Heritage");
  const traditions = rest.filter((p) => p.category === "Tradition" || p.category === "Culture" || p.category === "Notes from WanderMate");
  // A line from one of our own stories, set large between the rows.
  const quoted = stories
    .flatMap((p) => p.body.flatMap((b) => (b.t === "quote" && !b.cite && b.text.length >= 60 && b.text.length <= 170 ? [{ p, text: b.text }] : [])))
    .at(0);

  // Stories first, then the practical guides.
  const cards = [...stories, ...guides].map((p) => ({
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    category: p.category,
    region: p.region,
    place: p.place,
    image: cover(p),
    imageAlt: p.imageAlt,
    imagePosition: covers[p.image] ? undefined : p.imagePosition,
    read: readTime(p),
  }));
  const blog = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "The WanderMate Journal",
    url: abs("/journal"),
    publisher: { "@id": ORG_ID },
    blogPost: posts.map((p) => ({
      "@type": "BlogPosting",
      headline: p.title,
      url: abs(`/journal/${p.slug}`),
      image: abs(p.image),
      ...(p.published && { datePublished: p.published }),
    })),
  };
  return (
    <>
      <JsonLd data={[blog, breadcrumbs([["Journal", "/journal"]])]} />

      {/* ---------- Cover story ---------- */}
      <section className="grain relative isolate flex min-h-[86svh] items-center overflow-hidden text-bone md:min-h-svh">
        <Image
          src={featured.image}
          alt={featured.imageAlt}
          fill
          priority
          sizes="100vw"
          style={{ objectPosition: featured.imagePosition }}
          className="animate-kenburns -z-20 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/55 via-black/35 to-black/80" />
        <div className="wrap flex flex-col items-center pt-32 pb-16 text-center">
          <p className="label text-bone/80">The Journal · Cover story</p>
          <span aria-hidden className="mt-5 block h-px w-16 bg-gold" />
          <h1 className="display mt-6 max-w-4xl text-[2.8rem] leading-[1.02] md:text-[5.4rem] md:leading-[0.98]">{featured.title}</h1>
          <p className="mt-6 max-w-xl text-[0.98rem] leading-relaxed text-bone/85 md:text-lg">{firstSentence(featured.excerpt)}</p>
          <Link href={`/journal/${featured.slug}`} className="label mt-9 inline-flex h-12 items-center justify-center bg-bone px-8 text-ink transition-colors hover:bg-ivory">
            Read the story
          </Link>
          <p className="label mt-5 text-bone/60">
            {featured.place} · {readTime(featured)}
          </p>
        </div>
      </section>

      {/* ---------- Themes ---------- */}
      <div className="bg-ivory">
        <div className="wrap">
          <SectionHead kicker="The Journal" lines={["Stories from the road"]} sub="Heritage, festivals and the traditions of the world, introduced by the people who travel them." className="mt-16 md:mt-24" />
          <Row id="festivals" kicker="Festivals" title="The days a place is most itself" line="Lights, colour and ritual, and how to be there." posts={festivals} />
          {quoted ? (
            <figure className="border-t border-ink/10 py-16 text-center md:py-24">
              <GoldRule className="mx-auto" />
              <blockquote className="display mx-auto mt-8 max-w-4xl text-[1.9rem] leading-[1.2] text-ink md:text-[3rem]">&ldquo;{quoted.text}&rdquo;</blockquote>
              <figcaption className="label mt-6 text-smoke">
                From{" "}
                <Link href={`/journal/${quoted.p.slug}`} className="text-gold hover:text-ink">
                  {quoted.p.title}
                </Link>
              </figcaption>
            </figure>
          ) : null}
          <Row id="heritage" kicker="Heritage" title="Wonders, and the stories behind them" line="Temples, tombs and cities, told properly." posts={heritage} />
          <Row id="traditions" kicker="Traditions & culture" title="Living traditions" line="The people and practices that keep a place alive." posts={traditions} />
        </div>
      </div>

      {/* ---------- Practical guides ---------- */}
      <section className="border-t border-ink/10 bg-bone">
        <div className="wrap">
          <Row
            id="guides"
            kicker="Practical guides"
            title="Before you go"
            line="Tickets, timings and the best way to see each place."
            posts={guides.slice(0, 10)}
            more={{ href: "/travel-guides", label: "All travel guides" }}
          />
        </div>
      </section>

      {/* ---------- Words to know ---------- */}
      <section className="border-t border-ink/10 bg-ivory py-16 md:py-24">
        <div className="wrap">
          <SectionHead kicker="Words to know" lines={["A small glossary", "of the sacred"]} sub="Words you will meet in our stories and on the road, each from the tradition that gave it." />
          <Rail label="Words to know">
            {glossary.map((g) => (
              <li key={g.word} className="w-[68%] shrink-0 snap-start sm:w-[40%] md:w-[28%] lg:w-[22%]">
                <div className="h-full border-t border-gold/60 pt-6">
                  <p className="display text-[2.4rem] leading-none text-ink">{g.word}</p>
                  <p className="label mt-3 text-gold">{g.lang}</p>
                  <p className="mt-4 text-[0.95rem] leading-relaxed text-smoke">{g.meaning}</p>
                </div>
              </li>
            ))}
          </Rail>
        </div>
      </section>

      {/* ---------- Every story ---------- */}
      <section id="all" className="scroll-mt-20 border-t border-ink/10 bg-bone py-16 md:py-28">
        <div className="wrap">
          <SectionHead kicker="The archive" lines={["Every story"]} sub="Filter by theme, or by India and the world." />
          <JournalBrowser cards={cards} />
          <MoreLink href="/plan">Read it here, then come and stand in it</MoreLink>
        </div>
      </section>
    </>
  );
}
