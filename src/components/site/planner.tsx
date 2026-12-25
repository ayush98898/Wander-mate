"use client";

import { ArrowLeft, ArrowRight, Check, Mail, Minus, Plus } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";

import { WhatsAppIcon } from "@/components/site/icons";
import { experiences, feelings, site, whatsappLink, type FeelingId } from "@/lib/content";
import { destinations, getDestination, type Destination } from "@/lib/destinations";
import { cn } from "@/lib/utils";

const parties = ["Solo", "A couple", "Family", "Friends", "A group"] as const;
/** Our three ways to travel. What each includes is set by the travel designer, not here. */
const styles = [
  { id: "classic", name: "Classic", line: "Thoughtfully planned, beautifully simple." },
  { id: "premium", name: "Premium", line: "Boutique stays and seamless, attentive care." },
  { id: "private", name: "In Private", line: "Complete privacy, the finest stays, every detail yours." },
] as const;
const steps = ["Where", "When", "Who", "Feel", "Style", "You"] as const;

/** The places shown as photographs; every other destination is in the list beneath. */
const featured = ["rajputana", "kashi", "kerala", "ladakh", "agra", "kyoto", "jordan", "java-bali", "cambodia", "egypt", "sri-lanka", "peru"];
const label = (d: Destination) => (d.slug === "rajputana" ? "Rajasthan" : d.slug === "kashi" ? "Varanasi" : d.name);
const UNSURE = "Not sure yet";

/** The next eighteen months, for "when". */
function months() {
  const now = new Date();
  return Array.from({ length: 18 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    return d.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  });
}

export type PlannerInitial = {
  feeling?: FeelingId;
  nights?: number;
  style?: (typeof styles)[number]["id"];
  /** An experience slug from the experiences page. */
  experience?: string;
  /** A destination name, as in src/lib/destinations.ts. */
  where?: string;
  /** A specific journey the traveller came from. */
  trip?: string;
  /** A destination experience, by name, chosen on the experiences page. */
  moment?: string;
};

