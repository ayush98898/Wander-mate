import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Reveal } from "@/components/site/reveal";
import { Btn } from "@/components/site/ui";
import { site } from "@/lib/content";
import { livePosts, type Post } from "@/lib/journal";
import { packages } from "@/lib/packages";
import { abs, breadcrumbs, JsonLd, ORG_ID, pageMeta } from "@/lib/seo";

/**
 * The Varanasi hub: one page that answers the questions people ask about Varanasi,
 * each in a short, self-contained answer taken from the guide that covers it in depth,
 * so search and AI answer engines find one clear, citable source for the whole city.
 */
export const metadata = pageMeta({
  title: "Varanasi Travel Guide: Best Time, Ghats, Aarti, Stays",
  absolute: true,
  description:
    "Everything to know before visiting Varanasi (Kashi, Banaras): best time, how many days, how to reach, where to stay, Ganga Aarti timings, ghats, temples and food.",
  path: "/varanasi-travel-guide",
});

// Answers come from the live guides; refresh hourly so new ones appear on their date.
export const revalidate = 3600;

/** The questions, in the order a first-time visitor asks them, and the guide that answers each. */
const QUESTIONS: [string, string][] = [
  ["When is the best time to visit Varanasi?", "best-time-to-visit-varanasi"],
  ["How many days do you need in Varanasi?", "how-many-days-in-varanasi"],
  ["How do you reach Varanasi?", "how-to-reach-varanasi"],
  ["Where should you stay in Varanasi?", "where-to-stay-in-varanasi"],
  ["What time is the Ganga Aarti in Varanasi?", "ganga-aarti-timings-varanasi"],
  ["What are the ghats of Varanasi?", "varanasi-ghats-guide"],
  ["Is a sunrise boat ride in Varanasi worth it?", "varanasi-sunrise-boat-ride-guide"],
  ["How do you visit Kashi Vishwanath Temple?", "kashi-vishwanath-darshan-guide"],
  ["What should you know before visiting Manikarnika Ghat?", "manikarnika-ghat-what-to-know"],
  ["What are the dos and don'ts in Varanasi?", "varanasi-dos-and-donts-first-time"],
  ["What is Varanasi like in winter?", "varanasi-in-winter"],
  ["What should you eat in Varanasi?", "varanasi-street-food-guide"],
  ["How do you buy a genuine Banarasi silk saree?", "buying-banarasi-silk-saree-varanasi"],
  ["Why is Varanasi also called Kashi and Banaras?", "kashi-banaras-varanasi-names-explained"],
  ["How do you visit Sarnath from Varanasi?", "sarnath-from-varanasi"],
  ["Can you visit Prayagraj from Varanasi?", "prayagraj-sangam-from-varanasi"],
];

const AT_A_GLANCE: [string, string][] = [
  ["Also called", "Kashi, Banaras, Benares"],
  ["State", "Uttar Pradesh, India"],
  ["River", "The Ganga, along about 84 ghats"],
  ["Best time", "October to March"],
  ["Time needed", "Two to three full days"],
  ["Airport", "Lal Bahadur Shastri, about 26 km from the ghats"],
];

/** Strip the light markdown (**bold**, [text](/path)) used in guide text. */
const plain = (s: string) => s.replace(/\*\*(.+?)\*\*/g, "$1").replace(/\[(.+?)\]\((.+?)\)/g, "$1");

