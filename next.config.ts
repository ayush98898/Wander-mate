import type { NextConfig } from "next";

// STATIC_EXPORT=1 builds a plain static site in out/ (for static hosts such as a
// Wix instant site). Redirects need a server, so they're only on in normal builds.
const isExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = isExport
  ? {
      output: "export",
      trailingSlash: true,
      images: { unoptimized: true },
    }
  : {
      // Serve the smallest modern formats the browser accepts.
      images: { formats: ["image/avif", "image/webp"] },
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
