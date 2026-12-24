"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useState } from "react";

import { feelings } from "@/lib/content";
import { cn } from "@/lib/utils";

type Option = { value: string; label: string };

const where: Option[] = [
  { value: "rajputana", label: "Rajasthan" },
  { value: "kerala", label: "Kerala" },
  { value: "ladakh", label: "Ladakh" },
  { value: "kashi", label: "Varanasi" },
  { value: "kyoto", label: "Kyoto" },
  { value: "jordan", label: "Petra" },
  { value: "java-bali", label: "Bali" },
  { value: "", label: "Not sure yet" },
];
const lengths: Option[] = [
  { value: "3", label: "A long weekend" },
  { value: "5", label: "Five nights" },
  { value: "7", label: "A week" },
  { value: "10", label: "Ten nights" },
  { value: "14", label: "Two weeks" },
];

/**
 * A three-question opening to the full planner: where, how long, what draws you.
 * Answers travel to /plan in the address, where a travel designer's form takes over.
 */
export function JourneyDesigner() {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [dest, setDest] = useState<string | null>(null);
  const [nights, setNights] = useState<string | null>(null);
  const [feel, setFeel] = useState<string | null>(null);

  const questions = [
    { q: "Where would you like to go?", options: where, value: dest, set: setDest },
    { q: "For how long?", options: lengths, value: nights, set: setNights },
    {
      q: "What draws you?",
      options: feelings.map((f) => ({ value: f.id, label: f.label })),
      value: feel,
      set: setFeel,
    },
  ];
  const done = step >= questions.length;

  const params = new URLSearchParams();
  if (dest) params.set("destination", dest);
  if (nights) params.set("nights", nights);
  if (feel) params.set("feeling", feel);
  const href = `/plan${params.toString() ? `?${params}` : ""}`;

  const pick = (set: (v: string) => void, v: string) => {
    set(v);
    setStep((s) => s + 1);
  };

  return (
    <div className="mx-auto max-w-4xl">
      {/* Progress */}
      <ol className="mb-10 flex items-center justify-center gap-3" aria-label="Progress">
        {[...questions, { q: "Your journey" }].map((qq, i) => (
          <li key={qq.q} className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => i <= step && setStep(i)}
              disabled={i > step}
              aria-label={`Step ${i + 1}: ${qq.q}`}
              aria-current={i === step ? "step" : undefined}
              className={cn(
                "label flex size-9 cursor-pointer items-center justify-center rounded-full border text-[0.7rem] transition-colors duration-300 disabled:cursor-default",
                i === step ? "border-gold bg-gold text-bone" : i < step ? "border-gold text-gold" : "border-ink/15 text-smoke",
              )}
            >
              {String(i + 1).padStart(2, "0")}
            </button>
            {i < questions.length ? <span aria-hidden className={cn("h-px w-8 md:w-14", i < step ? "bg-gold" : "bg-ink/15")} /> : null}
          </li>
        ))}
      </ol>

      <div className="relative min-h-[17rem] md:min-h-[14rem]">
        <AnimatePresence mode="wait" initial={false}>
          {!done ? (
            <motion.fieldset
              key={step}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -12 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="text-center"
            >
              <legend className="display mx-auto text-[2rem] leading-tight text-ink md:text-5xl">{questions[step].q}</legend>
              <div className="mt-8 flex flex-wrap justify-center gap-2.5 md:mt-10 md:gap-3">
                {questions[step].options.map((o) => (
                  <button
                    key={o.label}
                    type="button"
                    aria-pressed={questions[step].value === o.value}
                    onClick={() => pick(questions[step].set, o.value)}
                    className={cn(
                      "min-h-11 cursor-pointer border px-5 text-[0.95rem] transition-colors duration-300",
                      questions[step].value === o.value
                        ? "border-ink bg-ink text-bone"
                        : "border-ink/15 text-ink hover:border-gold hover:text-gold",
                    )}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </motion.fieldset>
          ) : (
            <motion.div
              key="done"
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="text-center"
            >
              <p className="display text-[2rem] leading-tight text-ink md:text-5xl">
                Lovely. Let&rsquo;s design it <em>together.</em>
              </p>
              <p className="mx-auto mt-4 max-w-md text-[0.95rem] text-smoke">
                A few more details and a travel designer will reply, usually within two hours.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link href={href} className="label flex h-12 items-center justify-center bg-ink px-8 text-bone transition-colors duration-300 hover:bg-gold">
                  Continue
                </Link>
                <button type="button" onClick={() => setStep(0)} className="label min-h-11 cursor-pointer px-4 text-smoke hover:text-ink">
                  Start again
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
