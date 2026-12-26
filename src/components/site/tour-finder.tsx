"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { useId, useState } from "react";

import { PhotoCard } from "@/components/site/lux/photo-card";
import { feelings, whatsappLink, type FeelingId } from "@/lib/content";
import { destinations, type Format, interleavedTrips, tripHref, type TripWithPlace } from "@/lib/destinations";
import { cn } from "@/lib/utils";

type Region = "all" | "india" | "beyond";

const regions: { id: Region; label: string }[] = [
  { id: "all", label: "All" },
  { id: "india", label: "India" },
  { id: "beyond", label: "The world" },
];

const lengths = [
  { id: "short", label: "Up to 2 nights", test: (n: number) => n <= 2 },
  { id: "mid", label: "3 – 4 nights", test: (n: number) => n >= 3 && n <= 4 },
  { id: "long", label: "5 – 6 nights", test: (n: number) => n >= 5 && n <= 6 },
  { id: "week", label: "A week or more", test: (n: number) => n >= 7 },
] as const;

const styles: { id: Format; label: string }[] = [
  { id: "Private", label: "Private" },
  { id: "Circuit", label: "Circuit" },
  { id: "Festival", label: "Festival" },
  { id: "Solo Series", label: "Solo Series" },
];

/** Nights from a duration like "3N", "2 – 3N" or "2N · 3D" (the shortest version). */
const nights = (t: TripWithPlace) => Number(t.duration.match(/\d+/)?.[0] ?? 0);

// Private journeys and circuits first; small-group departures at the end.
const sorted = [...interleavedTrips].sort((a, b) => Number(a.format === "Solo Series") - Number(b.format === "Solo Series"));
const PAGE = 12;

export type TourFilters = { region?: string; dest?: string; len?: string; style?: string; feel?: string };

/**
 * Every tour, with filters for region, destination, length, style and feeling.
 * The server renders the first view from the URL (?region=india&len=mid…); after
 * that, filtering happens in place and the URL is kept in step, so a filtered
 * view can be shared or bookmarked. The result count is announced to screen readers.
 */
