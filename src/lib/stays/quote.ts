/*
 * The price engine, as pure functions: given rates and occupancy, build the
 * exact lines a guest pays for. The same functions price the listing, the
 * checkout and the booking snapshot, so the total shown is the total charged.
 */

import { accommodationGstBps, addDays, checkInMoment, formatDate, nightsBetween, type Paise, taxOn } from "./money";

export type PolicyTier = { days_before: number; refund_bps: number };
export type PolicySnapshot = {
  name: string;
  summary: string;
  non_refundable: boolean;
  tiers: PolicyTier[];
  /** Date changes allowed free of charge, subject to availability (festival bookings). */
  free_date_changes?: number;
  /**
   * When the terms count from: an add-on's own start (ISO time). Without it,
   * the booking's check-in time.
   */
  starts_at?: string;
};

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
  kind: "room" | "experience" | "component";
  ref: { ratePlanId?: string; roomTypeId?: string; experienceId?: string; slotId?: string; componentId?: string; supplierId?: string | null; places?: number };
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
  priceUnit: AddOnUnit;
  price: Paise;
  netCost: Paise;
  gstBps: number;
  hsnSac: string;
  supplierId?: string | null;
};

export type AddOnUnit = "person" | "couple" | "booking" | "hour";

const UNIT_WORD: Record<AddOnUnit, [string, string]> = {
  person: ["guest", "guests"],
  couple: ["couple", "couples"],
  booking: ["", ""],
  hour: ["hour", "hours"],
};

/** An add-on's start, India time. */
export const slotStart = (date: string, time: string) => new Date(`${date}T${time.slice(0, 5)}:00+05:30`);

/** An add-on's own cancellation terms, counted from its own start. */
export function addOnPolicy(a: { free_cancel_hours: number; non_refundable: boolean }, date: string, time: string): PolicySnapshot {
  const h = a.free_cancel_hours;
  const when = h === 0 ? "until it starts" : h % 24 === 0 ? `up to ${h / 24} day${h === 24 ? "" : "s"} before it starts` : `up to ${h} hours before it starts`;
  return {
    name: "Add-on terms",
    summary: a.non_refundable ? "Non-refundable once booked." : `Free cancellation ${when}; non-refundable after that.`,
    non_refundable: a.non_refundable,
    tiers: a.non_refundable ? [] : [{ days_before: h / 24, refund_bps: 10_000 }],
    starts_at: slotStart(date, time).toISOString(),
  };
}

/** Places in a slot: one per unit, or one in all for hourly add-ons. */
export const placesFor = (unit: AddOnUnit, units: number) => (unit === "hour" ? 1 : units);
/** The places a priced add-on takes. */
export const placesOf = (i: { quantity: number; ref: { places?: number } }) => i.ref.places ?? i.quantity;

