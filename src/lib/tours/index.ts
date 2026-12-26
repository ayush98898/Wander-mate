import { asiaTours } from "@/lib/tours/asia";
import { kashiTours } from "@/lib/tours/kashi";
import { indiaNorthTours } from "@/lib/tours/india-north";
import { indiaSouthEastTours } from "@/lib/tours/india-south-east";
import { indiaWestTours } from "@/lib/tours/india-west";
import { rajputanaTours } from "@/lib/tours/rajputana";
import { signatureRoutes } from "@/lib/tours/routes";
import { tourSlugs } from "@/lib/tours/slugs";
import { worldTours } from "@/lib/tours/world";
import type { TourItinerary } from "@/lib/tours/types";
import { withDetail, type TourDetail } from "@/lib/tours/detail";
import { asiaDetail } from "@/lib/tours/detail-asia";
import { kashiDetail } from "@/lib/tours/detail-kashi";
import { northDetail } from "@/lib/tours/detail-north";
import { southEastDetail } from "@/lib/tours/detail-south-east";
import { westDetail } from "@/lib/tours/detail-west";
import { routesIndiaDetail } from "@/lib/tours/detail-routes-india";
import { routesWorldDetail } from "@/lib/tours/detail-routes-world";
import { worldDetail } from "@/lib/tours/detail-world";

const details: Record<string, TourDetail> = { ...northDetail, ...westDetail, ...southEastDetail, ...kashiDetail, ...asiaDetail, ...worldDetail, ...routesIndiaDetail, ...routesWorldDetail };

const all: TourItinerary[] = [...rajputanaTours, ...indiaNorthTours, ...indiaWestTours, ...indiaSouthEastTours, ...asiaTours, ...worldTours, ...kashiTours, ...signatureRoutes.map((r) => r.tour)].map((t) => withDetail(t, details[t.slug]));

export const tours: Record<string, TourItinerary> = Object.fromEntries(all.map((t) => [t.slug, t]));

// Checked at build time: the light slug list (read by client code through tripHref)
// must match the itineraries, and every sample runs one day longer than its nights.
const missing = all.filter((t) => !tourSlugs.has(t.slug)).map((t) => t.slug);
const extra = [...tourSlugs].filter((s) => !tours[s]);
if (missing.length || extra.length) throw new Error(`tours/slugs.ts out of step: missing ${missing.join(", ")}; extra ${extra.join(", ")}`);
const uneven = all.filter((t) => t.days.length !== t.nights + 1).map((t) => `${t.slug} (${t.nights}N, ${t.days.length} days)`);
if (uneven.length) throw new Error(`Tour days do not match nights: ${uneven.join("; ")}`);
