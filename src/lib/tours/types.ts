import type { Day, Moment } from "@/lib/premium";

/** A place on the route, with the nights spent there. */
export type TourStop = { place: string; nights: number; line: string; image?: string; alt?: string };

/**
 * A sample itinerary for one trip: written from research and shown as a
 * sample, since every journey is tailored. No hotel names and no prices.
 */
export type TourItinerary = {
  slug: string;
  /** Nights in the sample shown (a trip of "7 – 9N" shows one length). */
  nights: number;
  /** One paragraph on what the journey is. */
  intro: string;
  route: TourStop[];
  days: Day[];
};

const J = (file: string) => `/images/journal/${file}.jpg`;

/** A moment of a day. Times are parts of the day, never clock times. */
export function m(time: string | undefined, title: string, ...points: string[]): Moment {
  return { time, title, points };
}

/** One day: its title, a short summary, its moments and, where we have one, a photograph from our library. */
export function day(
  title: string,
  summary: string,
  moments: Moment[],
  image?: [file: string, alt: string, position?: string],
  more?: { travel?: string; overnight?: string },
): Omit<Day, "n"> {
  return { title, summary, moments, image: image ? J(image[0]) : "", alt: image?.[1] ?? "", position: image?.[2], ...more };
}

export function stop(place: string, nights: number, line: string, image?: [file: string, alt: string]): TourStop {
  return { place, nights, line, image: image ? J(image[0]) : undefined, alt: image?.[1] };
}

export function tour(slug: string, intro: string, route: TourStop[], days: Omit<Day, "n">[]): TourItinerary {
  return {
    slug,
    intro,
    route,
    nights: route.reduce((a, s) => a + s.nights, 0),
    days: days.map((d, i) => ({ ...d, n: i + 1 })),
  };
}
