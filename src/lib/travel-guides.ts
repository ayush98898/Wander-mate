import { travelGuideFiles } from "@/lib/travel-guides-index";
import { todayIST, type Block } from "@/lib/journal";

/**
 * City and region travel guides for India: one complete, answer-first guide per place,
 * published one a day (see src/content/travel-guides/QUEUE.md). Each lives at
 * /travel-guides/<slug> and goes live on its `published` date, like Journal guides.
 *
 * Built for search and AI answer engines: a short answer first, the key facts,
 * the questions people ask answered in a few sentences each, then the full guide.
 */
export type TravelGuide = {
  /** The place, lower-case and hyphenated, e.g. "jaipur" or "leh-ladakh". */
  slug: string;
  /** The name people search for, e.g. "Jaipur". */
  name: string;
  /** Other names, e.g. ["Pink City"]. */
  altNames?: string[];
  /** State or union territory. */
  state: string;
  published: string;
  updated?: string;
  seo: { title: string; description: string; keywords: string[] };
  /** 45–70 words: what the place is, when to go, how long, the one thing to know. */
  answer: string;
  image: string;
  imageAlt: string;
  imagePosition?: string;
  /** Six to eight key facts: best time, days needed, nearest airport, etc. */
  glance: { k: string; v: string }[];
  /** Five to seven short "don't miss" moments that make the place, one line each (may use **bold**). */
  highlights: string[];
  /**
   * The top 10 places to visit, in order of importance: name, what kind of place it is,
   * one or two sentences on why it matters, and how long to allow. A photo where we have one.
   */
  topPlaces: { name: string; kind: string; line: string; time: string; tip?: string; image?: string; imageAlt?: string; imagePosition?: string }[];
  /** Eight to twelve questions people ask, each answered in two to four sentences. */
  questions: { q: string; a: string }[];
  /** The full guide: top sights, itineraries, food, where to stay, tips (Journal blocks). */
  body: Block[];
  faqs?: { q: string; a: string }[];
  sources: { name: string; url: string }[];
  /** A WanderMate destination slug, when the place is one. */
  destination?: string;
  /** Trip slugs from that destination's `trips`. */
  tours?: string[];
  /** Related Journal guide slugs. */
  journal?: string[];
};

export const travelGuides: TravelGuide[] = [...travelGuideFiles].sort((a, b) => b.published.localeCompare(a.published));

export function liveTravelGuides(now = new Date()) {
  const today = todayIST(now);
  return travelGuides.filter((g) => g.published <= today);
}

export function getTravelGuide(slug: string) {
  return travelGuides.find((g) => g.slug === slug);
}
