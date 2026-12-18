import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { StaysLegalStrip } from "@/components/stays/ui";
import { UtmCapture } from "@/components/stays/utm";
import { staysConfig } from "@/lib/stays/config";

// Kept out of search engines until WanderMate switches indexing on for launch.
export const metadata: Metadata = process.env.STAYS_INDEX === "1" ? {} : { robots: { index: false, follow: false } };

export default function StaysLayout({ children }: { children: React.ReactNode }) {
  if (!staysConfig.enabled) notFound();
  return (
    <>
      <UtmCapture />
      {children}
      <StaysLegalStrip />
    </>
  );
}
