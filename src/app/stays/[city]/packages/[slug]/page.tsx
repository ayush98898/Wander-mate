import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { BookingPanel } from "@/components/stays/booking-panel";
import { SampleNotice, StaysBand, Tag } from "@/components/stays/ui";
import { packageBySlug } from "@/lib/stays/catalog";
import { formatINR, isYmd } from "@/lib/stays/money";
import { abs, breadcrumbs, JsonLd, ORG_ID, pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ city: string; slug: string }>; searchParams: Promise<Record<string, string | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city, slug } = await params;
  const p = await packageBySlug(city, slug);
  if (!p) return {};
  return pageMeta({
    title: p.seo_title ?? p.name,
    description: p.seo_description ?? `${p.tagline}. ${p.description}`,
    path: `/stays/${p.city_slug}/packages/${p.slug}`,
    image: p.media.find((m) => m.type === "image")?.src,
  });
}

export default async function PackagePage({ params, searchParams }: Props) {
  await connection();
  const { city, slug } = await params;
  const sp = await searchParams;
  const p = await packageBySlug(city, slug);
  if (!p) notFound();
  const img = p.media.find((m) => m.type === "image");
  const url = abs(`/stays/${p.city_slug}/packages/${p.slug}`);

  return (
    <>
      <JsonLd
        data={[
          breadcrumbs([
            ["Curated Stays", "/stays"],
            ["Packages", `/stays/${p.city_slug}`],
            [p.name, `/stays/${p.city_slug}/packages/${p.slug}`],
          ]),
          {
            "@context": "https://schema.org",
            "@type": "Product",
            name: p.name,
            description: p.description,
            url,
            image: img ? abs(img.src) : undefined,
            brand: { "@id": ORG_ID },
            ...(p.from_price_couple
              ? {
                  offers: {
                    "@type": "Offer",
                    price: (p.from_price_couple / 100).toFixed(0),
                    priceCurrency: "INR",
                    availability: "https://schema.org/InStock",
                    url,
                    seller: { "@id": ORG_ID },
                  },
                }
              : {}),
          },
        ]}
      />
      <StaysBand label={`Stay package · ${p.nights} night${p.nights > 1 ? "s" : ""}`} title={p.name} intro={p.tagline}>
        <div className="mt-6 flex flex-wrap gap-2">
          {p.festival ? <Tag tone="solid">Festival edition</Tag> : null}
          {p.from_price_couple ? <Tag>From {formatINR(p.from_price_couple)} for two, taxes included</Tag> : null}
        </div>
      </StaysBand>
      {p.sample_data ? <SampleNotice /> : null}
      {img ? (
        <div className="relative aspect-[21/9] max-h-[60svh] w-full bg-ink">
          <Image src={img.src} alt={img.alt} fill priority sizes="100vw" className="object-cover" />
        </div>
      ) : null}

      <div className="wrap grid gap-14 py-14 md:py-20 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        <div className="space-y-14">
          <p className="text-lg leading-relaxed text-ink-2">{p.description}</p>
          <p className="text-sm">
            You stay at{" "}
            <Link href={`/stays/${p.city_slug}/${p.property_slug}`} className="ul">
              {p.property_name}
            </Link>{" "}
            in a {p.room.name}.
          </p>

          <section>
            <h2 className="display text-4xl md:text-5xl">Day by day</h2>
            <ol className="mt-8 space-y-8">
              {p.itinerary.map((d) => (
                <li key={d.day} className="grid grid-cols-[4rem_1fr] gap-4">
                  <span className="label text-ochre">Day {d.day}</span>
                  <div>
                    <h3 className="display text-2xl">{d.title}</h3>
                    <p className="mt-2 text-ink-2">{d.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="grid gap-8 sm:grid-cols-2">
            <div>
              <h2 className="display text-3xl">Included</h2>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-ink-2">
                {p.inclusions.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="display text-3xl">Not included</h2>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-ink-2">
                {p.exclusions.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          </section>

          <section>
            <h2 className="display text-3xl">Cancellation</h2>
            <p className="mt-4 text-ink-2">{p.policy.summary}</p>
          </section>
        </div>

        <aside aria-label="Book this package" className="lg:sticky lg:top-24 lg:self-start">
          <BookingPanel
            citySlug={p.city_slug}
            pkg={{ slug: p.slug, nights: p.nights }}
            rooms={[
              {
                id: "pkg",
                name: p.room.name,
                max_adults: p.room.max_adults,
                max_children: p.room.max_children,
                max_occupancy: p.room.max_occupancy,
                plans: [{ id: p.room_rate_plan_id, name: "Package", meal_plan: "package", payment_rule: "full", advance_bps: null, policy: p.policy }],
              },
            ]}
            initial={{ checkIn: isYmd(sp.checkIn) ? sp.checkIn : undefined, checkOut: undefined }}
          />
        </aside>
      </div>
    </>
  );
}
