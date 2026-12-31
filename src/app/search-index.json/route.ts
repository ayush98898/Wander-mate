import { allTrips, destinations, tripHref } from "@/lib/destinations";
import { livePosts } from "@/lib/journal";
import { liveTravelGuides } from "@/lib/travel-guides";
import { signatureRoutes } from "@/lib/tours/routes";

// Built at deploy time; each new guide or story is a new deploy.
export const dynamic = "force-static";

export type SearchItem = {
  /** d destination · j journey · g travel guide · s Journal story */
  k: "d" | "j" | "g" | "s";
  title: string;
  sub: string;
  href: string;
  img?: string;
  /** Extra words to match: places, country, state, category. */
  terms: string;
};

/** A small index of everything worth finding, fetched by the search overlay when it first opens. */
export function GET() {
  const items: SearchItem[] = [
    ...destinations.map((d) => ({
      k: "d" as const,
      title: d.name,
      sub: d.group === "india" ? d.places.slice(0, 3).join(" · ") : d.country,
      href: `/destinations/${d.slug}`,
      img: d.image,
      terms: [d.country, d.hub, ...d.places, d.line].join(" "),
    })),
    ...allTrips.map((t) => ({
      k: "j" as const,
      title: t.name,
      sub: `${t.destination.name} · ${t.duration}`,
      href: tripHref(t),
      img: t.image ?? t.destination.image,
      terms: [t.destination.name, t.destination.country, ...t.destination.places, t.summary, t.format === "Solo Series" ? "small group" : t.format, ...t.feelings].join(" "),
    })),
    ...signatureRoutes.map(({ trip: t, meta }) => ({
      k: "j" as const,
      title: t.name,
      sub: `Signature route · ${t.duration}`,
      href: `/journeys/${t.slug}`,
      img: t.image,
      terms: [meta.area, meta.country, meta.theme, ...t.destination.places, t.summary, ...t.highlights, "circuit route yatra"].join(" "),
    })),
    {
      k: "g" as const,
      title: "Varanasi travel guide",
      sub: "Uttar Pradesh",
      href: "/varanasi-travel-guide",
      img: "/images/journal/kashi-ghat-palaces.jpg",
      terms: "Varanasi Kashi Banaras Ganga ghats Aarti Uttar Pradesh",
    },
    ...liveTravelGuides().map((g) => ({
      k: "g" as const,
      title: `${g.name} travel guide`,
      sub: g.state,
      href: `/travel-guides/${g.slug}`,
      img: g.image,
      terms: [g.name, g.state, g.seo.description].join(" "),
    })),
    ...livePosts()
      .filter((p) => p.index !== false)
      .map((p) => ({
        k: "s" as const,
        title: p.title,
        sub: `${p.category} · ${p.place}`,
        href: `/journal/${p.slug}`,
        img: p.image,
        terms: [p.place, p.category, p.region, p.excerpt].join(" "),
      })),
  ];
  return Response.json(items, { headers: { "Cache-Control": "public, max-age=3600" } });
}
