import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { GrievanceForm } from "@/components/stays/grievance-form";
import { StaysBand } from "@/components/stays/ui";
import { legalPages } from "@/lib/stays/legal";
import { getSettings } from "@/lib/stays/settings";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = legalPages(await getSettings()).find((p) => p.slug === slug);
  return page ? pageMeta({ title: `${page.title} · Curated Stays`, description: page.intro, path: `/stays/legal/${slug}` }) : {};
}

export default async function LegalPage({ params }: Props) {
  const { slug } = await params;
  const page = legalPages(await getSettings()).find((p) => p.slug === slug);
  if (!page) notFound();
  return (
    <>
      <StaysBand label="Curated Stays · policies" title={page.title} intro={page.intro} />
      <div role="note" className="border-b border-amber-300 bg-amber-50 text-amber-950">
        <p className="wrap py-3 text-sm">Draft wording for review by WanderMate&apos;s lawyer before launch.</p>
      </div>
      <div className="wrap max-w-3xl py-14 md:py-20">
        {page.sections.map((s) => (
          <section key={s.h} className="mt-10 first:mt-0">
            <h2 className="display text-3xl">{s.h}</h2>
            {s.p.map((p) => (
              <p key={p} className="mt-3 leading-relaxed text-ink-2">
                {p}
              </p>
            ))}
          </section>
        ))}
        {slug === "grievance" ? (
          <section className="mt-14">
            <h2 className="display text-3xl">Raise a complaint</h2>
            <div className="mt-6">
              <GrievanceForm />
            </div>
          </section>
        ) : null}
      </div>
    </>
  );
}
