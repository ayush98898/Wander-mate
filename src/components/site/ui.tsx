import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type BtnProps = {
  href: string;
  children: ReactNode;
  variant?: "solid" | "line" | "light" | "line-light";
  className?: string;
  external?: boolean;
  arrow?: boolean;
};

/** Square button link, as on the homepage: navy, outlined, or white on photographs. */
export function Btn({ href, children, variant = "solid", className, external, arrow = false }: BtnProps) {
  const styles = {
    solid: "bg-ink text-bone hover:bg-gold",
    line: "border border-ink/70 text-ink hover:bg-ink hover:text-bone",
    light: "bg-bone text-ink hover:bg-ivory",
    "line-light": "border border-bone/60 text-bone hover:bg-bone hover:text-ink",
  }[variant];
  const cls = cn(
    "group label inline-flex min-h-12 cursor-pointer items-center justify-center gap-4 px-8 py-4 transition-colors duration-300",
    styles,
    className,
  );
  const inner = (
    <>
      <span>{children}</span>
      {arrow ? (
        <ArrowUpRight
          aria-hidden
          className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        />
      ) : null}
    </>
  );
  if (external || href.startsWith("http") || href.startsWith("tel:")) {
    return (
      <a href={href} target={href.startsWith("tel:") ? undefined : "_blank"} rel="noreferrer" className={cls}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}

/** Small tracked-caps eyebrow. `index` is kept for callers but no longer shown. */
export function Eyebrow({
  children,
  className,
}: {
  /** @deprecated Section numbers were removed from the design. */
  index?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <p className={cn("label flex items-center gap-3", className)}>
      <span aria-hidden className="h-px w-8 bg-gold" />
      <span>{children}</span>
    </p>
  );
}
