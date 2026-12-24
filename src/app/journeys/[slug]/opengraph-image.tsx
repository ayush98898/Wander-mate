import { ogContentType, ogImage, ogSize, oneLine } from "@/lib/og";
import { getJourney, journeys } from "@/lib/journeys";

// Every page is built at deploy time (each new guide is a new deploy), so no route
// needs a server function: the Vercel Hobby plan allows only 12 per deployment.
export const dynamicParams = false;

export const alt = "A WanderMate journey";
export const size = ogSize;
export const contentType = ogContentType;

export function generateStaticParams() {
  return journeys.filter((j) => !j.external && !j.page && j.slug !== "kashi-premium").map((j) => ({ slug: j.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const j = getJourney(slug)!;
  return ogImage({
    image: j.image,
    kicker: `${j.kind} · ${j.duration}`,
    title: j.name,
    line: oneLine(j.summary),
  });
}