export function priceExperience(e: ExperienceInfo, quantity: number, policy: PolicySnapshot): QuoteItem {
  if (quantity < 1) throw new QuoteError("bad_request", "Choose at least one place.");
  const taxable = e.price * quantity;
  const tax = taxOn(taxable, e.gstBps);
  return {
    kind: "experience",
    ref: { experienceId: e.experienceId, slotId: e.slotId, supplierId: e.supplierId ?? null, places: placesFor(e.priceUnit, quantity) },
    description: `${e.name} · ${e.startTime.slice(0, 5)}${e.priceUnit === "booking" ? "" : ` · ${quantity} ${UNIT_WORD[e.priceUnit][quantity > 1 ? 1 : 0]}`}`,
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

export type PaymentOption = "full" | "advance_online" | "advance_on_arrival";

export type PaymentRules = {
  advanceBps: number;
  balanceDaysBefore: number;
  payOnArrival: boolean;
  /** Festival dates are always paid in full. */
  festival: boolean;
};

export type PaymentChoice = {
  option: PaymentOption;
  dueNow: Paise;
  balance: Paise;
  /** The day the balance is due: before arrival online, or the check-in day when paid on arrival. */
  balanceDueDate: string | null;
};

export type ComponentInfo = {
  componentId: string;
  supplierId: string | null;
  name: string;
  kind: string;
  priceUnit: "booking" | "person" | "couple" | "hour";
  price: Paise;
  netCost: Paise;
  gstBps: number;
  hsnSac: string;
};

/** Units of a tier component for a party: per booking, per guest, per couple (rounded up) or per hour. */
export function componentUnits(unit: ComponentInfo["priceUnit"], guests: number, quantity: number) {
  if (unit === "person") return guests * quantity;
  if (unit === "couple") return Math.ceil(guests / 2) * quantity;
  return quantity;
}

/** One part of a tier (a transfer, a boat, a dinner) on its service date, with its own GST rate. */
export function priceComponent(c: ComponentInfo, units: number, date: string, label: string, policy: PolicySnapshot): QuoteItem {
  const taxable = c.price * units;
  const tax = taxOn(taxable, c.gstBps);
  const per = c.priceUnit === "person" ? ` · ${units} guest${units > 1 ? "s" : ""}` : c.priceUnit === "hour" ? ` · ${units} hour${units > 1 ? "s" : ""}` : "";
  return {
    kind: "component",
    ref: { componentId: c.componentId, supplierId: c.supplierId },
    description: `${label}: ${c.name}${per}`,
    hsnSac: c.hsnSac,
    startDate: date,
    endDate: date,
    quantity: units,
    lines: [{ date, unit: 0, taxable, gst_bps: c.gstBps, tax, net_cost: c.netCost * units }],
    taxable,
    tax,
    total: taxable + tax,
    netCost: c.netCost * units,
    paymentRule: "advance",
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
  /** The ways this booking can be paid, and the one chosen. */
  options: PaymentChoice[];
  paymentOption: PaymentOption;
  dueNow: Paise;
  balance: Paise;
  balanceDueDate: string | null;
  /** Why only full payment is offered, if so. */
  fullOnlyReason: "festival" | "close_to_arrival" | "rate" | null;
};

/**
 * The ways a booking can be paid. In full is always offered. An advance (30%
 * by default) is offered unless the stay touches festival dates, arrival is
 * already inside the balance window, or a rate plan takes full payment only.
 * With an advance, the balance is paid online by the due date or, if
 * WanderMate allows it, on arrival.
 */
export function paymentChoices(items: QuoteItem[], checkIn: string, today: string, rules: PaymentRules) {
  const total = sum(items.map((i) => i.total));
  const options: PaymentChoice[] = [{ option: "full", dueNow: total, balance: 0, balanceDueDate: null }];
  const balanceDueDate = addDays(checkIn, -rules.balanceDaysBefore);
  let fullOnlyReason: Totals["fullOnlyReason"] = null;
  if (rules.festival) fullOnlyReason = "festival";
  else if (balanceDueDate <= today) fullOnlyReason = "close_to_arrival";
  else if (items.some((i) => i.kind === "room" && i.paymentRule === "full")) fullOnlyReason = "rate";
  else if (rules.advanceBps > 0 && rules.advanceBps < 10_000) {
    const dueNow = Math.round((total * rules.advanceBps) / 10_000);
    options.push({ option: "advance_online", dueNow, balance: total - dueNow, balanceDueDate });
    if (rules.payOnArrival) options.push({ option: "advance_on_arrival", dueNow, balance: total - dueNow, balanceDueDate: checkIn });
  }
  return { options, fullOnlyReason };
}

/** Totals for the chosen payment option (or the first advance option, or full payment). */
export function totals(items: QuoteItem[], checkIn: string, today: string, rules: PaymentRules, chosen?: PaymentOption): Totals {
  const lines = items.flatMap((i) => i.lines);
  const byRate = new Map<number, { gst_bps: number; taxable: Paise; tax: Paise }>();
  for (const l of lines) {
    const r = byRate.get(l.gst_bps) ?? { gst_bps: l.gst_bps, taxable: 0, tax: 0 };
    r.taxable += l.taxable;
    r.tax += l.tax;
    byRate.set(l.gst_bps, r);
  }
  const { options, fullOnlyReason } = paymentChoices(items, checkIn, today, rules);
  const pick = options.find((o) => o.option === chosen) ?? options.find((o) => o.option === "advance_online") ?? options[0];
  return {
    taxable: sum(items.map((i) => i.taxable)),
    tax: sum(items.map((i) => i.tax)),
    total: sum(items.map((i) => i.total)),
    taxByRate: [...byRate.values()].sort((a, b) => a.gst_bps - b.gst_bps),
    options,
    paymentOption: pick.option,
    dueNow: pick.dueNow,
    balance: pick.balance,
    balanceDueDate: pick.balanceDueDate,
    fullOnlyReason,
  };
}

// ---------------------------------------------------------------- on-request deadline

const IST_OFFSET_MS = 330 * 60_000;

/**
 * The hotel's deadline to answer an on-request booking: `hours` counted only
 * between `dayStart` and `dayEnd` o'clock, India time. A booking paid at 9:30 pm
 * with 2 hours to answer is due at 9:30 am the next day.
 */
export function respondDeadline(now: Date, hours: number, dayStart = 8, dayEnd = 22): Date {
  let left = hours * 3_600_000;
  // Work in India time as if it were UTC, then shift back.
  let t = now.getTime() + IST_OFFSET_MS;
  for (let guard = 0; guard < 400; guard++) {
    const day = Math.floor(t / 86_400_000) * 86_400_000;
    const open = day + dayStart * 3_600_000;
    const close = day + dayEnd * 3_600_000;
    if (t < open) t = open;
    if (t >= close) {
      t = day + 86_400_000 + dayStart * 3_600_000;
      continue;
    }
    if (t + left <= close) return new Date(t + left - IST_OFFSET_MS);
    left -= close - t;
    t = day + 86_400_000 + dayStart * 3_600_000;
  }
  return new Date(t - IST_OFFSET_MS);
}

/** The standard cancellation policy from settings, as a snapshot. */
export function standardPolicy(tiers: PolicyTier[]): PolicySnapshot {
  const sorted = [...tiers].sort((a, b) => b.days_before - a.days_before);
  const parts = sorted.map((t, i) =>
    i === 0 && t.refund_bps === 10_000
      ? `Free cancellation until ${t.days_before} days before check-in`
      : `${t.refund_bps / 100}% refund until ${t.days_before} days before`,
  );
  return {
    name: "Standard",
    summary: `${parts.join(", ")}, then non-refundable.`,
    non_refundable: false,
    tiers: sorted,
  };
}

/** Festival bookings: non-refundable, with free date changes if the hotel has rooms. */
export function festivalPolicy(freeDateChanges: number, festivals: string[]): PolicySnapshot {
  const change = freeDateChanges > 0 ? ` One free date change${freeDateChanges > 1 ? ` (up to ${freeDateChanges})` : ""} if the hotel has availability.` : "";
  return {
    name: "Festival",
    summary: `${festivals.join(", ")}: festival dates are non-refundable once booked.${change}`,
    non_refundable: true,
    tiers: [],
    free_date_changes: freeDateChanges,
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
  const at = (p: PolicySnapshot) => (p.starts_at ? new Date(p.starts_at) : startsAt);
  const penalty = sum(items.map((i) => i.total - Math.round((i.total * refundBpsAt(i.policy, at(i.policy), now)) / 10_000)));
  const retained = Math.min(paid, penalty);
  return { retained, refund: paid - retained, creditValue: total - retained };
}

/** Plain-language policy, e.g. for the voucher. */
export function describePolicy(policy: PolicySnapshot, checkIn: string): string[] {
  if (policy.non_refundable) {
    const n = policy.free_date_changes ?? 0;
    return [
      "Non-refundable once booked.",
      ...(n > 0 ? [`You can change your dates ${n === 1 ? "once" : `up to ${n} times`} free of charge, if the hotel has rooms on the new dates.`] : []),
    ];
  }
  const tiers = [...policy.tiers].sort((a, b) => b.days_before - a.days_before);
  const out = tiers.map(
    (t) =>
      `Cancel before check-in time on ${formatDate(addDays(checkIn, -t.days_before))} (${t.days_before} day${t.days_before === 1 ? "" : "s"} before): ${t.refund_bps === 10_000 ? "full refund" : `${t.refund_bps / 100}% refund`}.`,
  );
  out.push("After that: non-refundable.");
  return out;
}

export const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
