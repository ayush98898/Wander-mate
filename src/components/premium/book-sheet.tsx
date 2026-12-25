"use client";

import { Minus, Plus, X } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

import { WhatsAppIcon } from "@/components/site/icons";
import { site, whatsappLink } from "@/lib/content";
import { cn } from "@/lib/utils";

type Props = {
  journey: string;
  duration: string;
  hotels: string[];
  /** The label above the hotel choices ("Hotel", or "Stay style" when hotels are chosen later). */
  stayLabel?: string;
  /** The panel's kicker: "Book this journey", or "Register interest" for a place not yet open. */
  title?: string;
  /** The terms under the send buttons. */
  terms?: string;
  /** The label over the date field. */
  dateLabel?: string;
  addOns: { name: string; price: string; unit?: string }[];
};

/** Any link to #book on the page opens this booking form. */
const BOOK_HREF = "#book";

function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  return (
    <div className="flex items-center justify-between border-b border-ink/10 py-3">
      <span className="text-[0.95rem] text-ink">{label}</span>
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label={`Fewer ${label.toLowerCase()}`}
          disabled={value <= min}
          onClick={() => onChange(value - 1)}
          className="flex size-11 cursor-pointer items-center justify-center border border-ink/20 text-ink disabled:cursor-default disabled:opacity-30"
        >
          <Minus aria-hidden className="size-4" />
        </button>
        <span className="w-6 text-center font-display text-xl tabular-nums text-ink" aria-live="polite">
          {value}
        </span>
        <button
          type="button"
          aria-label={`More ${label.toLowerCase()}`}
          disabled={value >= max}
          onClick={() => onChange(value + 1)}
          className="flex size-11 cursor-pointer items-center justify-center border border-ink/20 text-ink disabled:cursor-default disabled:opacity-30"
        >
          <Plus aria-hidden className="size-4" />
        </button>
      </div>
    </div>
  );
}

/**
 * A booking request for one journey: dates, guests, hotel, add-ons and contact
 * details, sent to a travel designer on WhatsApp or by email. A bottom sheet on
 * phones, a side panel on larger screens.
 */
