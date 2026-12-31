import { existsSync } from "node:fs";
import { join } from "node:path";

import type { FeelingId } from "@/lib/content";
import { destinations, type Destination, type TripWithPlace } from "@/lib/destinations";
import { tour, type TourItinerary, type TourStop } from "@/lib/tours/types";
import type { Day } from "@/lib/premium";

/** A signature route: one journey across several places, states or countries, built around a theme. */
export type RouteMeta = {
  slug: string;
  name: string;
  region: "india" | "beyond";
  /** Read as "9 days in {area}". */
  area: string;
  country: string;
  theme: "Classic" | "Sacred" | "Heritage" | "Nature";
  summary: string;
  highlights: string[];
  feelings: FeelingId[];
  /** As destinations write it, e.g. "Oct – Mar". */
  season: string;
  /** Matches the places it passes through: India routes follow the destinations' status. */
  status: Destination["status"];
  /** File name in /images/journal, without .jpg. */
  image?: string;
  /** Destinations it passes through, for add-ons and links. */
  touches: string[];
};

export type SignatureRoute = { meta: RouteMeta; trip: TripWithPlace; tour: TourItinerary };

/** Photographs still being sourced are left out until their file exists, so no page shows a broken image. */
const have = (src?: string) => (src && existsSync(join(process.cwd(), "public", src)) ? src : undefined);

export function signatureRoute(meta: RouteMeta, intro: string, stops: TourStop[], days: Omit<Day, "n">[]): SignatureRoute {
  const t = tour(
    meta.slug,
    intro,
    stops.map((s) => ({ ...s, image: have(s.image) })),
    days.map((d) => ({ ...d, image: have(d.image) ?? "" })),
  );
  const seen = new Set<string>();
  const experiences = destinations
    .filter((d) => meta.touches.includes(d.slug))
    .flatMap((d) => d.experiences)
    .filter((e) => !seen.has(e.name) && seen.add(e.name))
    .slice(0, 6);
  const image = have(meta.image ? `/images/journal/${meta.image}.jpg` : undefined) ?? t.route.find((s) => s.image)?.image;
  const destination: Destination = {
    slug: "signature-routes",
    name: meta.area,
    country: meta.country,
    group: meta.region,
    status: meta.status,
    hub: "",
    places: stops.map((s) => s.place),
    native: "",
    script: "latin",
    coords: "",
    line: meta.summary,
    season: meta.season,
    image,
    tone: 0,
    trips: [],
    experiences,
  };
  const trip: TripWithPlace = {
    slug: meta.slug,
    name: meta.name,
    format: "Circuit",
    duration: `${t.nights}N`,
    summary: meta.summary,
    highlights: meta.highlights,
    feelings: meta.feelings,
    image,
    href: `/journeys/${meta.slug}`,
    destination,
  };
  return { meta, trip, tour: t };
}