export default function VaranasiGuidePage() {
  const live = livePosts();
  const bySlug = new Map(live.map((p) => [p.slug, p]));
  const answers = QUESTIONS.flatMap(([q, slug]) => {
    const post = bySlug.get(slug);
    return post?.answer ? [{ q, post, a: plain(post.answer) }] : [];
  });
  const listed = new Set(answers.map((x) => x.post.slug));
  const more = live.filter((p) => p.destination === "kashi" && p.index !== false && !listed.has(p.slug));
  const updated = answers
    .map((x) => x.post.updated ?? x.post.published ?? "")
    .sort()
    .at(-1);

  const url = abs("/varanasi-travel-guide");
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      "@id": `${url}#article`,
      headline: "Varanasi Travel Guide",
      description: metadata.description,
      url,
      image: abs("/images/hero-ghats.jpg"),
      author: { "@id": ORG_ID },
      publisher: { "@id": ORG_ID },
      ...(updated && { dateModified: updated }),
      about: { "@type": "City", name: "Varanasi", alternateName: ["Kashi", "Banaras", "Benares"], containedInPlace: { "@type": "State", name: "Uttar Pradesh" } },
      hasPart: answers.map(({ post }) => ({ "@type": "Article", headline: post.title, url: abs(`/journal/${post.slug}`) })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: answers.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
    breadcrumbs([["Varanasi travel guide", "/varanasi-travel-guide"]]),
  ];

  return (
    <>
      <JsonLd data={schema} />

      {/* ---------- Hero ---------- */}
      <section className="relative isolate flex min-h-[82svh] flex-col justify-end overflow-hidden text-bone">
        <Image
          src="/images/hero-ghats.jpg"
          alt="The ghats of Varanasi along the Ganga, with temples and old palaces above the stone steps and boats on the river"
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/35 to-black/40" />
        <div className="wrap pt-36 pb-12 md:pb-16">
          <p className="label text-bone/75">
            Varanasi · Kashi · Banaras{updated && ` · Updated ${new Date(updated).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}`}
          </p>
          <h1 className="display mt-6 max-w-5xl text-[clamp(3rem,8vw,7rem)] leading-[0.95]">Varanasi travel guide</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-bone/85">
            Varanasi, also called Kashi and Banaras, is one of the oldest living cities in the world, on the west bank of the
            Ganga in Uttar Pradesh. Here is what to know before you go, answered by {site.name}, a heritage travel company
            based in the city.
          </p>
        </div>
      </section>

      {/* ---------- At a glance ---------- */}
      <section className="pt-20 md:pt-28">
        <div className="wrap">
          <Reveal>
            <h2 className="display text-4xl md:text-6xl">
              Varanasi <em>at a glance</em>
            </h2>
            <dl className="mt-10 grid gap-px bg-ink/15 sm:grid-cols-2 lg:grid-cols-3">
              {AT_A_GLANCE.map(([k, v]) => (
                <div key={k} className="bg-bone p-6">
                  <dt className="label text-smoke">{k}</dt>
                  <dd className="mt-2 font-display text-2xl">{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* ---------- Questions and answers ---------- */}
      <section className="py-20 md:py-28">
        <div className="wrap">
          <h2 className="display text-4xl md:text-6xl">
            Your questions, <em>answered</em>
          </h2>
          <div className="mt-12 divide-y divide-ink/15 border-y border-ink/15">
            {answers.map(({ q, a, post }) => (
              <Reveal key={post.slug} className="grid gap-4 py-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
                <h3 className="font-display text-2xl leading-snug md:text-3xl">{q}</h3>
                <div>
                  <p className="text-lg leading-relaxed text-ink-2">{a}</p>
                  <Link href={`/journal/${post.slug}`} className="group label mt-5 inline-flex items-center gap-2 text-ochre">
                    Read the full guide: {post.title}
                    <ArrowUpRight aria-hidden className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Tours ---------- */}
      <section className="bg-ink py-20 text-bone md:py-28">
        <div className="wrap">
          <h2 className="display text-4xl md:text-6xl">
            Varanasi tours with <em>{site.name}</em>
          </h2>
          <p className="mt-6 max-w-2xl text-bone/75">
            Our own team runs these journeys in Varanasi, with local guides, boatmen and priests we have known for years.
          </p>
          <ul className="mt-12 grid gap-px bg-bone/15 md:grid-cols-2 lg:grid-cols-3">
            {packages.map((p) => (
              <li key={p.slug} className="bg-ink">
                <Link href={`/packages/${p.slug}`} className="group block p-6">
                  <p className="label text-bone/55">{p.length}</p>
                  <p className="mt-2 font-display text-3xl group-hover:text-ochre-lit">{p.name}</p>
                  <p className="mt-3 text-bone/70">{p.seo.description}</p>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-12">
            <Btn href="/plan" variant="light">Plan your Varanasi journey</Btn>
          </div>
        </div>
      </section>

      {/* ---------- More guides ---------- */}
      {more.length > 0 && (
        <section className="py-20 md:py-28">
          <div className="wrap">
            <h2 className="display text-4xl md:text-6xl">
              More from <em>Kashi</em>
            </h2>
            <ul className="mt-10 grid gap-x-12 gap-y-6 md:grid-cols-2">
              {more.map((p: Post) => (
                <li key={p.slug}>
                  <Link href={`/journal/${p.slug}`} className="ul font-display text-2xl">
                    {p.title}
                  </Link>
                  <p className="mt-1 text-ink-2">{p.excerpt}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
