import type { Metadata } from "next";

import { Suspense } from "react";

import { Planner } from "@/components/site/planner";
import { PlannerFromUrl } from "@/components/site/planner-from-url";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Plan a Heritage Journey",
  description:
    "Tell us who\u2019s travelling, when, and how you want to feel. A WanderMate travel designer replies on WhatsApp with a tailored itinerary.",
  path: "/plan",
});

export default function PlanPage() {
  return (
    <section className="bg-ivory pt-32 pb-20 md:pt-40 md:pb-28">
      <div className="wrap">
        <div className="mx-auto mb-12 flex max-w-3xl flex-col items-center text-center md:mb-16">
          <p className="label text-gold">Plan your journey · 6 short steps</p>
          <span aria-hidden className="mt-4 block h-px w-16 bg-gold" />
          <h1 className="display mt-6 text-[2.9rem] leading-[1.02] text-ink md:text-[5rem]">Begin with a conversation</h1>
          <p className="mt-5 max-w-lg text-[0.98rem] leading-relaxed text-smoke md:text-lg">
            Share a few details and a travel designer will shape a journey around you: the places, the people and the hours of the day that matter.
          </p>
        </div>
        <Suspense fallback={<Planner />}>
          <PlannerFromUrl />
        </Suspense>
      </div>
    </section>
  );
}
