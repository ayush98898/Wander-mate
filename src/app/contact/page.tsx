import type { Metadata } from "next";

import { PageHero } from "@/components/site/page-hero";
import { legalEntity, site, whatsappLink } from "@/lib/content";
import { breadcrumbs, JsonLd, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Contact us",
  description: "Reach WanderMate in Varanasi by WhatsApp, phone or email. Company details for WanderMate Journeys LLP.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <JsonLd data={breadcrumbs([["Contact us", "/contact"]])} />
      <PageHero image="/images/ghats-evening.jpg" label="Contact" title="Talk to us in Varanasi." intro="We answer WhatsApp and email every day, usually within a few hours." />
      <div className="wrap grid gap-14 py-16 md:grid-cols-2 md:py-24">
        <section aria-labelledby="reach">
          <h2 id="reach" className="display text-4xl">
            Reach us
          </h2>
          <dl className="mt-8 space-y-6">
            <div>
              <dt className="label text-smoke">WhatsApp and phone</dt>
              <dd className="mt-2 text-lg">
                <a className="ul" href={whatsappLink("Namaste WanderMate!")} target="_blank" rel="noreferrer">
                  {site.phoneDisplay}
                </a>
              </dd>
            </div>
            <div>
              <dt className="label text-smoke">Email</dt>
              <dd className="mt-2 text-lg">
                <a className="ul" href={`mailto:${site.email}`}>
                  {site.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="label text-smoke">Office</dt>
              <dd className="mt-2 leading-relaxed">{site.address}</dd>
            </div>
          </dl>
        </section>
        <section aria-labelledby="company">
          <h2 id="company" className="display text-4xl">
            Company details
          </h2>
          <dl className="mt-8 space-y-6">
            <div>
              <dt className="label text-smoke">Legal name</dt>
              <dd className="mt-2 text-lg">{legalEntity.name}</dd>
            </div>
            <div>
              <dt className="label text-smoke">GSTIN</dt>
              <dd className="mt-2 font-mono">{legalEntity.gstin}</dd>
            </div>
            <div>
              <dt className="label text-smoke">Principal place of business</dt>
              <dd className="mt-2 leading-relaxed">{legalEntity.address}</dd>
            </div>
          </dl>
        </section>
      </div>
    </>
  );
}
