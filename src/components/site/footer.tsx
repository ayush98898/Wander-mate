import Link from "next/link";

import { HideOnHome } from "@/components/site/hide-on-home";
import { InstagramIcon, WhatsAppIcon } from "@/components/site/icons";
import { Btn } from "@/components/site/ui";
import { site, whatsappLink } from "@/lib/content";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-ink text-bone">
      <div className="wrap pt-14 md:pt-20">
        <HideOnHome>
          <div data-footer-cta className="flex flex-col items-center border-b border-bone/12 pb-16 text-center md:pb-24">
            <p className="label text-gold">Design your journey</p>
            <span aria-hidden className="mt-4 block h-px w-16 bg-gold" />
            <p className="display mt-6 max-w-3xl text-[2.6rem] leading-[1.04] md:text-[4.4rem]">
              Every journey begins with a conversation.
            </p>
            <p className="mt-5 max-w-md text-[0.95rem] leading-relaxed text-bone/70">
              Tell a travel designer where you would like to go. We will shape it around you.
            </p>
            <div className="mt-9 grid w-full max-w-md gap-3 sm:grid-cols-2">
              <Btn href="/plan" variant="light">
                Plan your journey
              </Btn>
              <Btn href={whatsappLink("Namaste WanderMate! I'd like to plan a journey.")} variant="line-light">
                WhatsApp us
              </Btn>
            </div>
          </div>
        </HideOnHome>

        <div className="grid gap-10 py-14 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="label text-bone/45">Destinations</p>
            <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2.5">
              {[
                ["rajputana", "Rajasthan"],
                ["kerala", "Kerala"],
                ["ladakh", "Ladakh"],
                ["kashi", "Varanasi"],
                ["agra", "Agra"],
                ["kyoto", "Kyoto"],
                ["jordan", "Petra"],
                ["java-bali", "Bali"],
                ["cambodia", "Angkor"],
                ["egypt", "Egypt"],
              ].map(([slug, label]) => (
                <li key={slug}>
                  <Link href={`/destinations/${slug}`} className="ul">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="label text-bone/45">Discover</p>
            <ul className="mt-5 space-y-2.5">
              {[
                ["/journeys", "All journeys"],
                ["/travel-guides", "Travel guides"],
                ["/experiences", "Experiences"],
                ["/journal", "Journal"],
                ["/about", "About WanderMate"],
                ["/plan", "Plan a journey"],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="ul">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="label text-bone/45">Contact</p>
            <ul className="mt-5 space-y-2.5">
              <li>
                <a
                  href={whatsappLink("Namaste WanderMate!")}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 hover:text-ochre-lit"
                >
                  <WhatsAppIcon className="size-4" /> {site.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={site.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 hover:text-ochre-lit"
                >
                  <InstagramIcon className="size-4" /> {site.instagramHandle}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="wrap flex flex-col gap-2 border-t border-bone/12 pt-6 pb-24 text-bone/45 sm:flex-row sm:justify-between sm:pb-28">
        <p className="label">© {new Date().getFullYear()} {site.legalName} · GSTIN {site.gstin}</p>
        <p className="label flex gap-6">
          <Link href="/privacy" className="hover:text-bone">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-bone">
            Booking terms
          </Link>
          <span>Designed by Ayush Singh</span>
        </p>
      </div>
    </footer>
  );
}
