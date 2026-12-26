import { ogContentType, ogImage, ogSize, oneLine } from "@/lib/og";
import { getPackage, packages, splitName } from "@/lib/packages";

// Every page is built at deploy time (each new guide is a new deploy), so no route
// needs a server function: the Vercel Hobby plan allows only 12 per deployment.
export const dynamicParams = false;

export const alt = "A WanderMate journey";
export const size = ogSize;
export const contentType = ogContentType;

export function generateStaticParams() {
  return packages.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getPackage(slug)!;
  const [lead, last] = splitName(p.name);
  return ogImage({
    image: p.days[0]?.image ?? p.hero.image,
    position: p.days[0]?.position,
    kicker: `Varanasi · ${p.length}`,
    title: lead,
    italic: last,
    line: oneLine(p.tagline),
  });
}