export function TourFinder({ initial }: { initial: TourFilters }) {
  const uid = useId();
  const [f, setF] = useState<TourFilters>(initial);
  // Filters start folded away unless the link that brought you here set some.
  const [open, setOpen] = useState(Boolean(initial.dest || initial.len || initial.style || initial.feel));
  const [limit, setLimit] = useState(PAGE);

  const region = (regions.some((r) => r.id === f.region) ? f.region : "all") as Region;
  const dest = f.dest ?? "";
  const len = f.len ?? "";
  const style = f.style ?? "";
  const feel = (f.feel ?? "") as FeelingId | "";

  function set(next: TourFilters) {
    const merged = { ...f, ...next };
    setF(merged);
    setLimit(PAGE);
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(merged)) if (v && v !== "all") q.set(k, v);
    const s = q.toString();
    window.history.replaceState(null, "", s ? `${window.location.pathname}?${s}` : window.location.pathname);
  }

  const inRegion = (t: TripWithPlace) => region === "all" || t.destination.group === region;
  const lengthTest = lengths.find((l) => l.id === len)?.test;
  const results = sorted.filter(
    (t) =>
      inRegion(t) &&
      (!dest || t.destination.slug === dest) &&
      (!lengthTest || lengthTest(nights(t))) &&
      (!style || t.format === style) &&
      (!feel || t.feelings.includes(feel)),
  );

  const placeOptions = destinations.filter((d) => region === "all" || d.group === region);
  const active = [
    dest && { key: "dest", label: destinations.find((d) => d.slug === dest)?.name ?? dest },
    len && { key: "len", label: lengths.find((l) => l.id === len)?.label ?? len },
    style && { key: "style", label: style },
    feel && { key: "feel", label: feelings.find((f) => f.id === feel)?.label ?? feel },
  ].filter(Boolean) as { key: string; label: string }[];
  const filtered = active.length > 0 || region !== "all";

  return (
    <div>
      {/* Region and the filter toggle, kept quiet */}
      <div className="flex flex-wrap items-center justify-center gap-3 border-b border-ink/12 pb-6">
        <div role="radiogroup" aria-label="Region" className="flex border border-ink/15">
          {regions.map((r) => {
            const on = r.id === region;
            return (
              <button
                key={r.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => set({ region: r.id, dest: "" })}
                className={cn("label min-h-11 cursor-pointer px-5 transition-colors", on ? "bg-ink text-bone" : "text-ink hover:bg-ink/5")}
              >
                {r.label}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={`${uid}-filters`}
          className="label inline-flex min-h-11 cursor-pointer items-center gap-3 border border-ink/15 px-5 text-ink transition-colors hover:border-gold"
        >
          <SlidersHorizontal aria-hidden className="size-4" />
          {open ? "Hide filters" : "Filters"}
          {active.length ? ` · ${active.length}` : ""}
        </button>
      </div>

      {/* Filters, folded away until asked for */}
      <div id={`${uid}-filters`} className={cn("grid gap-8 border-b border-ink/12 py-8 md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] md:gap-x-12", !open && "hidden")}>
        <div>
          <label htmlFor={`${uid}-dest`} className="label text-smoke">
            Destination
          </label>
          <select
            id={`${uid}-dest`}
            value={dest}
            onChange={(e) => set({ dest: e.target.value })}
            className="mt-3 block min-h-12 w-full cursor-pointer border-b border-ink/30 bg-transparent font-display text-2xl outline-none focus-visible:border-ochre"
          >
            <option value="">Anywhere</option>
            {placeOptions.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-6">
          <ChipGroup label="Length" options={lengths.map((l) => ({ id: l.id, label: l.label }))} value={len} onChange={(v) => set({ len: v })} />
          <ChipGroup label="Style" options={styles} value={style} onChange={(v) => set({ style: v })} />
          <ChipGroup label="Feeling" options={feelings.map((f) => ({ id: f.id, label: f.label }))} value={feel} onChange={(v) => set({ feel: v })} />
        </div>
      </div>

      {/* Result count and active filters */}
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 py-6">
        <p role="status" aria-atomic="true" className="label text-smoke">
          {filtered ? `${results.length} ${results.length === 1 ? "journey matches" : "journeys match"}` : "Every journey, across India and the world"}
        </p>
        {active.map((a) => (
          <button
            key={a.key}
            type="button"
            onClick={() => set({ [a.key]: "" })}
            className="label inline-flex min-h-9 items-center gap-2 bg-ink px-3 text-bone transition-colors hover:bg-gold"
            aria-label={`Remove filter: ${a.label}`}
          >
            {a.label}
            <X aria-hidden className="size-3.5" />
          </button>
        ))}
        {filtered ? (
          <button type="button" onClick={() => set({ region: "", dest: "", len: "", style: "", feel: "" })} className="label min-h-9 text-smoke underline-offset-4 hover:text-ink hover:underline">
            Clear all
          </button>
        ) : null}
      </div>

      {results.length ? (
        <ul className="grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-6 md:gap-y-16 lg:grid-cols-3">
          {results.slice(0, limit).map((t) => (
            <li
              key={`${t.destination.slug}-${t.slug}`}
              data-region={t.destination.group}
              data-dest={t.destination.slug}
              data-nights={nights(t)}
              data-style={t.format}
              data-feel={t.feelings.join(" ")}
            >
              <PhotoCard
                href={tripHref(t)}
                image={t.image ?? t.destination.image}
                alt={t.name}
                kicker={`${t.destination.name}${t.destination.group === "beyond" && t.destination.name !== t.destination.country ? ` · ${t.destination.country}` : ""}`}
                title={t.name}
                line={t.summary}
                meta={`${t.duration} · ${t.format === "Solo Series" ? "Small group" : t.format}`}
                sizes="(min-width:1024px) 30vw, 50vw"
                compact
              />
            </li>
          ))}
        </ul>
      ) : null}
      {results.length > limit ? (
        <div className="mt-14 text-center">
          <button
            type="button"
            onClick={() => setLimit((n) => n + PAGE)}
            className="label inline-flex h-12 cursor-pointer items-center justify-center border border-ink/70 px-8 text-ink transition-colors hover:bg-ink hover:text-bone"
          >
            Show more journeys · {results.length - limit} more
          </button>
        </div>
      ) : null}
      {results.length ? null : (
        <div className="border-y border-ink/15 py-16 text-center">
          <p className="display text-[2.2rem] text-ink md:text-5xl">Nothing quite matches</p>
          <p className="mx-auto mt-4 max-w-md text-smoke">
            Try removing a filter — or tell us what you have in mind, and we&apos;ll shape a journey around it.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {active.map((a) => (
              <button key={a.key} type="button" onClick={() => set({ [a.key]: "" })} className="label inline-flex min-h-11 items-center gap-2 border border-ink/25 px-4 hover:border-ink">
                Remove “{a.label}”
              </button>
            ))}
            <a
              href={whatsappLink("Namaste WanderMate! I'm looking for a journey that isn't on the list.")}
              target="_blank"
              rel="noreferrer"
              className="label inline-flex min-h-11 items-center bg-ink px-5 text-bone hover:bg-gold"
            >
              Ask us on WhatsApp
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

function ChipGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="grid gap-3 sm:grid-cols-[6rem_minmax(0,1fr)] sm:items-center">
      <p id={id} className="label text-smoke">
        {label}
      </p>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = o.id === value;
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(on ? "" : o.id)}
              className={cn(
                "label min-h-10 border px-4 transition-colors",
                on ? "border-ink bg-ink text-bone" : "border-ink/20 text-ink hover:border-ink",
              )}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