export function Planner({ initial = {} }: { initial?: PlannerInitial }) {
  const uid = useId();
  const reduce = useReducedMotion();
  const heading = useRef<HTMLHeadingElement>(null);
  const startExperience = experiences.find((e) => e.slug === initial.experience);
  const startPlace = destinations.find((d) => d.name === initial.where) ?? (startExperience ? getDestination("kashi") : undefined);

  const [step, setStep] = useState(0);
  const [wheres, setWheres] = useState<string[]>(startPlace ? [startPlace.slug] : []);
  const [unsure, setUnsure] = useState(false);
  const [month, setMonth] = useState("");
  const [nights, setNights] = useState(initial.nights ?? 7);
  const [party, setParty] = useState<(typeof parties)[number]>("A couple");
  const [people, setPeople] = useState(2);
  const [feels, setFeels] = useState<FeelingId[]>(initial.feeling ? [initial.feeling] : []);
  const [moments, setMoments] = useState<string[]>(startExperience ? [startExperience.title] : initial.moment ? [initial.moment] : []);
  const [style, setStyle] = useState<(typeof styles)[number]["id"]>(initial.style ?? "private");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [tried, setTried] = useState(false);

  // Move focus to the step heading so screen-reader and keyboard users follow along.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    heading.current?.focus();
  }, [step]);

  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const chosen = wheres.map((s) => getDestination(s)).filter((d): d is Destination => Boolean(d));
  const placeText = unsure || !chosen.length ? UNSURE : chosen.map(label).join(", ");
  // Moments come from the places chosen; with none chosen, there is nothing to pick yet.
  const momentOptions = [
    ...(startExperience ? [{ name: startExperience.title, line: startExperience.kicker }] : []),
    ...chosen.flatMap((d) => d.experiences.map((e) => ({ name: e.name, line: `${label(d)} · ${e.line}` }))),
  ].filter((m, i, all) => all.findIndex((x) => x.name === m.name) === i);
  const styleName = styles.find((s) => s.id === style)!.name;

  const contactOk = name.trim() && (email.trim() || phone.trim());
  const message = [
    "Namaste WanderMate! I'd like to plan a journey.",
    `Where: ${placeText}`,
    initial.trip && `Journey: ${initial.trip}`,
    `When: ${month || "Flexible"}`,
    `Length: ${nights} night${nights > 1 ? "s" : ""}`,
    `Travelling: ${party} (${people} ${people === 1 ? "person" : "people"})`,
    feels.length && `I'd like to feel: ${feels.join(", ")}`,
    moments.length && `Moments: ${moments.join(", ")}`,
    `Style: ${styleName}`,
    name && `Name: ${name}`,
    email && `Email: ${email}`,
    phone && `Phone: ${phone}`,
    notes && `Notes: ${notes}`,
  ]
    .filter(Boolean)
    .join("\n");
  const mail = `mailto:${site.email}?subject=${encodeURIComponent(`A journey to ${placeText}`)}&body=${encodeURIComponent(message)}`;

  const tile = (on: boolean) =>
    cn("min-h-12 cursor-pointer border px-4 py-3 text-left transition-colors", on ? "border-ink bg-ink text-bone" : "border-ink/15 bg-bone hover:border-gold");

  const titles = ["Where would you like to go?", "When, and for how long?", "Who is travelling?", "How would you like to feel?", "How would you like to travel?", "Where should we reply?"];
  const subs = [
    "Choose one place or several. Not sure yet? A travel designer will suggest.",
    "A month is enough. Dates can wait.",
    "So we can plan rooms, pace and guides.",
    "Choose any. We shape the days around it.",
    "Every style is private and tailored. A travel designer will explain what each includes.",
    "A travel designer replies, usually within two hours, with a day-by-day plan and a quote. No payment upfront.",
  ];

  const summary: [string, string][] = [
    ["Where", initial.trip ? `${placeText} · ${initial.trip}` : placeText],
    ["When", `${month || "Flexible"} · ${nights} night${nights > 1 ? "s" : ""}`],
    ["Who", `${party}, ${people}`],
    ["Feeling", feels.length ? feels.map((f) => feelings.find((x) => x.id === f)?.label ?? f).join(", ") : "To discuss"],
    ["Style", styleName],
  ];

  return (
    <div className="grid gap-10 lg:grid-cols-[1.7fr_1fr] lg:gap-16">
      <div className="min-w-0">
        {/* Progress: named steps on larger screens, "Step 2 of 6" on phones */}
        <ol className="hidden grid-cols-6 gap-2 md:grid" aria-label="Progress">
          {steps.map((s, i) => (
            <li key={s}>
              <button type="button" onClick={() => setStep(i)} aria-current={i === step ? "step" : undefined} className="group block w-full cursor-pointer text-left">
                <span className={cn("block h-px w-full transition-colors", i <= step ? "bg-gold" : "bg-ink/15")} />
                <span className={cn("label mt-3 block", i === step ? "text-ink" : "text-smoke group-hover:text-ink")}>
                  {String(i + 1).padStart(2, "0")} · {s}
                </span>
              </button>
            </li>
          ))}
        </ol>
        <div className="md:hidden">
          <div className="h-px w-full bg-ink/15">
            <div className="h-px bg-gold transition-all duration-500" style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
          </div>
          <p className="label mt-3 text-smoke">
            Step {step + 1} of {steps.length} · {steps[step]}
          </p>
          <p className="mt-3 truncate text-[0.85rem] text-smoke">
            {placeText} · {nights}N · {people} · {styleName}
          </p>
        </div>

        <form
          className="mt-10 md:mt-12"
          onSubmit={(e) => {
            e.preventDefault();
            if (step < steps.length - 1) setStep(step + 1);
          }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.fieldset
              key={step}
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="min-h-[24rem]"
            >
              <legend className="contents">
                <h2 ref={heading} tabIndex={-1} className="display text-[2.4rem] leading-[1.04] text-ink outline-none md:text-[3.6rem]">
                  {titles[step]}
                </h2>
              </legend>
              <p className="mt-3 max-w-xl text-[0.95rem] leading-relaxed text-smoke">{subs[step]}</p>

              {step === 0 ? (
                <div className="mt-8 space-y-6">
                  <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:gap-3 lg:grid-cols-4">
                    {featured.map((slug) => {
                      const d = getDestination(slug);
                      if (!d) return null;
                      const on = wheres.includes(slug);
                      return (
                        <li key={slug}>
                          <button
                            type="button"
                            aria-pressed={on}
                            onClick={() => {
                              setWheres(toggle(wheres, slug));
                              setUnsure(false);
                            }}
                            className={cn("group relative block aspect-[4/5] w-full cursor-pointer overflow-hidden bg-ink text-left outline-offset-2", on && "ring-2 ring-gold ring-offset-2 ring-offset-ivory")}
                          >
                            {d.image ? (
                              <Image src={d.image} alt="" fill sizes="(min-width:1024px) 14vw, (min-width:640px) 30vw, 48vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
                            ) : null}
                            <span className={cn("absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent transition-opacity", on && "from-black/80")} />
                            <span className="absolute inset-x-0 bottom-0 p-3 text-bone md:p-4">
                              <span className="label block text-[0.6rem] text-bone/75">{d.group === "india" ? "India" : d.country}</span>
                              <span className="display mt-1 block text-[1.35rem] leading-tight md:text-[1.6rem]">{label(d)}</span>
                            </span>
                            {on ? (
                              <span className="absolute top-3 right-3 grid size-7 place-items-center bg-gold text-bone">
                                <Check aria-hidden className="size-4" />
                              </span>
                            ) : null}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
                    <div>
                      <label htmlFor={`${uid}-more`} className="label text-smoke">
                        Somewhere else
                      </label>
                      <select
                        id={`${uid}-more`}
                        value=""
                        onChange={(e) => {
                          if (e.target.value) setWheres((w) => (w.includes(e.target.value) ? w : [...w, e.target.value]));
                          setUnsure(false);
                        }}
                        className="mt-2 block h-12 w-full cursor-pointer border-b border-ink/30 bg-transparent font-display text-xl text-ink outline-none focus:border-gold"
                      >
                        <option value="">Choose another destination</option>
                        {destinations
                          .filter((d) => !featured.includes(d.slug))
                          .map((d) => (
                            <option key={d.slug} value={d.slug}>
                              {label(d)}
                              {d.group === "beyond" ? `, ${d.country}` : ""}
                            </option>
                          ))}
                      </select>
                    </div>
                    <button
                      type="button"
                      aria-pressed={unsure}
                      onClick={() => {
                        setUnsure(!unsure);
                        if (!unsure) setWheres([]);
                      }}
                      className={tile(unsure)}
                    >
                      <span className="font-display text-xl">Not sure yet, suggest for me</span>
                    </button>
                  </div>
                  {chosen.length ? (
                    <p className="label text-gold">
                      Chosen: {chosen.map(label).join(" · ")}
                    </p>
                  ) : null}
                </div>
              ) : null}

              {step === 1 ? (
                <div className="mt-8 grid gap-8 sm:grid-cols-2">
                  <div>
                    <label htmlFor={`${uid}-month`} className="label">
                      Travelling in <span className="text-smoke">(optional)</span>
                    </label>
                    <select
                      id={`${uid}-month`}
                      value={month}
                      onChange={(e) => setMonth(e.target.value)}
                      className="mt-3 block h-12 w-full cursor-pointer border-b border-ink/30 bg-transparent font-display text-2xl text-ink outline-none focus:border-gold"
                    >
                      <option value="">Flexible</option>
                      {months().map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <span className="label" id={`${uid}-n`}>
                      Nights in total
                    </span>
                    <div className="mt-3 border-b border-ink/30 pb-1">
                      <Stepper labelledBy={`${uid}-n`} value={nights} min={1} max={30} onChange={setNights} suffix={nights === 1 ? "night" : "nights"} />
                    </div>
                  </div>
                </div>
              ) : null}

              {step === 2 ? (
                <div className="mt-8 space-y-8">
                  <div className="grid gap-2 sm:grid-cols-3">
                    {parties.map((p) => (
                      <button
                        key={p}
                        type="button"
                        aria-pressed={party === p}
                        onClick={() => {
                          setParty(p);
                          if (p === "Solo") setPeople(1);
                          else if (p === "A couple") setPeople(2);
                          else if (people < 3) setPeople(3);
                        }}
                        className={tile(party === p)}
                      >
                        <span className="font-display text-2xl">{p}</span>
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center justify-between border-y border-ink/15 py-4">
                    <span className="label" id={`${uid}-ppl`}>
                      Number of travellers
                    </span>
                    <Stepper labelledBy={`${uid}-ppl`} value={people} min={1} max={40} onChange={setPeople} />
                  </div>
                </div>
              ) : null}

              {step === 3 ? (
                <div className="mt-8 space-y-10">
                  <div className="flex flex-wrap gap-2">
                    {feelings.map((f) => {
                      const on = feels.includes(f.id);
                      return (
                        <button key={f.id} type="button" aria-pressed={on} onClick={() => setFeels(toggle(feels, f.id))} className={tile(on)}>
                          <span className="font-display text-2xl">{f.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  {momentOptions.length ? (
                    <div>
                      <p className="label text-gold">Moments you might love</p>
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {momentOptions.slice(0, 10).map((m) => {
                          const on = moments.includes(m.name);
                          return (
                            <button
                              key={m.name}
                              type="button"
                              aria-pressed={on}
                              onClick={() => setMoments(toggle(moments, m.name))}
                              className={cn(tile(on), "flex items-start justify-between gap-3")}
                            >
                              <span>
                                <span className="block font-display text-xl">{m.name}</span>
                                <span className={cn("mt-1 block text-[0.85rem]", on ? "text-bone/70" : "text-smoke")}>{m.line}</span>
                              </span>
                              {on ? <Check aria-hidden className="mt-1 size-4 shrink-0" /> : <Plus aria-hidden className="mt-1 size-4 shrink-0 opacity-50" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <p className="text-[0.95rem] text-smoke">Choose a place in step one and we will suggest moments there.</p>
                  )}
                </div>
              ) : null}

              {step === 4 ? (
                <div className="mt-8 grid gap-3 md:grid-cols-3">
                  {styles.map((s) => (
                    <button key={s.id} type="button" aria-pressed={style === s.id} onClick={() => setStyle(s.id)} className={cn(tile(style === s.id), "py-6")}>
                      <span className="block font-display text-3xl">{s.name}</span>
                      <span className={cn("mt-2 block text-[0.9rem] leading-relaxed", style === s.id ? "text-bone/75" : "text-smoke")}>{s.line}</span>
                    </button>
                  ))}
                </div>
              ) : null}

              {step === 5 ? (
                <div className="mt-8 grid gap-8 sm:grid-cols-2">
                  <Field id={`${uid}-name`} label="Your name" value={name} onChange={setName} autoComplete="name" invalid={tried && !name.trim()} />
                  <Field id={`${uid}-email`} label="Email" value={email} onChange={setEmail} autoComplete="email" type="email" invalid={tried && !email.trim() && !phone.trim()} />
                  <Field id={`${uid}-phone`} label="Phone or WhatsApp" value={phone} onChange={setPhone} autoComplete="tel" type="tel" invalid={tried && !email.trim() && !phone.trim()} />
                  <div>
                    <label htmlFor={`${uid}-notes`} className="label">
                      Anything else? <span className="text-smoke">(optional)</span>
                    </label>
                    <textarea
                      id={`${uid}-notes`}
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="A celebration, a pace, a hotel you love"
                      className="mt-3 w-full resize-none border-b border-ink/30 bg-transparent py-2 text-lg outline-none placeholder:text-ink/30 focus:border-gold"
                    />
                  </div>
                  {tried && !contactOk ? (
                    <p role="alert" className="text-[0.9rem] text-[#9b2c2c] sm:col-span-2">
                      Please add your name, and an email or phone number so a travel designer can reply.
                    </p>
                  ) : null}
                </div>
              ) : null}
            </motion.fieldset>
          </AnimatePresence>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-ink/15 pt-6">
            <button
              type="button"
              onClick={() => setStep(Math.max(0, step - 1))}
              disabled={step === 0}
              className="label inline-flex min-h-12 cursor-pointer items-center gap-2 text-ink disabled:cursor-default disabled:opacity-30"
            >
              <ArrowLeft aria-hidden className="size-4" /> Back
            </button>
            {step < steps.length - 1 ? (
              <button type="submit" className="label inline-flex h-12 cursor-pointer items-center gap-4 bg-ink px-8 text-bone transition-colors hover:bg-gold">
                Continue <ArrowRight aria-hidden className="size-4" />
              </button>
            ) : (
              <div className="grid w-full gap-3 sm:w-auto sm:grid-cols-2">
                <a
                  href={contactOk ? whatsappLink(message) : undefined}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => {
                    if (!contactOk) {
                      e.preventDefault();
                      setTried(true);
                    }
                  }}
                  className="label inline-flex h-12 cursor-pointer items-center justify-center gap-3 bg-ink px-6 text-bone transition-colors hover:bg-gold"
                >
                  <WhatsAppIcon className="size-4 text-[#25D366]" /> Send on WhatsApp
                </a>
                <a
                  href={contactOk ? mail : undefined}
                  onClick={(e) => {
                    if (!contactOk) {
                      e.preventDefault();
                      setTried(true);
                    }
                  }}
                  className="label inline-flex h-12 cursor-pointer items-center justify-center gap-3 border border-ink/70 px-6 text-ink transition-colors hover:bg-ink hover:text-bone"
                >
                  <Mail aria-hidden className="size-4" /> Send by email
                </a>
              </div>
            )}
          </div>
        </form>
      </div>

      <aside className="hidden lg:sticky lg:top-28 lg:block lg:self-start" aria-label="Your journey so far">
        <div className="border border-gold/40 bg-bone p-8">
          <p className="label text-gold">Your journey so far</p>
          <span aria-hidden className="mt-4 block h-px w-12 bg-gold" />
          <dl className="mt-6 divide-y divide-ink/10 border-y border-ink/10 text-[0.95rem]">
            {summary.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[5.5rem_1fr] gap-3 py-3.5">
                <dt className="label pt-0.5 text-smoke">{k}</dt>
                <dd className="text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          {moments.length ? <p className="mt-4 text-[0.88rem] leading-relaxed text-smoke">Moments: {moments.join(", ")}</p> : null}
          <p className="mt-6 text-[0.88rem] leading-relaxed text-smoke">
            Prefer to talk? Call or WhatsApp{" "}
            <a href={`tel:+${site.whatsapp.replace(/\D/g, "")}`} className="text-ink underline decoration-gold underline-offset-4">
              {site.phoneDisplay}
            </a>
            , or email{" "}
            <a href={`mailto:${site.email}`} className="text-ink underline decoration-gold underline-offset-4">
              {site.email}
            </a>
            .
          </p>
        </div>
      </aside>
    </div>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  type = "text",
  autoComplete,
  invalid,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  autoComplete?: string;
  invalid?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        autoComplete={autoComplete}
        aria-invalid={invalid || undefined}
        onChange={(e) => onChange(e.target.value)}
        className={cn("mt-3 h-12 w-full border-b bg-transparent font-display text-2xl text-ink outline-none focus:border-gold", invalid ? "border-[#9b2c2c]" : "border-ink/30")}
      />
    </div>
  );
}

function Stepper({
  value,
  min,
  max,
  onChange,
  labelledBy,
  suffix,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  labelledBy: string;
  suffix?: string;
}) {
  return (
    <div role="group" aria-labelledby={labelledBy} className="flex items-center gap-5">
      <button
        type="button"
        aria-label="Decrease"
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className="grid size-11 cursor-pointer place-items-center border border-ink/20 hover:border-gold disabled:cursor-default disabled:opacity-30"
      >
        <Minus className="size-4" />
      </button>
      <output aria-live="polite" className="min-w-[5ch] text-center font-display text-3xl text-ink">
        {value}
        {suffix ? <span className="label ml-2 align-middle text-smoke">{suffix}</span> : null}
      </output>
      <button
        type="button"
        aria-label="Increase"
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className="grid size-11 cursor-pointer place-items-center border border-ink/20 hover:border-gold disabled:cursor-default disabled:opacity-30"
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}
