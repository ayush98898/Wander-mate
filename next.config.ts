import type { NextConfig } from "next";

// STATIC_EXPORT=1 builds a plain static site in out/ (for static hosts such as a
// Wix instant site). Redirects need a server, so they're only on in normal builds.
const isExport = process.env.STATIC_EXPORT === "1";

// A Vercel preview with a database runs Curated Stays (see src/lib/stays/env.ts),
// so show its menu link there too. Production still needs NEXT_PUBLIC_STAYS_ENABLED=1.
const staysPreview =
  process.env.VERCEL_ENV === "preview" && Boolean(process.env.DATABASE_URL || process.env.POSTGRES_URL) && process.env.STAYS_ENABLED !== "0";

const nextConfig: NextConfig = isExport
  ? {
      output: "export",
      trailingSlash: true,
      images: { unoptimized: true },
    }
  : {
      ...(staysPreview && !process.env.NEXT_PUBLIC_STAYS_ENABLED ? { env: { NEXT_PUBLIC_STAYS_ENABLED: "1" } } : {}),
      // Keep v1 URLs working after the v2 information architecture.
      redirects() {
        return [
          { source: "/packages", destination: "/journeys", permanent: true },
          { source: "/banaras-unfiltered", destination: "/packages/banaras-unfiltered", permanent: true },
          { source: "/journeys/banaras-unfiltered", destination: "/packages/banaras-unfiltered", permanent: true },
          { source: "/enquire", destination: "/plan", permanent: true },
          { source: "/dev-deepawali", destination: "/packages/dev-deepawali-2026", permanent: true },
          { source: "/journeys/dev-deepawali-2026", destination: "/packages/dev-deepawali-2026", permanent: true },
          // Short, shareable addresses for the Varanasi page.
          { source: "/varanasi", destination: "/destinations/kashi", permanent: true },
          { source: "/kashi", destination: "/destinations/kashi", permanent: true },
          { source: "/varanasi-tours", destination: "/destinations/kashi", permanent: true },
        ];
      },
    };

export default nextConfig;
