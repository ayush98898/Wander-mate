import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { JournalBrowser } from "@/components/journal/journal-browser";
import { Rise } from "@/components/site/lux/effects";
import { SectionHead } from "@/components/site/lux/section-head";
import { glossary, livePosts, readTime } from "@/lib/journal";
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


export default function JournalPage() {
  const posts = livePosts();
  const featured = posts[0];
  const places = new Set(posts.map((p) => p.place)).size;
  const cards = posts.slice(1).map((p) => ({
  slug: p.slug,
  title: p.title,
  excerpt: p.excerpt,
  category: p.category,
  region: p.region,
  place: p.place,
  image: p.image,
  imageAlt: p.imageAlt,
  imagePosition: p.imagePosition,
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
      {/* ---------- Featured story ---------- */}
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
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/55 via-black/25 to-black/75" />
        <div className="wrap flex flex-col items-center pt-32 pb-16 text-center">
          <p className="label text-bone/80">
            The Journal · {featured.category} · {featured.place}
          </p>
          <span aria-hidden className="mt-5 block h-px w-16 bg-gold" />
          <h1 className="display mt-6 max-w-4xl text-[2.7rem] leading-[1.02] md:text-[5.2rem] md:leading-[0.98]">{featured.title}</h1>
          <p className="mt-6 max-w-xl text-[0.95rem] leading-relaxed text-bone/80 md:text-lg">{featured.excerpt}</p>
          <Link
            href={`/journal/${featured.slug}`}
            className="label mt-9 inline-flex h-12 items-center justify-center bg-bone px-8 text-ink transition-colors hover:bg-ivory"
          >
            Read the story · {readTime(featured)}
          </Link>
        </div>
      </section>

      {/* ---------- All stories ---------- */}
      <section className="bg-ivory py-16 md:py-28">
        <div className="wrap">
          <SectionHead
            kicker={`The Journal · ${posts.length} stories · ${places} places`}
            lines={["Stories from the road"]}
            sub="Heritage, culture and the traditions of the world, introduced by the people who travel them. Read about a place before you go, or instead of going."
          />
          <JournalBrowser cards={cards} />
        </div>
      </section>

      {/* ---------- Words to know ---------- */}
      <section className="bg-ink py-16 text-bone md:py-28">
        <div className="wrap">
          <SectionHead kicker="Words to know" lines={["A small glossary", "of the sacred"]} sub="Words you will meet in our stories and on the road, each from the tradition that gave it." light />
          <dl className="grid gap-px bg-bone/12 sm:grid-cols-2 lg:grid-cols-4">
            {glossary.map((g, i) => (
              <Rise key={g.word} delay={(i % 4) * 0.05} className="bg-ink p-7 md:p-8">
                <dt>
                  <span className="display block text-4xl text-gold">{g.word}</span>
                  <span className="label mt-2 block text-bone/50">{g.lang}</span>
                </dt>
                <dd className="mt-5 text-[0.95rem] leading-relaxed text-bone/75">{g.meaning}</dd>
              </Rise>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
