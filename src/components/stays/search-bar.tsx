"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { addDays, todayIST } from "@/lib/stays/money";

/** City, dates and guests. Sends the guest to the city page with their dates. */
export function StaySearch({
  cities,
  initial,
  tone = "dark",
}: {
  cities: { slug: string; name: string }[];
  initial?: { city?: string; checkIn?: string; checkOut?: string; adults?: number; children?: number };
  tone?: "dark" | "light";
}) {
  const router = useRouter();
  const today = todayIST();
  const [city, setCity] = useState(initial?.city ?? cities[0]?.slug ?? "");
  const [checkIn, setCheckIn] = useState(initial?.checkIn ?? "");
  const [checkOut, setCheckOut] = useState(initial?.checkOut ?? "");
  const [adults, setAdults] = useState(initial?.adults ?? 2);
  const [children, setChildren] = useState(initial?.children ?? 0);

  const field =
    tone === "dark"
      ? "w-full min-h-12 border border-bone/30 bg-transparent px-3 text-bone [color-scheme:dark] focus:border-bone"
      : "w-full min-h-12 border border-ink/25 bg-paper px-3 text-ink focus:border-ink";

  return (
    <form
      className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_0.7fr_0.7fr_auto] lg:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        const qs = new URLSearchParams({ adults: String(adults), children: String(children) });
        if (checkIn) qs.set("checkIn", checkIn);
        if (checkOut) qs.set("checkOut", checkOut);
        router.push(`/stays/${city}?${qs}`);
      }}
    >
      <label className="block">
        <span className="label mb-1.5 block opacity-80">City</span>
        <select className={field} value={city} onChange={(e) => setCity(e.target.value)}>
          {cities.map((c) => (
            <option key={c.slug} value={c.slug} className="text-ink">
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="label mb-1.5 block opacity-80">Check-in</span>
        <input
          type="date"
          className={field}
          min={today}
          value={checkIn}
          onChange={(e) => {
            setCheckIn(e.target.value);
            if (!checkOut || checkOut <= e.target.value) setCheckOut(addDays(e.target.value, 1));
          }}
        />
      </label>
      <label className="block">
        <span className="label mb-1.5 block opacity-80">Check-out</span>
        <input type="date" className={field} min={checkIn ? addDays(checkIn, 1) : today} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
      </label>
      <label className="block">
        <span className="label mb-1.5 block opacity-80">Adults</span>
        <select className={field} value={adults} onChange={(e) => setAdults(Number(e.target.value))}>
          {Array.from({ length: 8 }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n} className="text-ink">
              {n}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="label mb-1.5 block opacity-80">Children</span>
        <select className={field} value={children} onChange={(e) => setChildren(Number(e.target.value))}>
          {Array.from({ length: 5 }, (_, i) => i).map((n) => (
            <option key={n} value={n} className="text-ink">
              {n}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        className={`label min-h-12 px-6 transition-colors ${tone === "dark" ? "bg-bone text-ink hover:bg-ochre-lit" : "bg-ochre text-bone hover:bg-ink"}`}
      >
        Search stays
      </button>
    </form>
  );
}
