import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { ShortlistButton } from "@/components/stays/shortlist";
import type { PackageCard, PropertyCard } from "@/lib/stays/catalog";
import type { StayMatch } from "@/lib/stays/discovery";
import { STAY_TYPES, TRIP_PURPOSES } from "@/lib/stays/labels";
import { formatINR } from "@/lib/stays/money";

/** Dark band that opens every Curated Stays page (the site header sits over it). */
export function StaysBand({ label, title, intro, children }: { label: string; title: ReactNode; intro?: ReactNode; children?: ReactNode }) {
  return (
    <section className="bg-ink pt-28 pb-12 text-bone md:pt-36 md:pb-16">
      <div className="wrap">
        <p className="label text-bone/70">{label}</p>
        <h1 className="display mt-5 max-w-5xl text-[2.8rem] leading-[0.95] sm:text-6xl md:text-7xl">{title}</h1>
        {intro ? <p className="mt-6 max-w-2xl text-base leading-relaxed text-bone/80 md:text-lg">{intro}</p> : null}
        {children}
      </div>
    </section>
  );
}

export function Tag({ children, tone = "line" }: { children: ReactNode; tone?: "line" | "solid" | "warn" }) {
  const cls = {
    line: "border border-current/30",
    solid: "bg-ink text-bone",
    warn: "bg-amber-100 text-amber-900",
  }[tone];
  return <span className={`label inline-flex items-center px-2.5 py-1 text-[0.65rem] ${cls}`}>{children}</span>;
}

export function SampleNotice() {
  return (
    <div role="note" className="border-b border-amber-300 bg-amber-50 text-amber-950">
      <p className="wrap py-3 text-sm">
        Sample listing for testing. The hotel, prices and photos are placeholders and can&apos;t be booked on the live site.
      </p>
    </div>
  );
}

export function PropertyCardView({ p, query = "", match }: { p: PropertyCard; query?: string; match?: StayMatch | null }) {
  const img = p.media.find((m) => m.type === "image");
  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[4/3] overflow-hidden bg-stone">
        {img ? (
          <Image src={img.src} alt={img.alt} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
        ) : null}
        <div className="absolute top-3 left-3 flex gap-2">
          {p.sponsored ? <Tag tone="solid">Sponsored</Tag> : null}
          {p.sample_data ? <Tag tone="warn">Sample</Tag> : null}
        </div>
      </div>
      <div className="mt-4 flex flex-1 flex-col">
        <p className="label text-smoke">
          {STAY_TYPES[p.type]}
          {p.area ? ` · ${p.area}` : ""}
        </p>
        <h3 className="display mt-2 text-3xl">
          <Link href={`/stays/${p.city_slug}/${p.slug}${query}`} className="after:absolute after:inset-0">
            {p.name}
          </Link>
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-ink-2">{p.tagline}</p>
        {p.trip_purposes.length ? (
          <p className="mt-3 text-xs text-smoke">Good for: {p.trip_purposes.map((t) => TRIP_PURPOSES[t] ?? t).join(", ")}</p>
        ) : null}
        {match?.ok ? (
          <p className="mt-auto pt-4 text-sm">
            <strong className="font-medium">{formatINR(match.total)}</strong> for {match.nights} night{match.nights > 1 ? "s" : ""}, taxes included
            <span className="block text-xs text-smoke">
              {match.rooms > 1 ? `${match.rooms} × ` : ""}
              {match.roomName}, {match.planName} · {match.instant ? "Instant confirmation" : "On request: the hotel confirms within hours"}
            </span>
          </p>
        ) : match ? (
          <p className="mt-auto pt-4 text-sm text-ink-2">Not available for your dates. {match.reason}</p>
        ) : (
        <p className="mt-auto pt-4 text-sm">
          {p.from_price ? (
            <>
              From <strong className="font-medium">{formatINR(p.from_price)}</strong> a night, taxes included
            </>
          ) : (
            "Dates on request"
          )}
        </p>
        )}
        <div className="mt-4">
          <ShortlistButton item={{ slug: p.slug, city: p.city_slug, name: p.name }} />
        </div>
      </div>
    </article>
  );
}

export function PackageCardView({ p }: { p: PackageCard }) {
  const img = p.media.find((m) => m.type === "image");
  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[16/10] overflow-hidden bg-stone">
        {img ? <Image src={img.src} alt={img.alt} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" /> : null}
        <div className="absolute top-3 left-3 flex gap-2">
          {p.festival ? <Tag tone="solid">Festival edition</Tag> : null}
          {p.sample_data ? <Tag tone="warn">Sample</Tag> : null}
        </div>
      </div>
      <p className="label mt-4 text-smoke">
        {p.nights} night{p.nights > 1 ? "s" : ""} · {p.property_name}
      </p>
      <h3 className="display mt-2 text-3xl">
        <Link href={`/stays/${p.city_slug}/packages/${p.slug}`} className="after:absolute after:inset-0">
          {p.name}
        </Link>
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-ink-2">{p.tagline}</p>
      <p className="mt-3 text-sm">
        {p.from_price_couple ? (
          <>
            From <strong className="font-medium">{formatINR(p.from_price_couple)}</strong> for two, taxes included
          </>
        ) : (
          "Dates on request"
        )}
      </p>
    </article>
  );
}

export const legalLinks: [string, string][] = [
  ["/stays/legal/terms", "Booking terms"],
  ["/stays/legal/cancellation", "Cancellation and refunds"],
  ["/stays/legal/payments", "Payments and pricing"],
  ["/stays/legal/privacy", "Privacy notice"],
  ["/stays/legal/cookies", "Cookies"],
  ["/stays/legal/grievance", "Grievances"],
  ["/stays/legal/contact", "Contact and company details"],
  ["/stays/legal/reviews", "Review policy"],
  ["/stays/legal/accessibility", "Accessibility"],
  ["/stays/legal/fair-practices", "Fair practices (dark patterns)"],
];

/** The Curated Stays legal strip, above the site footer on every stays page. */
export function StaysLegalStrip() {
  return (
    <nav aria-label="Curated Stays policies" className="border-t border-ink/12 bg-paper">
      <ul className="wrap flex flex-wrap gap-x-6 gap-y-2 py-6 text-xs text-smoke">
        {legalLinks.map(([href, label]) => (
          <li key={href}>
            <Link href={href} className="ul">
              {label}
            </Link>
          </li>
        ))}
        <li>
          <Link href="/stays/manage" className="ul">
            Manage a booking
          </Link>
        </li>
      </ul>
    </nav>
  );
}
