"use client";

import { BookOpen, Compass, House, MapPin } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { WhatsAppIcon } from "@/components/site/icons";
import { whatsappLink } from "@/lib/content";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "Home", Icon: House },
  { href: "/destinations", label: "Places", Icon: MapPin },
  { href: "/journeys", label: "Tours", Icon: Compass },
  { href: "/travel-guides", label: "Guides", Icon: BookOpen },
];

/** Phone only: an app-style tab bar fixed to the bottom of the screen. */
export function BottomNav() {
  const pathname = usePathname();
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  // Journey pages with their own booking bar take this place on phones.
  if (pathname === "/journeys/kashi-premium") return null;

  return (
    <nav
      aria-label="Quick links"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-bone/95 pb-[env(safe-area-inset-bottom,0px)] backdrop-blur-md md:hidden"
    >
      <ul className="grid h-16 grid-cols-5">
        {items.map(({ href, label, Icon }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={active(href) ? "page" : undefined}
              className={cn(
                "flex h-full flex-col items-center justify-center gap-1 text-[0.68rem] font-medium",
                active(href) ? "text-ochre" : "text-smoke",
              )}
            >
              <Icon className="size-5" strokeWidth={1.6} aria-hidden />
              {label}
            </Link>
          </li>
        ))}
        <li>
          <a
            href={whatsappLink("Namaste WanderMate! I'd like to plan a trip.")}
            target="_blank"
            rel="noreferrer"
            className="flex h-full flex-col items-center justify-center gap-1 text-[0.68rem] font-medium text-smoke"
          >
            <WhatsAppIcon className="size-5 text-[#25D366]" aria-hidden />
            Chat
          </a>
        </li>
      </ul>
    </nav>
  );
}
