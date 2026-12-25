import { WhatsAppIcon } from "@/components/site/icons";

/** Phone only: a booking bar fixed to the foot of the screen, in place of the site's tab bar. */
export function BookingBar({ name, note, book, whatsapp, label = "Book now" }: { name: string; note: string; book: string; label?: string; whatsapp: string }) {
  return (
    <div data-bookbar className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-bone/95 pb-[env(safe-area-inset-bottom,0px)] backdrop-blur-md md:hidden">
      <div className="flex h-16 items-center gap-3 px-4">
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-[1.1rem] leading-tight text-ink">{name}</p>
          <p className="label mt-0.5 truncate text-smoke">{note}</p>
        </div>
        <a
          href={whatsapp}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat with a travel designer on WhatsApp"
          className="flex size-11 shrink-0 items-center justify-center border border-ink/20"
        >
          <WhatsAppIcon className="size-5 text-[#25D366]" />
        </a>
        <a href={book} className="label flex h-11 shrink-0 items-center bg-ink px-6 text-bone">
          {label}
        </a>
      </div>
    </div>
  );
}
