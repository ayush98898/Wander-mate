import type { Metadata } from "next";
import { connection } from "next/server";

import { HotelRespond } from "@/components/stays/hotel-respond";
import { StaysBand } from "@/components/stays/ui";
import { bookingDetail, bookingForHotelToken } from "@/lib/stays/booking";
import { formatDate } from "@/lib/stays/money";

export const metadata: Metadata = { title: "On-request booking", robots: { index: false, follow: false } };

/** The page behind the Accept / Decline link sent to the hotel. Shows only what the hotel needs. */
export default async function HotelRespondPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  await connection();
  const { token } = await searchParams;
  const t = token ? await bookingForHotelToken(token) : undefined;
  const b = t ? await bookingDetail(t.booking_id) : null;
  const usable = t && b && !t.used_at && new Date(t.expires_at) > new Date() && b.status === "on_request";
  return (
    <>
      <StaysBand label="WanderMate · hotel confirmation" title={b ? `Booking ${b.code}` : "Link not valid"} />
      <div className="wrap py-14">
        {b ? (
          <>
            <dl className="grid max-w-2xl grid-cols-2 gap-4 text-sm">
              <div><dt className="label text-smoke">Property</dt><dd className="mt-1">{b.property_name}</dd></div>
              <div><dt className="label text-smoke">Dates</dt><dd className="mt-1">{formatDate(b.check_in)} to {formatDate(b.check_out)}</dd></div>
              <div><dt className="label text-smoke">Rooms</dt><dd className="mt-1">{b.items.filter((i) => i.kind === "room").map((i) => i.description).join("; ")}</dd></div>
              <div><dt className="label text-smoke">Guests</dt><dd className="mt-1">{b.adults} adults{b.children ? `, ${b.children} children` : ""}</dd></div>
              <div><dt className="label text-smoke">Lead guest</dt><dd className="mt-1">{b.guest_name} ({b.nationality})</dd></div>
              <div><dt className="label text-smoke">Answer by</dt><dd className="mt-1">{b.respond_by ? new Date(b.respond_by).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }) : "—"}</dd></div>
            </dl>
            {usable ? <HotelRespond token={token!} /> : <p className="mt-8">This booking has already been answered, or the time to answer has passed.</p>}
          </>
        ) : (
          <p>This link is not valid. Please contact WanderMate.</p>
        )}
      </div>
    </>
  );
}
