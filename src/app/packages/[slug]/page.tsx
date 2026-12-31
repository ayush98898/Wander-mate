import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PackageTourPage } from "@/components/tour/package-page";
import { getPost, type Post } from "@/lib/journal";
import { getPackage, packages } from "@/lib/packages";
import { abs, breadcrumbs, JsonLd, ORG_ID, pageMeta, parsePrice } from "@/lib/seo";
import { getShelf } from "@/lib/store";

// Every page is built at deploy time (each new guide is a new deploy), so no route
// needs a server function: the Vercel Hobby plan allows only 12 per deployment.
export const dynamicParams = false;

export function generateStaticParams() {
  return packages.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getPackage(slug);
  if (!p) return {};
  return pageMeta({ title: p.seo.title, absolute: true, description: p.seo.description, path: `/packages/${p.slug}` });
}

export default async function PackagePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getPackage(slug);
  if (!p) notFound();
  const shelf = getShelf(p.shop);
  const stories = (p.stories ?? []).map(getPost).filter((s): s is Post => Boolean(s));
  const url = abs(`/packages/${p.slug}`);
  const places = p.days.flatMap((d) => d.stops.filter((s) => s.icon !== "hotel" && s.icon !== "car").map((s) => ({ ...s, day: d.n })));
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "TouristTrip",
      "@id": `${url}#trip`,
      name: p.name,
      description: p.seo.description,
      url,
      image: [...new Set(p.days.map((d) => abs(d.image)))],
      touristType: p.goodFor,
      provider: { "@id": ORG_ID },
      ...(p.booking && {
        offers: p.booking.departures.map((d) => ({
          "@type": "Offer",
          ...parsePrice(p.booking!.price),
          url,
          availability: p.closed ? "https://schema.org/Discontinued" : "https://schema.org/InStock",
          description: `${d.dates} (${d.days}), ${p.booking!.per}`,
        })),
      }),
      itinerary: {
        "@type": "ItemList",
        numberOfItems: places.length,
        itemListElement: places.map((s, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: { "@type": "TouristAttraction", name: s.title, description: `Day ${s.day}: ${s.note}` },
        })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: p.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    breadcrumbs([
      ["All tours", "/journeys"],
      [p.name, `/packages/${p.slug}`],
    ]),
  ];

  return (
    <>
      <JsonLd data={schema} />
      <PackageTourPage p={p} shelf={shelf} stories={stories} />
    </>
  );
}
