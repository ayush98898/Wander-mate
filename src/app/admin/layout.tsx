import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { staysConfig } from "@/lib/stays/config";

export const metadata: Metadata = { title: "Stays admin", robots: { index: false, follow: false } };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  if (!staysConfig.enabled) notFound();
  return (
    <div className="min-h-screen bg-bone">
      {/* Room for the site header, which sits over the top of every page. */}
      <div className="h-16 bg-ink md:h-20" />
      {children}
    </div>
  );
}
