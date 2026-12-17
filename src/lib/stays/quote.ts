/*
 * The price engine, as pure functions: given rates and occupancy, build the
 * exact lines a guest pays for. The same functions price the listing, the
 * checkout and the booking snapshot, so the total shown is the total charged.
 */

import { accommodationGstBps, addDays, checkInMoment, formatDate, nightsBetween, type Paise, taxOn } from "./money";

export type PolicyTier = { days_before: number; refund_bps: number };
export type PolicySnapshot = { name: string; summary: string; non_refundable: boolean; tiers: PolicyTier[] };

export type RoomPlan = {
  ratePlanId: string;
  roomTypeId: string;
  propertyId: string;
  roomName: string;
  planName: string;
  mealPlan: string;
  baseOccupancy: number;
  maxAdults: number;
  maxChildren: number;
  maxOccupancy: number;
  gstMode: "accommodation_slab" | "fixed";
  gstBps: number | null;
  hsnSac: string;
  contractModel: "merchant" | "commission";
  commissionBps: number | null;
  paymentRule: "full" | "advance";
  advanceBps: number | null;
  onRequestAllowed: boolean;
  policy: PolicySnapshot;
};

export type NightRate = { date: string; sellingPrice: Paise; netRate: Paise; extraAdult: Paise; extraChild: Paise };

export type Line = { date: string; unit: number; taxable: Paise; gst_bps: number; tax: Paise; net_cost: Paise };

export type QuoteItem = {
  kind: "room" | "experience";
  ref: { ratePlanId?: string; roomTypeId?: string; experienceId?: string; slotId?: string };
  description: string;
  hsnSac: string;
  startDate: string;
  endDate: string;
  quantity: number;
  lines: Line[];
  taxable: Paise;
  tax: Paise;
  total: Paise;
  netCost: Paise;
  paymentRule: "full" | "advance";
  advanceBps: number | null;
  policy: PolicySnapshot;
  /** Lowest total for the same item in the 30 days before its current price, if higher than now. */
  wasTotal?: Paise;
};

export type Occupancy = { adults: number; children: number };

