"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { AvailabilityCalendar } from "@/components/stays/availability-calendar";
import { ModeNote, PriceBreakdown } from "@/components/stays/price-breakdown";
import type { PublicQuote } from "@/lib/stays/http";
import { MEAL_PLANS } from "@/lib/stays/labels";
import { formatDate, nightsBetween } from "@/lib/stays/money";
import { cn } from "@/lib/utils";

export type PanelRoom = {
  id: string;
  name: string;
  max_adults: number;
  max_children: number;
  max_occupancy: number;
  plans: { id: string; name: string; meal_plan: string; payment_rule: string; advance_bps: number | null; policy: { summary: string } }[];
};

type Props = {
  citySlug: string;
  rooms: PanelRoom[];
  /** The hotel's tiers, Stay first; empty for packages and hotels not sold in tiers. */
  tiers?: { id: string; name: string }[];
  initial: { checkIn?: string; checkOut?: string; adults?: number; children?: number; plan?: string; tier?: string };
  pkg?: { slug: string; nights: number };
};

/**
 * Pick a room and rate, dates and guests; see the live price with every tax
 * before going on. Nothing is held until the guest starts paying.
 */
export function BookingPanel({ citySlug, rooms, tiers = [], initial, pkg }: Props) {
  const router = useRouter();
  const plans = useMemo(() => rooms.flatMap((r) => r.plans.map((p) => ({ ...p, room: r }))), [rooms]);
  const [planId, setPlanId] = useState(plans.find((p) => p.id === initial.plan)?.id ?? plans[0]?.id);
  const [tierId, setTierId] = useState(tiers.find((t) => t.id === initial.tier)?.id ?? tiers[0]?.id);
  const [checkIn, setCheckIn] = useState(initial.checkIn ?? "");
  const [checkOut, setCheckOut] = useState(initial.checkOut ?? "");
  const [adults, setAdults] = useState(initial.adults ?? 2);
  const [children, setChildren] = useState(initial.children ?? 0);
  const plan = plans.find((p) => p.id === planId)!;
  const minRooms = Math.max(Math.ceil(adults / plan.room.max_adults), Math.ceil((adults + children) / plan.room.max_occupancy), 1);
  const [roomCount, setRoomCount] = useState(minRooms);
  const rooms_ = Math.max(roomCount, minRooms);

  const [state, setState] = useState<{ quote?: PublicQuote; error?: string; loading: boolean }>({ loading: false });
  const ready = checkIn && checkOut && checkOut > checkIn;

  useEffect(() => {
    if (!ready) return;
    const ctl = new AbortController();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading flag for the fetch below
    setState((s) => ({ ...s, loading: true, error: undefined }));
    fetch("/api/stays/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: ctl.signal,
      body: JSON.stringify({
        checkIn,
        checkOut,
        citySlug,
        packageSlug: pkg?.slug,
        rooms: [{ ratePlanId: planId, rooms: rooms_, adults, children }],
        tierId: pkg?.slug ? undefined : tierId,
      }),
    })
      .then(async (r) => {
        const d = await r.json();
        setState(r.ok ? { quote: d.quote, loading: false } : { error: d.error ?? "Not available.", loading: false });
      })
      .catch((e) => {
        if ((e as Error).name !== "AbortError") setState({ error: "Couldn't load prices. Please try again.", loading: false });
      });
    return () => ctl.abort();
  }, [ready, checkIn, checkOut, planId, rooms_, adults, children, citySlug, pkg?.slug, tierId]);

  const go = () => {
    const qs = new URLSearchParams({
      city: citySlug,
      plan: planId,
      rooms: String(rooms_),
      adults: String(adults),
      children: String(children),
      checkIn,
      checkOut,
    });
    if (pkg) qs.set("package", pkg.slug);
    else if (tierId) qs.set("tier", tierId);
    router.push(`/stays/checkout?${qs}`);
  };

  const quote = state.quote;
  const left = quote?.mode === "instant" ? quote.roomsLeft[planId] : undefined;

  return (
    <div className="border border-ink/15 bg-paper p-5 md:p-6">
      {!pkg && tiers.length ? (
        <fieldset className="mb-6">
          <legend className="label">Tier</legend>
          <div className="mt-3 grid gap-2">
            {tiers.map((t) => (
              <label
                key={t.id}
                className={cn("flex cursor-pointer items-center gap-3 border p-3 text-sm", t.id === tierId ? "border-ink" : "border-ink/15")}
              >
                <input type="radio" name="tier" className="accent-ink" checked={t.id === tierId} onChange={() => setTierId(t.id)} />
                <span className="font-medium">{t.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}
      {!pkg ? (
        <fieldset>
          <legend className="label">Room and rate</legend>
          <div className="mt-3 space-y-2">
            {plans.map((p) => (
              <label
                key={p.id}
                className={cn("flex cursor-pointer items-start gap-3 border p-3 text-sm", p.id === planId ? "border-ink" : "border-ink/15")}
              >
                <input type="radio" name="plan" className="mt-1 accent-ink" checked={p.id === planId} onChange={() => setPlanId(p.id)} />
                <span>
                  <span className="block font-medium">{p.room.name}</span>
                  <span className="block text-ink-2">
                    {MEAL_PLANS[p.meal_plan] ?? p.name}
                  </span>
                  <span className="block text-xs text-smoke">{p.policy.summary}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      <div className={cn(!pkg && "mt-6")}>
        <p className="label">{pkg ? "Arrival date" : "Dates"}</p>
        <div className="mt-3">
          <AvailabilityCalendar
            ratePlanId={planId}
            checkIn={checkIn}
            checkOut={checkOut}
            fixedNights={pkg?.nights}
            onChange={(a, b) => {
              setCheckIn(a);
              setCheckOut(b);
            }}
          />
        </div>
        {checkIn ? (
          <p className="mt-3 text-sm" aria-live="polite">
            {formatDate(checkIn)} → {checkOut ? `${formatDate(checkOut)} · ${nightsBetween(checkIn, checkOut)} night${nightsBetween(checkIn, checkOut) > 1 ? "s" : ""}` : "choose check-out"}
          </p>
        ) : null}
      </div>

      <div className="mt-6 grid grid-cols-3 gap-3">
        <Count label="Adults" value={adults} min={1} max={12} onChange={setAdults} />
        <Count label="Children" value={children} min={0} max={8} onChange={setChildren} />
        <Count label="Rooms" value={rooms_} min={minRooms} max={4} onChange={setRoomCount} />
      </div>
      <p className="mt-2 text-xs text-smoke">
        {plan.room.name}: up to {plan.room.max_adults} adults, {plan.room.max_children} {plan.room.max_children === 1 ? "child" : "children"}, {plan.room.max_occupancy} guests per room.
      </p>

      <div className="mt-6 border-t border-ink/15 pt-5" aria-live="polite">
        {!ready ? (
          <p className="text-sm text-smoke">Choose dates to see the full price, taxes included.</p>
        ) : state.loading && !quote ? (
          <p className="text-sm text-smoke">Checking live availability…</p>
        ) : state.error ? (
          <p className="text-sm text-red-800">{state.error}</p>
        ) : quote ? (
          <div className={cn(state.loading && "opacity-60")}>
            <PriceBreakdown quote={quote} />
            <div className="mt-4 space-y-2">
              <ModeNote mode={quote.mode} checkInTime={quote.checkInTime} />
              {left !== undefined && left <= 2 ? (
                <p className="text-sm text-ink-2">
                  {left} room{left === 1 ? "" : "s"} of this type left for these dates, from live availability.
                </p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={go}
              disabled={state.loading}
              className="label mt-5 min-h-12 w-full bg-ochre px-6 text-bone transition-colors hover:bg-ink disabled:opacity-50"
            >
              Continue to book
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function Count({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  return (
    <label className="block text-sm">
      <span className="label mb-1.5 block">{label}</span>
      <select className="min-h-12 w-full border border-ink/25 bg-bone px-3" value={value} onChange={(e) => onChange(Number(e.target.value))}>
        {Array.from({ length: max - min + 1 }, (_, i) => i + min).map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </select>
    </label>
  );
}
