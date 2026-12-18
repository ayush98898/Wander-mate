"use client";

import { useEffect } from "react";

const KEY = "wm_stays_source";

/** Remember where the guest came from (UTM, referrer, landing page) for this visit only. */
export function UtmCapture() {
  useEffect(() => {
    if (sessionStorage.getItem(KEY)) return;
    const qs = new URLSearchParams(location.search);
    const src: Record<string, string> = { landing: location.pathname };
    for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"]) {
      const v = qs.get(k);
      if (v) src[k] = v;
    }
    if (document.referrer && !document.referrer.startsWith(location.origin)) src.referrer = document.referrer;
    sessionStorage.setItem(KEY, JSON.stringify(src));
  }, []);
  return null;
}

export function readSource(): Record<string, string> {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "{}");
  } catch {
    return {};
  }
}
