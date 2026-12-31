import { indiaRoutes } from "@/lib/tours/routes-india";
import { worldRoutes } from "@/lib/tours/routes-world";
import type { SignatureRoute } from "@/lib/tours/route-types";

/** Every signature route, India first. */
export const signatureRoutes: SignatureRoute[] = [...indiaRoutes, ...worldRoutes];
export const routeTrips = signatureRoutes.map((r) => r.trip);
export const getRoute = (slug: string) => signatureRoutes.find((r) => r.meta.slug === slug);
