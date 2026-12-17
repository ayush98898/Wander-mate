"use client";

export function PrintButton({ label = "Download or print (PDF)" }: { label?: string }) {
  return (
    <button type="button" onClick={() => window.print()} className="label min-h-12 border border-ink px-5 hover:bg-ink hover:text-bone print:hidden">
      {label}
    </button>
  );
}
