import type { TourItinerary } from "@/lib/tours/types";

/**
 * The detailed layer over a tour's days: travel lines (by day number) and extra
 * points for its moments (by moment title), added after the first point.
 */
export type TourDetail = {
  travel?: Record<number, string>;
  add?: Record<string, string[]>;
};

export function withDetail(t: TourItinerary, d?: TourDetail): TourItinerary {
  if (!d) return t;
  const used = new Set<string>();
  const out = {
    ...t,
    days: t.days.map((day) => ({
      ...day,
      travel: d.travel?.[day.n] ?? day.travel,
      moments: day.moments.map((mo) => {
        const extra = d.add?.[mo.title];
        if (!extra) return mo;
        used.add(mo.title);
        return { ...mo, points: [...mo.points, ...extra] };
      }),
    })),
  };
  const unused = Object.keys(d.add ?? {}).filter((k) => !used.has(k));
  if (unused.length) throw new Error(`Detail for ${t.slug} names moments it does not have: ${unused.join("; ")}`);
  return out;
}