export function BookSheet({
  journey,
  duration,
  hotels,
  addOns,
  stayLabel = "Hotel",
  title = "Book this journey",
  terms = "Availability and your final price within 24 hours. A 50% advance confirms the booking.",
  dateLabel = "Arrival date",
}: Props) {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [date, setDate] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [rooms, setRooms] = useState(1);
  const [hotel, setHotel] = useState("No preference");
  const [extras, setExtras] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [tried, setTried] = useState(false);
  const first = useRef<HTMLInputElement>(null);
  // Rendered into <body> so no stacking context on the page can sit above it.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  // Open from any #book link, and from a shared link ending in #book.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      if (a && a.getAttribute("href") === BOOK_HREF) {
        e.preventDefault();
        setOpen(true);
      }
    };
    document.addEventListener("click", onClick, true);
    const t = window.setTimeout(() => window.location.hash === BOOK_HREF && setOpen(true), 0);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    const t = window.setTimeout(() => first.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    setSent(false);
    if (window.location.hash === BOOK_HREF) history.replaceState(null, "", window.location.pathname + window.location.search);
  };

  const today = new Date();
  today.setDate(today.getDate() + 1);
  const minDate = today.toISOString().slice(0, 10);
  const nice = date ? new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
  const missing = { date: !date, name: !name.trim(), phone: phone.replace(/\D/g, "").length < 7 };
  const ok = !missing.date && !missing.name && !missing.phone;

  const message = [
    title === "Book this journey" ? `Namaste WanderMate! I'd like to book ${journey} (${duration}).` : `Namaste WanderMate! I'm interested in ${journey} (${duration}).`,
    "",
    `${dateLabel}: ${nice}`,
    `Guests: ${adults} adult${adults === 1 ? "" : "s"}${children ? `, ${children} child${children === 1 ? "" : "ren"}` : ""}`,
    `Rooms: ${rooms}`,
    `${stayLabel}: ${hotel}`,
    extras.length ? `Add-ons: ${extras.join(", ")}` : null,
    notes.trim() ? `Notes: ${notes.trim()}` : null,
    "",
    `Name: ${name.trim()}`,
    `Phone: ${phone.trim()}`,
    email.trim() ? `Email: ${email.trim()}` : null,
  ]
    .filter((l) => l !== null)
    .join("\n");

  const send = (how: "whatsapp" | "email") => {
    setTried(true);
    if (!ok) return;
    const url =
      how === "whatsapp"
        ? whatsappLink(message)
        : `mailto:${site.email}?subject=${encodeURIComponent(`Booking: ${journey}, ${nice}`)}&body=${encodeURIComponent(message)}`;
    window.open(url, how === "whatsapp" ? "_blank" : "_self", "noopener");
    setSent(true);
  };

  const field = "mt-1.5 w-full border border-ink/20 bg-bone px-4 py-3 text-[1rem] text-ink outline-none focus:border-gold";
  const err = (on: boolean) => (tried && on ? "border-red-700/70" : "");

  if (!mounted) return null;
  return createPortal(
    <div
      className={cn("fixed inset-0 z-[60] transition-[visibility] duration-500", open ? "visible" : "invisible")}
      aria-hidden={!open}
    >
      <div
        onClick={close}
        className={cn("absolute inset-0 bg-black/50 transition-opacity duration-500", open ? "opacity-100" : "opacity-0")}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="book-title"
        className={cn(
          "absolute inset-x-0 bottom-0 flex max-h-[92svh] flex-col bg-bone transition-transform duration-500 ease-[var(--ease-expo)]",
          "md:inset-y-0 md:right-0 md:left-auto md:max-h-none md:w-[30rem]",
          open ? "translate-y-0 md:translate-x-0" : "translate-y-full md:translate-x-full md:translate-y-0",
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-ink/10 px-5 pt-5 pb-4 md:px-8 md:pt-8">
          <div>
            <p className="label text-gold">{title}</p>
            <h2 id="book-title" className="display mt-2 text-[1.9rem] leading-tight text-ink">
              {journey}
            </h2>
            <p className="mt-1 text-[0.9rem] text-smoke">{duration}</p>
          </div>
          <button type="button" onClick={close} aria-label="Close" className="flex size-11 shrink-0 cursor-pointer items-center justify-center text-ink">
            <X aria-hidden className="size-5" />
          </button>
        </div>

        {sent ? (
          <div className="flex flex-1 flex-col justify-center px-5 py-10 md:px-8">
            <p className="display text-[2rem] leading-tight text-ink">Your request is ready to send</p>
            <p className="mt-4 leading-relaxed text-smoke">
              Send the message that opened in WhatsApp or your email. {terms}
            </p>
            <p className="mt-4 text-[0.9rem] text-smoke">
              Nothing opened? WhatsApp us on <span className="text-ink select-all">{site.phoneDisplay}</span> or write to{" "}
              <span className="text-ink select-all">{site.email}</span>.
            </p>
            <button type="button" onClick={() => setSent(false)} className="label mt-8 min-h-11 cursor-pointer self-start border-b border-gold text-ink">
              Back to the form
            </button>
          </div>
        ) : (
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              send("whatsapp");
            }}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="flex-1 space-y-7 overflow-y-auto px-5 py-6 md:px-8">
              <label className="block">
                <span className="label text-smoke">{dateLabel}</span>
                <input ref={first} type="date" min={minDate} value={date} onChange={(e) => setDate(e.target.value)} className={cn(field, err(missing.date))} required />
              </label>

              <div>
                <span className="label text-smoke">Guests and rooms</span>
                <div className="mt-1.5 border-t border-ink/10">
                  <Stepper label="Adults" value={adults} min={1} max={20} onChange={setAdults} />
                  <Stepper label="Children" value={children} min={0} max={10} onChange={setChildren} />
                  <Stepper label="Rooms" value={rooms} min={1} max={10} onChange={setRooms} />
                </div>
              </div>

              <fieldset>
                <legend className="label text-smoke">{stayLabel}</legend>
                <div className="mt-2 grid gap-2">
                  {[...hotels, "No preference"].map((h) => (
                    <label key={h} className={cn("flex min-h-12 cursor-pointer items-center gap-3 border px-4", hotel === h ? "border-ink bg-ivory" : "border-ink/15")}>
                      <input type="radio" name="hotel" value={h} checked={hotel === h} onChange={() => setHotel(h)} className="accent-[#072268]" />
                      <span className="text-[0.95rem] text-ink">{h}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {addOns.length ? (
              <fieldset>
                  <legend className="label text-smoke">Add-ons (optional)</legend>
                  <div className="mt-2 grid gap-2">
                    {addOns.map((a) => {
                      const on = extras.includes(a.name);
                      return (
                        <label key={a.name} className={cn("flex min-h-12 cursor-pointer items-center gap-3 border px-4 py-2", on ? "border-ink bg-ivory" : "border-ink/15")}>
                          <input
                            type="checkbox"
                            checked={on}
                            onChange={() => setExtras((x) => (on ? x.filter((n) => n !== a.name) : [...x, a.name]))}
                            className="accent-[#072268]"
                          />
                          <span className="flex-1 text-[0.95rem] text-ink">{a.name}</span>
                          <span className="text-[0.85rem] whitespace-nowrap text-smoke">{a.price}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              ) : null}

              <div className="grid gap-4">
                <label className="block">
                  <span className="label text-smoke">Your name</span>
                  <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={cn(field, err(missing.name))} required />
                </label>
                <label className="block">
                  <span className="label text-smoke">Phone or WhatsApp</span>
                  <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" inputMode="tel" className={cn(field, err(missing.phone))} required />
                </label>
                <label className="block">
                  <span className="label text-smoke">Email (optional)</span>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className={field} />
                </label>
                <label className="block">
                  <span className="label text-smoke">Anything we should know (optional)</span>
                  <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className={field} />
                </label>
              </div>
              {tried && !ok ? (
                <p role="alert" className="text-[0.9rem] text-red-800">
                  Please add your arrival date, name and phone number.
                </p>
              ) : null}
            </div>

            <div className="border-t border-ink/10 bg-bone px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:px-8 md:pb-8">
              <p className="mb-3 text-[0.85rem] leading-relaxed text-smoke">{terms}</p>
              <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
                <button type="submit" className="label flex min-h-12 cursor-pointer items-center justify-center gap-3 bg-ink px-6 text-bone transition-colors hover:bg-gold">
                  <WhatsAppIcon className="size-5 text-[#25D366]" />
                  Send on WhatsApp
                </button>
                <button type="button" onClick={() => send("email")} className="label min-h-12 cursor-pointer border border-ink/30 px-6 text-ink transition-colors hover:border-ink">
                  By email
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}
