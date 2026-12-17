import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { StaySearch } from "@/components/stays/search-bar";
import { ShortlistBar } from "@/components/stays/shortlist";
import { PackageCardView, PropertyCardView, StaysBand } from "@/components/stays/ui";
import { activeCities, cityBySlug, packagesInCity, propertiesInCity } from "@/lib/stays/catalog";
import { matchStays, parseStaySearch, rankForSearch } from "@/lib/stays/discovery";
import { STAY_TYPES, TRIP_PURPOSES } from "@/lib/stays/labels";
import { isYmd } from "@/lib/stays/money";
import { abs, breadcrumbs, JsonLd, pageMeta } from "@/lib/seo";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ city: string }>; searchParams: Promise<Record<string, string | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city } = await params;
  const c = await cityBySlug(city);
  if (!c) return {};
  return pageMeta({
    title: c.seo_title ?? `Curated stays in ${c.name}`,
    description: c.seo_description ?? c.intro,
    path: `/stays/${c.slug}`,
  });
}

export default async function CityPage({ params, searchParams }: Props) {
  await connection();
  const { city } = await params;
  const sp = await searchParams;
  const c = await cityBySlug(city);
  if (!c) notFound();
  const type = sp.type && STAY_TYPES[sp.type] ? sp.type : undefined;
  const purpose = sp.purpose && TRIP_PURPOSES[sp.purpose] ? sp.purpose : undefined;
  const [listed, packages, cities] = await Promise.all([propertiesInCity(c.id, { type, purpose }), packagesInCity(c.id), activeCities()]);
  // With dates, each stay shows what this party would pay (the checkout total), bookable ones first.
  const search = parseStaySearch(sp);
  const matches = search && listed.length ? await matchStays(listed.map((s) => s.id), search) : null;
  const stays = matches ? rankForSearch(listed, matches) : listed;
  const open = matches ? stays.filter((s) => matches.get(s.id)?.ok) : stays;
  const closed = matches ? stays.filter((s) => !matches.get(s.id)?.ok) : [];

  // Carry the guest's dates and party through to the property pages.
  const carry = new URLSearchParams();
  for (const k of ["checkIn", "checkOut"] as const) if (isYmd(sp[k])) carry.set(k, sp[k]!);
  for (const k of ["adults", "children"] as const) if (sp[k] && /^\d{1,2}$/.test(sp[k]!)) carry.set(k, sp[k]!);
  const query = carry.size ? `?${carry}` : "";

  const filterHref = (key: "type" | "purpose", value?: string) => {
    const qs = new URLSearchParams(carry);
    const next = { type, purpose, [key]: value };
    if (next.type) qs.set("type", next.type);
    if (next.purpose) qs.set("purpose", next.purpose);
    return `/stays/${c.slug}${qs.size ? `?${qs}` : ""}`;
  };

  const areas = [...new Set(stays.map((s) => s.area).filter(Boolean))] as string[];

  return (
    <>
      <JsonLd
        data={[
          breadcrumbs([
            ["Curated Stays", "/stays"],
            [c.name, `/stays/${c.slug}`],
          ]),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: `Curated stays in ${c.name}`,
            itemListElement: stays.map((s, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/stays/${c.slug}/${s.slug}`), name: s.name })),
          },
          ...(c.faqs.length
            ? [
                {
                  "@context": "https://schema.org",
                  "@type": "FAQPage",
                  mainEntity: c.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
                },
              ]
            : []),
        ]}
      />
      <StaysBand label={`Curated Stays · ${c.state}`} title={<>Stay in <em>{c.name}</em></>} intro={c.intro}>
        <StaySearch
          cities={cities.map((x) => ({ slug: x.slug, name: x.name }))}
          initial={{ city: c.slug, checkIn: carry.get("checkIn") ?? "", checkOut: carry.get("checkOut") ?? "", adults: Number(carry.get("adults") ?? 2), children: Number(carry.get("children") ?? 0) }}
        />
      </StaysBand>

      <section className="py-14 md:py-20">
        <div className="wrap">
          <nav aria-label="Filter stays" className="flex flex-col gap-4 border-b border-ink/12 pb-8 md:flex-row md:gap-10">
            <FilterRow label="Stay type" current={type} options={STAY_TYPES} href={(v) => filterHref("type", v)} />
            <FilterRow label="Trip" current={purpose} options={TRIP_PURPOSES} href={(v) => filterHref("purpose", v)} />
          </nav>
          {search ? (
            <p className="mt-8 text-sm text-ink-2" aria-live="polite">
              {open.length} of {stays.length} stay{stays.length === 1 ? "" : "s"} can take {search.adults} adult{search.adults > 1 ? "s" : ""}
              {search.children ? ` and ${search.children} child${search.children > 1 ? "ren" : ""}` : ""} for your dates. Prices are the total for your stay, taxes
              included, in the Stay tier.
            </p>
          ) : null}
          {open.length ? (
            <div className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {open.map((p) => (
                <PropertyCardView key={p.id} p={p} query={query} match={matches?.get(p.id)} />
              ))}
            </div>
          ) : null}
          {closed.length ? (
            <div className="mt-16">
              <h2 className="label text-smoke">Not available for your dates</h2>
              <div className="mt-6 grid gap-x-8 gap-y-14 opacity-80 sm:grid-cols-2 lg:grid-cols-3">
                {closed.map((p) => (
                  <PropertyCardView key={p.id} p={p} query={query} match={matches?.get(p.id)} />
                ))}
              </div>
            </div>
          ) : null}
          {stays.length ? null : (
            <p className="mt-12 text-ink-2">
              No stays match those filters. <Link href={`/stays/${c.slug}${query}`} className="ul">Show all stays</Link>
            </p>
          )}
        </div>
      </section>

      <ShortlistBar query={query} />

      {areas.length ? (
        <section className="bg-paper py-16 md:py-24">
          <div className="wrap grid gap-12 md:grid-cols-[1fr_1.4fr]">
            <div>
              <h2 className="display text-5xl">By ghat and area</h2>
              <p className="mt-4 text-ink-2">Where each stay sits along the river. Walking times to the ghats and temples are on every stay&apos;s page.</p>
            </div>
            <ul className="divide-y divide-ink/12 border-y border-ink/12">
              {areas.map((a) => (
                <li key={a} className="py-4">
                  <p className="label text-smoke">{a}</p>
                  <ul className="mt-2 space-y-1">
                    {stays
                      .filter((s) => s.area === a)
                      .map((s) => (
                        <li key={s.id}>
                          <Link href={`/stays/${c.slug}/${s.slug}${query}`} className="ul display text-2xl">
                            {s.name}
                          </Link>
                        </li>
                      ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {packages.length ? (
        <section className="py-16 md:py-24">
          <div className="wrap">
            <h2 className="display text-5xl">Stay packages in {c.name}</h2>
            <div className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-2">
              {packages.map((p) => (
                <PackageCardView key={p.id} p={p} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {c.area_guide.length || c.faqs.length ? (
        <section className="border-t border-ink/12 py-16 md:py-24">
          <div className="wrap grid gap-14 md:grid-cols-2">
            {c.area_guide.length ? (
              <div>
                <h2 className="display text-4xl">Where to stay in {c.name}</h2>
                {c.area_guide.map((g) => (
                  <div key={g.title} className="mt-8">
                    <h3 className="text-lg font-medium">{g.title}</h3>
                    <p className="mt-2 leading-relaxed text-ink-2">{g.body}</p>
                  </div>
                ))}
              </div>
            ) : null}
            {c.faqs.length ? (
              <div>
                <h2 className="display text-4xl">Questions</h2>
                {c.faqs.map((f) => (
                  <details key={f.q} className="mt-6 border-b border-ink/12 pb-4">
                    <summary className="cursor-pointer text-lg">{f.q}</summary>
                    <p className="mt-3 leading-relaxed text-ink-2">{f.a}</p>
                  </details>
                ))}
              </div>
            ) : null}
          </div>
        </section>
      ) : null}
    </>
  );
}

function FilterRow({ label, current, options, href }: { label: string; current?: string; options: Record<string, string>; href: (v?: string) => string }) {
  return (
    <div>
      <p className="label text-smoke">{label}</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {[[undefined, "All"] as const, ...Object.entries(options)].map(([v, l]) => (
          <li key={l}>
            <Link
              href={href(v)}
              aria-current={current === v ? "true" : undefined}
              className={cn("inline-flex min-h-10 items-center border px-3 text-sm", current === v ? "border-ink bg-ink text-bone" : "border-ink/20 hover:border-ink")}
            >
              {l}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
