import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { ClearShortlist, ShortlistButton } from "@/components/stays/shortlist";
import { StaysBand, Tag } from "@/components/stays/ui";
import { cityBySlug } from "@/lib/stays/catalog";
import { compareStays, parseStaySearch } from "@/lib/stays/discovery";
import { MEAL_PLANS, STAY_TYPES, TRIP_PURPOSES } from "@/lib/stays/labels";
import { formatDate, formatINR } from "@/lib/stays/money";
import { describePolicy } from "@/lib/stays/quote";

type Props = { params: Promise<{ city: string }>; searchParams: Promise<Record<string, string | undefined>> };

export const metadata: Metadata = { title: "Compare stays", robots: { index: false, follow: true } };

export default async function ComparePage({ params, searchParams }: Props) {
  await connection();
  const { city } = await params;
  const sp = await searchParams;
  const c = await cityBySlug(city);
  if (!c) notFound();
  const search = parseStaySearch(sp);
  const stays = await compareStays(c.slug, (sp.s ?? "").split(","), search);

  const carry = new URLSearchParams();
  if (search) {
    carry.set("checkIn", search.checkIn);
    carry.set("checkOut", search.checkOut);
    carry.set("adults", String(search.adults));
    if (search.children) carry.set("children", String(search.children));
  }
  const query = carry.size ? `?${carry}` : "";

  type Row = { label: string; cell: (p: (typeof stays)[number]) => React.ReactNode };
  const rows: Row[] = [
    { label: "Type and area", cell: (p) => `${STAY_TYPES[p.type]}${p.area ? ` · ${p.area}` : ""}${p.star_category ? ` · ${p.star_category}-star` : ""}` },
    {
      label: search ? `Your stay, ${formatDate(search.checkIn)} to ${formatDate(search.checkOut)}` : "Price",
      cell: (p) =>
        p.match?.ok ? (
          <>
            <strong className="font-medium">{formatINR(p.match.total)}</strong> for {p.match.nights} night{p.match.nights > 1 ? "s" : ""}, taxes included
            <span className="block text-xs text-smoke">
              {p.match.rooms > 1 ? `${p.match.rooms} × ` : ""}
              {p.match.roomName}, {p.match.planName}, Stay tier · {p.match.instant ? "instant confirmation" : "on request"}
            </span>
          </>
        ) : p.match ? (
          <span className="text-ink-2">Not available: {p.match.reason}</span>
        ) : p.from_price ? (
          <>From {formatINR(p.from_price)} a night, taxes included</>
        ) : (
          "Dates on request"
        ),
    },
    { label: "Good for", cell: (p) => p.trip_purposes.map((t) => TRIP_PURPOSES[t] ?? t).join(", ") || "—" },
    { label: "Our notes", cell: (p) => <List items={p.best_for} /> },
    { label: "Room to ask for", cell: (p) => p.room_to_ask_for ?? "—" },
    {
      label: "Rooms",
      cell: (p) => (
        <List
          items={p.rooms.map(
            (r) => `${r.name}: up to ${r.max_occupancy} guests${r.view ? `, ${r.view.toLowerCase()} view` : ""}; ${[...new Set(r.plans.map((x) => MEAL_PLANS[x.meal_plan] ?? x.meal_plan))].join(" or ").toLowerCase()}`,
          )}
        />
      ),
    },
    {
      label: "Tiers",
      cell: (p) => <List items={p.tiers.map((t) => `${t.name}${t.from_price ? ` (from ${formatINR(t.from_price)} a night for two)` : ""}: ${t.includes.map((i) => i.name).join(", ")}`)} />,
    },
    { label: "Signature moment", cell: (p) => (p.signature ? `${p.signature.name}. ${p.signature.description}` : "—") },
    { label: "Walking times", cell: (p) => <List items={p.walking_times.map((w) => `${w.place}: ${w.minutes} min ${w.mode === "walk" ? "on foot" : `by ${w.mode}`}`)} /> },
    { label: "Getting there and stairs", cell: (p) => <List items={p.accessibility_notes} /> },
    { label: "Amenities", cell: (p) => p.amenities.join(", ") || "—" },
    { label: "Check-in and check-out", cell: (p) => `From ${p.check_in_time.slice(0, 5)}, by ${p.check_out_time.slice(0, 5)}` },
    {
      label: "Cancellation",
      cell: (p) => {
        const policy = p.rooms[0]?.plans[0]?.policy;
        return policy ? <List items={search ? describePolicy(policy, search.checkIn) : [policy.summary]} /> : "—";
      },
    },
  ];

  return (
    <>
      <StaysBand label={`Curated Stays · ${c.name}`} title="Compare your shortlist" intro="Up to three stays side by side. Your shortlist is kept in this browser only." />
      <section className="py-12 md:py-16">
        <div className="wrap">
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <Link href={`/stays/${c.slug}${query}`} className="ul">
              Back to all stays in {c.name}
            </Link>
            <ClearShortlist />
          </div>
          {stays.length < 2 ? (
            <p className="mt-10 text-ink-2">
              Shortlist two or three stays to compare them. <Link href={`/stays/${c.slug}${query}`} className="ul">See the stays in {c.name}</Link>
            </p>
          ) : (
            <div className="mt-10 overflow-x-auto">
              <table className="w-full min-w-[720px] table-fixed border-collapse text-sm">
                <caption className="sr-only">Comparison of {stays.map((p) => p.name).join(", ")}</caption>
                <colgroup>
                  <col className="w-44" />
                  {stays.map((p) => (
                    <col key={p.id} />
                  ))}
                </colgroup>
                <thead>
                  <tr>
                    <td />
                    {stays.map((p) => {
                      const img = p.media.find((m) => m.type === "image");
                      return (
                        <th key={p.id} scope="col" className="px-3 pb-6 text-left align-top font-normal">
                          <div className="relative aspect-[4/3] overflow-hidden bg-stone">
                            {img ? <Image src={img.src} alt={img.alt} fill sizes="33vw" className="object-cover" /> : null}
                            <div className="absolute top-2 left-2 flex gap-2">
                              {p.sponsored ? <Tag tone="solid">Sponsored</Tag> : null}
                              {p.sample_data ? <Tag tone="warn">Sample</Tag> : null}
                            </div>
                          </div>
                          <Link href={`/stays/${c.slug}/${p.slug}${query}`} className="display ul mt-3 block text-2xl">
                            {p.name}
                          </Link>
                          <p className="mt-1 text-ink-2">{p.tagline}</p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <Link href={`/stays/${c.slug}/${p.slug}${query}#book`} className="label inline-flex min-h-10 items-center bg-ochre px-4 text-bone hover:bg-ink">
                              Choose and book
                            </Link>
                            <ShortlistButton item={{ slug: p.slug, city: p.city_slug, name: p.name }} />
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.label} className="border-t border-ink/12">
                      <th scope="row" className="label py-4 pr-4 text-left align-top font-normal text-smoke">
                        {r.label}
                      </th>
                      {stays.map((p) => (
                        <td key={p.id} className="px-3 py-4 align-top leading-relaxed">
                          {r.cell(p)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

function List({ items }: { items: string[] }) {
  if (!items.length) return <>—</>;
  return (
    <ul className="space-y-1">
      {items.map((i) => (
        <li key={i}>{i}</li>
      ))}
    </ul>
  );
}
