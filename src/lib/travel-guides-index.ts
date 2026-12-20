/*
 * India travel guides, one file each in src/content/travel-guides.
 * This file is generated: add a guide file, then run
 *   python3 scripts/travel-guides-register.py
 */

import type { TravelGuide } from "@/lib/travel-guides";
import t_agra from "@/content/travel-guides/agra";
import t_jaipur from "@/content/travel-guides/jaipur";

export const travelGuideFiles: TravelGuide[] = [
  t_agra,
  t_jaipur,
];
