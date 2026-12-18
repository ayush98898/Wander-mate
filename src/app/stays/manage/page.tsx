import type { Metadata } from "next";

import { LookupForm } from "@/components/stays/lookup-form";
import { StaysBand } from "@/components/stays/ui";

export const metadata: Metadata = { title: "Manage your booking", robots: { index: false, follow: false } };

export default function ManageLookup() {
  return (
    <>
      <StaysBand label="Curated Stays" title={<>Manage your <em>booking</em></>} intro="View your booking, download the voucher and GST invoice, pay a balance, cancel or ask for a change." />
      <div className="wrap py-14 md:py-20">
        <LookupForm />
        <p className="mt-8 max-w-md text-sm text-smoke">Your booking ID is in the confirmation email and SMS, and starts with WMS-.</p>
      </div>
    </>
  );
}
