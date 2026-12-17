import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { PrintButton } from "@/components/stays/print-button";
import { bookingDetail } from "@/lib/stays/booking";
import { getSettings } from "@/lib/stays/settings";
import { one } from "@/lib/stays/db";
import { checkManageKey } from "@/lib/stays/http";
import { formatDate, formatINRExact } from "@/lib/stays/money";
import { describePolicy } from "@/lib/stays/quote";

export const metadata: Metadata = { title: "Booking voucher", robots: { index: false, follow: false } };

type Props = { params: Promise<{ code: string }>; searchParams: Promise<Record<string, string | undefined>> };

/** The voucher the guest shows at check-in. Print, or save as PDF from the print dialog. */
export default async function Voucher({ params, searchParams }: Props) {
  await connection();
  const support = (await getSettings()).contacts;
  const { code } = await params;
  const { k } = await searchParams;
  const row = await one<{ id: string }>(`SELECT id FROM bookings WHERE code = upper($1)`, [decodeURIComponent(code)]);
  if (!row || !checkManageKey(row.id, k)) notFound();
  const b = (await bookingDetail(row.id))!;
  if (!["confirmed", "checked_in", "completed"].includes(b.status)) notFound();
  const policy = b.items.find((i) => i.kind === "room")?.cancellation_policy;
  return (
    <>
    <div aria-hidden className="h-16 bg-ink md:h-20 print:hidden" />
    <article className="mx-auto max-w-3xl bg-white px-6 pt-10 pb-16 text-ink print:pt-0">
      <div className="flex items-start justify-between gap-6">
        <div>
          <p className="label">WanderMate Curated Stays · Booking voucher</p>
          <h1 className="display mt-3 text-5xl">{b.property_name}</h1>
          <p className="mt-2 text-sm">{b.address}</p>
        </div>
        <div className="text-right">
          <p className="label">Booking ID</p>
          <p className="display text-3xl">{b.code}</p>
        </div>
      </div>
      <dl className="mt-8 grid grid-cols-2 gap-4 border-y border-ink/15 py-5 text-sm sm:grid-cols-4">
        <div><dt className="label">Lead guest</dt><dd className="mt-1">{b.guest_name}</dd></div>
        <div><dt className="label">Nationality</dt><dd className="mt-1">{b.nationality}</dd></div>
        <div><dt className="label">Check-in</dt><dd className="mt-1">{formatDate(b.check_in)} from {b.check_in_time.slice(0, 5)}</dd></div>
        <div><dt className="label">Check-out</dt><dd className="mt-1">{formatDate(b.check_out)} by {b.check_out_time.slice(0, 5)}</dd></div>
        <div><dt className="label">Guests</dt><dd className="mt-1">{b.adults} adults{b.children ? `, ${b.children} children` : ""}</dd></div>
        <div><dt className="label">Arrival</dt><dd className="mt-1">{b.arrival_time ?? "Not given"}</dd></div>
        <div className="col-span-2"><dt className="label">Requests</dt><dd className="mt-1">{b.special_requests ?? "None"}</dd></div>
      </dl>
      <h2 className="label mt-8">Booked{b.tier_name ? `: ${b.tier_name}` : ""}</h2>
      <ul className="mt-2 space-y-1 text-sm">
        {b.items.map((i, n) => (
          <li key={n}>
            {i.description}
            {i.kind !== "room" ? ` · ${formatDate(i.start_date)}` : ""}
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm">
        Total {formatINRExact(b.grand_total)} incl. GST · paid {formatINRExact(b.amount_paid - b.amount_refunded)}
        {b.grand_total > b.amount_paid - b.amount_refunded ? ` · balance ${formatINRExact(b.grand_total - (b.amount_paid - b.amount_refunded))} due before arrival` : ""}
      </p>
      {policy ? (
        <>
          <h2 className="label mt-8">Cancellation policy</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {describePolicy(policy, b.check_in).map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </>
      ) : null}
      <p className="mt-8 text-sm">
        Please carry a government photo ID for every guest. Guests from outside India: your passport and visa, for the hotel&apos;s Form C.
      </p>
      <p className="mt-2 text-sm">
        WanderMate concierge: {support.supportPhone} · {support.supportEmail}
      </p>
      <div className="mt-10">
        <PrintButton />
      </div>
    </article>
    </>
  );
}
