import type { ReactNode } from "react";

/** Each page fades in softly on arrival (CSS only, so it never hides content from search engines). */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="page-in">{children}</div>;
}