export class QuoteError extends Error {
  constructor(
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

/** Spread guests across rooms as evenly as possible: adults first, then children. */
export function allocateGuests(rooms: number, adults: number, children: number): Occupancy[] {
  if (rooms < 1) throw new QuoteError("bad_request", "Choose at least one room.");
  if (adults < rooms) throw new QuoteError("occupancy", "Each room needs at least one adult.");
  return Array.from({ length: rooms }, (_, i) => ({
    adults: Math.floor(adults / rooms) + (i < adults % rooms ? 1 : 0),
    children: Math.floor(children / rooms) + (i < children % rooms ? 1 : 0),
  }));
}

/** Price `occupancy.length` rooms of one rate plan for every night of the stay. */
export function priceRooms(plan: RoomPlan, nights: NightRate[], occupancy: Occupancy[], checkIn: string, checkOut: string): QuoteItem {
  const expected = nightsBetween(checkIn, checkOut);
  if (nights.length !== expected) throw new QuoteError("unavailable", `${plan.roomName} has no price for every night.`);
  occupancy.forEach((o) => {
    if (o.adults > plan.maxAdults || o.children > plan.maxChildren || o.adults + o.children > plan.maxOccupancy) {
      throw new QuoteError(
        "occupancy",
        `${plan.roomName} takes up to ${plan.maxAdults} adults and ${plan.maxChildren} children (${plan.maxOccupancy} guests). Add a room.`,
      );
    }
  });

  const lines: Line[] = [];
  for (const n of nights) {
    occupancy.forEach((o, unit) => {
      const extraAdults = Math.max(0, o.adults - plan.baseOccupancy);
      const extraChildren = Math.max(0, o.children - Math.max(0, plan.baseOccupancy - o.adults));
      const taxable = n.sellingPrice + extraAdults * n.extraAdult + extraChildren * n.extraChild;
      const bps = plan.gstMode === "accommodation_slab" ? accommodationGstBps(taxable) : (plan.gstBps ?? 0);
      // Cost to WanderMate: the hotel's net rate (merchant) or the price less commission.
      const ratio = n.sellingPrice > 0 ? n.netRate / n.sellingPrice : 1;
      const net_cost =
        plan.contractModel === "commission"
          ? Math.round(taxable * (1 - (plan.commissionBps ?? 0) / 10_000))
          : Math.round(n.netRate + (taxable - n.sellingPrice) * ratio);
      lines.push({ date: n.date, unit, taxable, gst_bps: bps, tax: taxOn(taxable, bps), net_cost });
    });
  }
  const taxable = sum(lines.map((l) => l.taxable));
  const tax = sum(lines.map((l) => l.tax));
  const nightsCount = nights.length;
  return {
    kind: "room",
    ref: { ratePlanId: plan.ratePlanId, roomTypeId: plan.roomTypeId },
    description: `${plan.roomName}, ${plan.planName} · ${occupancy.length} room${occupancy.length > 1 ? "s" : ""} × ${nightsCount} night${nightsCount > 1 ? "s" : ""}`,
    hsnSac: plan.hsnSac,
    startDate: checkIn,
    endDate: checkOut,
    quantity: occupancy.length,
    lines,
    taxable,
    tax,
    total: taxable + tax,
    netCost: sum(lines.map((l) => l.net_cost)),
    paymentRule: plan.paymentRule,
    advanceBps: plan.advanceBps,
    policy: plan.policy,
  };
}

export type ExperienceInfo = {
  experienceId: string;
  slotId: string;
  name: string;
  date: string;
  startTime: string;
  priceUnit: "person" | "group";
  price: Paise;
  netCost: Paise;
  gstBps: number;
  hsnSac: string;
};

export function priceExperience(e: ExperienceInfo, quantity: number, policy: PolicySnapshot): QuoteItem {
  if (quantity < 1) throw new QuoteError("bad_request", "Choose at least one place.");
  const taxable = e.price * quantity;
  const tax = taxOn(taxable, e.gstBps);
  return {
    kind: "experience",
    ref: { experienceId: e.experienceId, slotId: e.slotId },
    description: `${e.name} · ${e.startTime.slice(0, 5)}${e.priceUnit === "person" ? ` · ${quantity} guest${quantity > 1 ? "s" : ""}` : ""}`,
    hsnSac: e.hsnSac,
    startDate: e.date,
    endDate: e.date,
    quantity,
    lines: [{ date: e.date, unit: 0, taxable, gst_bps: e.gstBps, tax, net_cost: e.netCost * quantity }],
    taxable,
    tax,
    total: taxable + tax,
    netCost: e.netCost * quantity,
    paymentRule: "full",
    advanceBps: null,
    policy,
  };
}

export type Totals = {
  taxable: Paise;
  tax: Paise;
  total: Paise;
  /** GST grouped by rate, for the breakup shown before payment. */
  taxByRate: { gst_bps: number; taxable: Paise; tax: Paise }[];
  dueNow: Paise;
  balance: Paise;
  balanceDueDate: string | null;
};

/**
 * What the guest pays now. Advance rate plans take their advance % now and the
 * balance before arrival, unless arrival is already inside the balance window,
 * in which case everything is due now.
 */
export function totals(items: QuoteItem[], checkIn: string, today: string, balanceDaysBefore: number): Totals {
  const lines = items.flatMap((i) => i.lines);
  const byRate = new Map<number, { gst_bps: number; taxable: Paise; tax: Paise }>();
  for (const l of lines) {
    const r = byRate.get(l.gst_bps) ?? { gst_bps: l.gst_bps, taxable: 0, tax: 0 };
    r.taxable += l.taxable;
    r.tax += l.tax;
    byRate.set(l.gst_bps, r);
  }
  const total = sum(items.map((i) => i.total));
  const balanceDueDate = addDays(checkIn, -balanceDaysBefore);
  const advanceAllowed = balanceDueDate > today;
  const dueNow = advanceAllowed
    ? sum(items.map((i) => (i.paymentRule === "advance" && i.advanceBps ? Math.round((i.total * i.advanceBps) / 10_000) : i.total)))
    : total;
  return {
    taxable: sum(items.map((i) => i.taxable)),
    tax: sum(items.map((i) => i.tax)),
    total,
    taxByRate: [...byRate.values()].sort((a, b) => a.gst_bps - b.gst_bps),
    dueNow,
    balance: total - dueNow,
    balanceDueDate: total - dueNow > 0 ? balanceDueDate : null,
  };
}

// ---------------------------------------------------------------- cancellation

/** Share of an item refunded if cancelled at `now`, in basis points. */
export function refundBpsAt(policy: PolicySnapshot, startsAt: Date, now: Date): number {
  if (policy.non_refundable) return 0;
  const hoursBefore = (startsAt.getTime() - now.getTime()) / 3_600_000;
  const tiers = [...policy.tiers].sort((a, b) => b.days_before - a.days_before);
  for (const t of tiers) if (hoursBefore >= t.days_before * 24) return t.refund_bps;
  return 0;
}

export type CancellationOutcome = {
  /** Booking value WanderMate keeps under the policy, capped at what was paid. */
  retained: Paise;
  refund: Paise;
  /** Value to credit on the tax invoice: the booking less what is kept. */
  creditValue: Paise;
};

/**
 * The guest's refund on cancelling: each item's policy gives the share of its
 * value that is kept; WanderMate never keeps more than was paid and never asks
 * for more money on a cancellation.
 */
export function cancellationOutcome(
  items: { total: Paise; policy: PolicySnapshot }[],
  paid: Paise,
  checkIn: string,
  checkInTime: string,
  now: Date,
  fullRefund = false,
): CancellationOutcome {
  const total = sum(items.map((i) => i.total));
  if (fullRefund) return { retained: 0, refund: paid, creditValue: total };
  const startsAt = checkInMoment(checkIn, checkInTime);
  const penalty = sum(items.map((i) => i.total - Math.round((i.total * refundBpsAt(i.policy, startsAt, now)) / 10_000)));
  const retained = Math.min(paid, penalty);
  return { retained, refund: paid - retained, creditValue: total - retained };
}

/** Plain-language policy, e.g. for the voucher. */
export function describePolicy(policy: PolicySnapshot, checkIn: string): string[] {
  if (policy.non_refundable) return ["Non-refundable once booked."];
  const tiers = [...policy.tiers].sort((a, b) => b.days_before - a.days_before);
  const out = tiers.map(
    (t) =>
      `Cancel before check-in time on ${formatDate(addDays(checkIn, -t.days_before))} (${t.days_before} day${t.days_before === 1 ? "" : "s"} before): ${t.refund_bps === 10_000 ? "full refund" : `${t.refund_bps / 100}% refund`}.`,
  );
  out.push("After that: non-refundable.");
  return out;
}

export const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
