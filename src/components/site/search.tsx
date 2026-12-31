"use client";

import { ArrowUpRight, Search as SearchIcon, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";

import type { SearchItem } from "@/app/search-index.json/route";
import { cn } from "@/lib/utils";

const OPEN = "wm:search";

/** Opens the search from anywhere: a header icon, a hero, a button on a page. */
export function openSearch(query = "") {
  window.dispatchEvent(new CustomEvent(OPEN, { detail: query }));
}

/** A search trigger. `variant` picks the look: an icon in the header, or a wide bar on a page. */
export function SearchButton({ variant = "icon", className, label = "Search destinations, journeys and guides" }: { variant?: "icon" | "bar"; className?: string; label?: string }) {
  if (variant === "bar") {
    return (
      <button
        type="button"
        onClick={() => openSearch()}
        className={cn(
          "group flex h-14 w-full max-w-xl cursor-pointer items-center gap-4 border border-bone/40 bg-bone/10 px-5 text-left text-bone backdrop-blur-sm transition-colors hover:border-gold hover:bg-bone/15 md:h-16",
          className,
        )}
      >
        <SearchIcon aria-hidden className="size-4 shrink-0 text-gold" />
        <span className="flex-1 truncate font-display text-xl text-bone/85 md:text-2xl">Where would you like to go?</span>
        <kbd className="label hidden border border-bone/30 px-2 py-1 text-[0.6rem] text-bone/70 md:inline">⌘ K</kbd>
      </button>
    );
  }
  return (
    <button type="button" onClick={() => openSearch()} aria-label={label} className={cn("flex size-11 cursor-pointer items-center justify-center opacity-90 hover:opacity-100", className)}>
      <SearchIcon aria-hidden className="size-[1.15rem]" strokeWidth={1.6} />
    </button>
  );
}

const groups: { k: SearchItem["k"]; label: string }[] = [
  { k: "d", label: "Destinations" },
  { k: "j", label: "Journeys" },
  { k: "g", label: "Travel guides" },
  { k: "s", label: "From the Journal" },
];
const weight: Record<SearchItem["k"], number> = { d: 8, j: 6, g: 5, s: 3 };
const PER_GROUP = 5;

const popular = ["Rajasthan", "Kyoto", "Petra", "Varanasi", "Kerala", "Bali", "Ladakh", "Egypt"];
const browse = [
  { href: "/destinations", label: "All destinations" },
  { href: "/journeys", label: "All journeys" },
  { href: "/travel-guides", label: "Travel guides" },
  { href: "/journal", label: "The Journal" },
];
// Words people search by that our names spell differently.
const aliases: Record<string, string> = { rajasthan: "rajputana jaipur udaipur jodhpur jaisalmer", varanasi: "kashi banaras", benaras: "kashi varanasi", petra: "jordan", bali: "java", angkor: "cambodia", japan: "kyoto", turkey: "istanbul cappadocia" };

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]+/g, " ");

type Indexed = SearchItem & { _t: string; _s: string; _all: string };

function rank(index: Indexed[], q: string) {
  const query = norm(q).trim();
  if (!query) return [];
  const words = query.split(/\s+/);
  const extra = words.map((w) => aliases[w] ?? "").join(" ");
  const out: { item: Indexed; score: number }[] = [];
  for (const it of index) {
    const hay = it._all;
    // Every word must appear somewhere (or one of its aliases must).
    const ok = words.every((w) => hay.includes(w) || (aliases[w] ?? "").split(" ").some((a) => a && hay.includes(a)));
    if (!ok) continue;
    let score = weight[it.k];
    if (it._t.startsWith(query)) score += 100;
    else if (it._t.includes(query)) score += 60;
    else if (words.some((w) => it._t.includes(w))) score += 35;
    if (it._s.includes(query)) score += 25;
    if (extra && extra.split(" ").some((a) => a && it._t.includes(a))) score += 40;
    out.push({ item: it, score });
  }
  return out.sort((a, b) => b.score - a.score).map((r) => r.item);
}

