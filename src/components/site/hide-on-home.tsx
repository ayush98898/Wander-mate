"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Renders its children everywhere except the homepage, the planner and Kashi Premium, which have their own invitation. */
export function HideOnHome({ children }: { children: ReactNode }) {
  const path = usePathname();
  return path === "/" || path === "/plan" || path === "/journeys/kashi-premium" ? null : <>{children}</>;
}
