"use client";

/*
 * A shortlist of up to three stays to compare, kept only in this browser
 * (localStorage): no account, nothing sent to us until the guest opens the
 * comparison.
 */

import Link from "next/link";
import { useSyncExternalStore } from "react";

import { cn } from "@/lib/utils";

export type ShortlistItem = { slug: string; city: string; name: string };

const KEY = "wm-stays-shortlist";
const MAX = 3;
const EVENT = "wm-shortlist";
const EMPTY: ShortlistItem[] = [];

let cacheRaw: string | null = null;
let cache: ShortlistItem[] = EMPTY;

function read(): ShortlistItem[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cacheRaw) return cache;
  cacheRaw = raw;
  try {
    const v = JSON.parse(raw ?? "[]");
    cache = Array.isArray(v)
      ? v.filter((x): x is ShortlistItem => x && typeof x.slug === "string" && typeof x.city === "string" && typeof x.name === "string").slice(0, MAX)
      : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function write(items: ShortlistItem[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(items.slice(0, MAX)));
  } catch {
    // Private mode or storage full: the shortlist just won't persist.
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function useShortlist() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function compareHref(items: ShortlistItem[], query = "") {
  const city = items[0]?.city ?? "varanasi";
  const qs = new URLSearchParams(query.replace(/^\?/, ""));
  qs.set("s", items.map((i) => i.slug).join(","));
  return `/stays/${city}/compare?${qs}`;
}

/** Add to or remove from the shortlist. A full shortlist says so rather than dropping one. */
export function ShortlistButton({ item, className }: { item: ShortlistItem; className?: string }) {
  const items = useShortlist();
  const on = items.some((i) => i.slug === item.slug);
  const full = !on && items.length >= MAX;
  const otherCity = !on && items.length > 0 && items[0].city !== item.city;
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={full || otherCity}
      title={full ? "Your shortlist holds 3 stays. Remove one to add this." : otherCity ? "Compare stays in one city at a time." : undefined}
      onClick={() => write(on ? items.filter((i) => i.slug !== item.slug) : [...items, item])}
      className={cn(
        "relative z-10 inline-flex min-h-10 items-center gap-2 border px-3 text-xs tracking-wide disabled:cursor-not-allowed disabled:opacity-50",
        on ? "border-ink bg-ink text-bone" : "border-ink/25 bg-bone/90 text-ink hover:border-ink",
        className,
      )}
    >
      <span aria-hidden>{on ? "✓" : "+"}</span>
      {on ? "Shortlisted" : full ? "Shortlist full (3)" : "Shortlist to compare"}
    </button>
  );
}

/** The bar that appears once something is shortlisted: what's on it, and Compare. */
export function ShortlistBar({ query = "" }: { query?: string }) {
  const items = useShortlist();
  if (!items.length) return null;
  // Below the chat button (z-30), with room kept for it on the right; a spacer keeps the page end reachable.
  return (
    <>
    <div aria-hidden className="h-24 print:hidden" />
    <div role="region" aria-label="Your shortlist" className="fixed inset-x-0 bottom-0 z-20 border-t border-ink/15 bg-bone/95 backdrop-blur print:hidden">
      <div className="wrap flex flex-wrap items-center gap-3 py-3 pr-44 text-sm sm:pr-52">
        <p className="label text-smoke">
          Shortlist {items.length}/{MAX}
        </p>
        <ul className="flex flex-wrap gap-2">
          {items.map((i) => (
            <li key={i.slug} className="inline-flex items-center gap-1 border border-ink/20 px-2 py-1">
              {i.name}
              <button type="button" aria-label={`Remove ${i.name}`} onClick={() => write(items.filter((x) => x.slug !== i.slug))} className="px-1 text-smoke hover:text-ink">
                ×
              </button>
            </li>
          ))}
        </ul>
        {items.length >= 2 ? (
          <Link href={compareHref(items, query)} className="label ml-auto inline-flex min-h-10 items-center bg-ink px-4 text-bone hover:bg-ochre">
            Compare {items.length}
          </Link>
        ) : (
          <p className="ml-auto text-xs text-smoke">Add one more to compare.</p>
        )}
      </div>
    </div>
    </>
  );
}

export function ClearShortlist() {
  const items = useShortlist();
  if (!items.length) return null;
  return (
    <button type="button" onClick={() => write([])} className="ul text-sm">
      Clear shortlist
    </button>
  );
}