/** The search overlay: mounted once in the layout, opened by any SearchButton, ⌘K, Ctrl+K or "/". */
export function SearchOverlay() {
  const reduce = useReducedMotion();
  const router = useRouter();
  const pathname = usePathname();
  const uid = useId();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [index, setIndex] = useState<Indexed[] | null>(null);
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<Element | null>(null);

  const show = useCallback((query = "") => {
    opener.current = document.activeElement;
    setQ(query);
    setActive(0);
    setOpen(true);
  }, []);
  const close = useCallback(() => {
    setOpen(false);
    (opener.current as HTMLElement | null)?.focus?.();
  }, []);

  // Open from buttons and from the keyboard.
  useEffect(() => {
    const onOpen = (e: Event) => show(String((e as CustomEvent).detail ?? ""));
    const onKey = (e: globalThis.KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName));
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        show();
      }
    };
    window.addEventListener(OPEN, onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(OPEN, onOpen);
      window.removeEventListener("keydown", onKey);
    };
  }, [show]);

  // Close when the page changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  // Load the index the first time search opens; lock the page behind it.
  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    document.documentElement.style.overflow = "hidden";
    if (!index) {
      fetch("/search-index.json")
        .then((r) => r.json() as Promise<SearchItem[]>)
        .then((items) => setIndex(items.map((it) => ({ ...it, _t: norm(it.title), _s: norm(it.sub), _all: norm(`${it.title} ${it.sub} ${it.terms}`) }))))
        .catch(() => setIndex([]));
    }
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open, index]);

  const results = useMemo(() => (index ? rank(index, q) : []), [index, q]);
  const grouped = useMemo(
    () => groups.map((g) => ({ ...g, all: results.filter((r) => r.k === g.k) })).filter((g) => g.all.length),
    [results],
  );
  const flat = useMemo(() => grouped.flatMap((g) => g.all.slice(0, PER_GROUP)), [grouped]);

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") return close();
    if (!flat.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % flat.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i - 1 + flat.length) % flat.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const hit = flat[active];
      if (hit) router.push(hit.href);
    }
  }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Search WanderMate"
          className="fixed inset-0 z-[70] flex flex-col bg-ivory/[0.97] text-ink backdrop-blur-md"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduce ? undefined : { opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          onKeyDown={(e) => e.key === "Escape" && close()}
        >
          <div className="wrap flex h-16 shrink-0 items-center justify-between md:h-20">
            <span className="text-[0.95rem] font-medium tracking-[0.3em] uppercase md:text-[1.05rem]">WanderMate</span>
            <button type="button" onClick={close} aria-label="Close search" className="flex size-11 cursor-pointer items-center justify-center text-ink hover:text-gold">
              <X aria-hidden className="size-5" strokeWidth={1.5} />
            </button>
          </div>

          <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <div className="wrap max-w-4xl pt-6 pb-24 md:pt-14">
              <motion.div initial={reduce ? false : { y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}>
                <label htmlFor={`${uid}-q`} className="label text-gold">
                  Search destinations, journeys and guides
                </label>
                <div className="mt-4 flex items-center gap-4 border-b border-gold/60 pb-3 focus-within:border-gold">
                  <SearchIcon aria-hidden className="size-5 shrink-0 text-gold md:size-6" strokeWidth={1.5} />
                  <input
                    ref={input}
                    id={`${uid}-q`}
                    type="search"
                    value={q}
                    onChange={(e) => {
                      setQ(e.target.value);
                      setActive(0);
                    }}
                    onKeyDown={onKeyDown}
                    placeholder="Where would you like to go?"
                    autoComplete="off"
                    spellCheck={false}
                    role="combobox"
                    aria-expanded={flat.length > 0}
                    aria-controls={`${uid}-list`}
                    aria-activedescendant={flat.length ? `${uid}-r${active}` : undefined}
                    className="min-w-0 flex-1 bg-transparent font-display text-[1.9rem] leading-tight text-ink outline-none placeholder:text-ink/30 md:text-[3.2rem] [&::-webkit-search-cancel-button]:hidden"
                  />
                  {q ? (
                    <button type="button" onClick={() => setQ("")} className="label shrink-0 cursor-pointer text-smoke hover:text-ink">
                      Clear
                    </button>
                  ) : null}
                </div>
                <p className="label mt-3 hidden text-[0.62rem] text-smoke md:block">↑ ↓ to choose · Enter to open · Esc to close</p>
              </motion.div>

              {!q.trim() ? (
                <div className="mt-12 grid gap-12 md:mt-16 md:grid-cols-2">
                  <div>
                    <p className="label text-smoke">Popular</p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {popular.map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => {
                            setQ(p);
                            input.current?.focus();
                          }}
                          className="label min-h-11 cursor-pointer border border-ink/15 px-4 text-ink transition-colors hover:border-gold hover:text-gold"
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="label text-smoke">Browse</p>
                    <ul className="mt-4 divide-y divide-ink/10 border-y border-ink/10">
                      {browse.map((b) => (
                        <li key={b.href}>
                          <Link href={b.href} className="group flex min-h-14 items-center justify-between font-display text-2xl text-ink hover:text-gold">
                            {b.label}
                            <ArrowUpRight aria-hidden className="size-4 text-gold transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : !index ? (
                <p className="label mt-12 text-smoke">Searching…</p>
              ) : grouped.length ? (
                <div id={`${uid}-list`} role="listbox" aria-label="Results" className="mt-10 space-y-10 md:mt-14">
                  <p aria-live="polite" className="sr-only">
                    {results.length} results
                  </p>
                  {grouped.map((g) => (
                    <section key={g.k}>
                      <p className="label flex items-baseline justify-between text-gold">
                        {g.label}
                        {g.all.length > PER_GROUP ? <span className="text-smoke">Top {PER_GROUP} of {g.all.length}</span> : null}
                      </p>
                      <ul className="mt-3 divide-y divide-ink/10 border-t border-ink/10">
                        {g.all.slice(0, PER_GROUP).map((r) => {
                          const i = flat.indexOf(r);
                          const on = i === active;
                          return (
                            <li key={r.href} id={`${uid}-r${i}`} role="option" aria-selected={on}>
                              <Link
                                href={r.href}
                                onMouseEnter={() => setActive(i)}
                                className={cn("group flex items-center gap-4 py-3 transition-colors md:gap-5", on && "bg-bone/70")}
                              >
                                <span className="relative size-14 shrink-0 overflow-hidden bg-stone/40 md:size-16">
                                  {r.img ? <Image src={r.img} alt="" fill sizes="64px" className="object-cover" /> : null}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className={cn("display block truncate text-[1.35rem] leading-tight md:text-[1.7rem]", on ? "text-gold" : "text-ink")}>{r.title}</span>
                                  <span className="label mt-1 block truncate text-[0.62rem] text-smoke">{r.sub}</span>
                                </span>
                                <ArrowUpRight aria-hidden className={cn("size-4 shrink-0 text-gold transition-opacity", on ? "opacity-100" : "opacity-0")} />
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  ))}
                </div>
              ) : (
                <div className="mt-14 text-center">
                  <p className="display text-[2rem] text-ink md:text-[2.6rem]">Nothing yet for “{q}”</p>
                  <p className="mx-auto mt-3 max-w-md text-smoke">We design journeys to many places not listed here. Tell a travel designer where you have in mind.</p>
                  <Link href="/plan" className="label mt-7 inline-flex h-12 items-center justify-center bg-ink px-8 text-bone hover:bg-gold">
                    Plan your journey
                  </Link>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
