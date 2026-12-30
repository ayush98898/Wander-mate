import type { Metadata } from "next";
import Link from "next/link";

import { site, whatsappLink } from "@/lib/content";
import { breadcrumbs, JsonLd, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Booking Terms & Cancellation",
  description:
    "How booking, payment, changes and cancellation work when you travel with WanderMate: a 50% advance confirms, the balance is due before travel, and every charge is set out in writing first.",
  path: "/terms",
});

const UPDATED = "30 December 2026";

/** The general terms. Festival and fixed-date packages add their own, shown on their pages. */
const sections: { id: string; title: string; body: React.ReactNode }[] = [
  {
    id: "scope",
    title: "What these terms cover",
    body: (
      <>
        <p>
          These terms apply to every journey you book with WanderMate: private journeys, group departures, signature routes and tailor-made trips.
          Some festival packages, such as Dev Deepawali, depend on seats and rooms held for one night, so they carry stricter terms of their own,
          shown on their page. Where a package&rsquo;s own terms differ from these, the package&rsquo;s terms apply.
        </p>
        <p>
          WanderMate is the trading name of {site.legalName}, a limited liability partnership registered in India. GSTIN {site.gstin}.
          Registered place of business: {site.registeredAddress}.
        </p>
        <p>
          Before you pay anything, we send you a written itinerary and quote. It lists what is included and excluded, the price, the payment
          dates, and any terms that differ from these. That written quote, together with these terms, is our agreement.
        </p>
      </>
    ),
  },
  {
    id: "booking",
    title: "Booking and payment",
    body: (
      <>
        <p>A booking is confirmed once we receive a 50% advance and send you a written confirmation.</p>
        <p>
          The balance is due 7 days before you travel, unless your quote gives another date. Fixed-date packages may ask for it earlier, as
          their page says. If the balance is not paid by its due date, we may cancel the booking, and the cancellation terms below apply.
        </p>
        <p>We send a receipt for every payment.</p>
      </>
    ),
  },
  {
    id: "prices",
    title: "Prices",
    body: (
      <p>
        Your quote states whether its price includes GST and other taxes. Once your booking is confirmed, its price does not change, except
        for a change in government taxes or fees, or a change you ask for. Anything not listed as included, such as flights, personal
        expenses and tips, is not part of the price.
      </p>
    ),
  },
  {
    id: "cancellation",
    title: "If you cancel",
    body: (
      <>
        <p>
          Tell us in writing, by WhatsApp or email. The date we receive your message is the date of cancellation. Charges are a share of the
          total trip price:
        </p>
        <div className="not-prose overflow-x-auto">
          <table className="w-full border-collapse text-left text-[0.95rem]">
            <thead>
              <tr className="border-b border-ink/20">
                <th className="py-2 pr-4 font-medium">When you cancel</th>
                <th className="py-2 pr-4 font-medium">We keep</th>
                <th className="py-2 font-medium">We refund</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {[
                ["30 days or more before your trip starts", "25%", "75%"],
                ["15 to 29 days before", "50%", "50%"],
                ["7 to 14 days before", "75%", "25%"],
                ["Less than 7 days before, or no-show", "100%", "Nothing"],
              ].map(([w, k, r]) => (
                <tr key={w} className="border-b border-ink/10">
                  <td className="py-2 pr-4">{w}</td>
                  <td className="py-2 pr-4">{k}</td>
                  <td className="py-2">{r}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>There is no refund for parts of the journey you choose to skip once it has started, such as a meal, a visit or a night.</p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes instead of cancelling",
    body: (
      <ul>
        <li>
          <strong>Send someone in your place:</strong> free, if you tell us at least 7 days before the trip starts.
        </li>
        <li>
          <strong>Private journeys:</strong> you can move to new dates once, free, if you ask at least 15 days before. Any difference in hotel
          rates is charged or refunded.
        </li>
        <li>
          <strong>Group departures:</strong> you can&rsquo;t move to other dates. If we fill your seat from a waiting list, we refund you in full,
          minus ₹5,000.
        </li>
        <li>Any other change to stays or experiences: we tell you in writing what is possible and what it costs before we make it.</li>
      </ul>
    ),
  },
  {
    id: "our-changes",
    title: "If we have to change or cancel",
    body: (
      <>
        <p>
          Sometimes timings or the order of a day change for weather, safety, crowds or a partner&rsquo;s schedule. We tell you as soon as we
          know and keep the journey as close as we can to what you booked.
        </p>
        <p>
          If we have to cancel your journey for any reason within our control, you get a full refund or another date, whichever you prefer. If a
          group departure does not fill, we tell you at least 21 days before and refund you in full.
        </p>
        <p>
          If weather, floods, government orders, unrest or similar events stop the journey, we offer another date or a similar experience, and
          refund whatever our hotels and partners return to us, minus anything already used.
        </p>
      </>
    ),
  },
  {
    id: "refunds",
    title: "Refunds",
    body: (
      <p>
        Refunds are paid to the method you paid with, within 14 working days. GST is refunded according to GST rules. We strongly recommend
        travel insurance that covers cancellation, illness and medical care.
      </p>
    ),
  },
  {
    id: "on-the-journey",
    title: "On your journey",
    body: (
      <>
        <p>
          Carry valid photo identification, and a passport and visa where they are needed; hotels and some sites will not admit you without
          them. Please tell us about any medical condition or mobility need when you book, so we can plan for it.
        </p>
        <p>
          Some activities, such as boat times, temple entries and safaris, run to fixed times. If you arrive late, we cannot always hold them.
          Temples and sacred sites have their own dress codes and rules, which your guide will explain.
        </p>
      </>
    ),
  },
  {
    id: "partners",
    title: "Our partners",
    body: (
      <p>
        Hotels, drivers, boatmen, guides and other partners provide parts of your journey. We choose and check them with care, and we stay
        responsible for arranging your journey as agreed. Each partner is responsible for its own services.
      </p>
    ),
  },
  {
    id: "contact-us",
    title: "Questions and complaints",
    body: (
      <>
        <p>
          If anything is not right during your journey, tell your guide or travel designer straight away, so we can put it right there and then.
          After your journey, write to us and we will reply within 7 days.
        </p>
        <ul>
          <li>
            Email: <a href={`mailto:${site.email}`}>{site.email}</a>
          </li>
          <li>
            WhatsApp:{" "}
            <a href={whatsappLink("Namaste WanderMate, I have a question about my booking.")} target="_blank" rel="noreferrer">
              {site.phoneDisplay}
            </a>
          </li>
          <li>Post: {site.legalName}, {site.registeredAddress}</li>
        </ul>
        <p>
          These terms are governed by the laws of India. See also our <Link href="/privacy">privacy policy</Link>.
        </p>
      </>
    ),
  },
];

export default function TermsPage() {
  return (
    <>
      <JsonLd data={breadcrumbs([["Booking terms", "/terms"]])} />
      <section className="border-b border-ink/12 pt-36 pb-14 md:pt-44 md:pb-20">
        <div className="wrap">
          <p className="label text-ochre">The fine print, in plain words</p>
          <h1 className="display mt-6 max-w-4xl text-[clamp(3rem,8vw,6.5rem)] leading-[0.95]">
            Booking terms
          </h1>
          <p className="mt-8 max-w-2xl text-lg leading-relaxed text-ink-2">
            How booking, payment, changes and cancellation work. Before you pay anything, you get your itinerary and price in writing.
          </p>
          <p className="label mt-8 text-smoke">Last updated {UPDATED}</p>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="wrap grid gap-14 lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] lg:gap-20">
          <nav aria-label="On this page" className="lg:sticky lg:top-28 lg:self-start">
            <p className="label text-smoke">On this page</p>
            <ol className="mt-4 space-y-2 border-t border-ink/15 pt-4">
              {sections.map((s, i) => (
                <li key={s.id} className="flex gap-3 text-sm">
                  <span className="w-5 shrink-0 tabular-nums text-smoke">{String(i + 1).padStart(2, "0")}</span>
                  <a href={`#${s.id}`} className="text-ink-2 underline-offset-4 hover:text-ochre hover:underline">
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="min-w-0 max-w-[68ch]">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-28 border-b border-ink/12 py-10 first:pt-0">
                <p className="label text-smoke tabular-nums">{String(i + 1).padStart(2, "0")}</p>
                <h2 id={`${s.id}-h`} className="display mt-3 text-[clamp(1.9rem,3vw,2.6rem)] leading-[1.1]">
                  {s.title}
                </h2>
                <div className="mt-5 space-y-4 leading-relaxed text-ink-2 [&_a]:text-ochre [&_a]:underline [&_a]:underline-offset-4 [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
                  {s.body}
                </div>
              </section>
            ))}
            <p className="mt-10 text-sm text-smoke">
              Planning a trip? <Link href="/plan" className="text-ochre underline underline-offset-4">Plan a journey</Link> or read{" "}
              <Link href="/about" className="text-ochre underline underline-offset-4">about us</Link>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
