import type { MetadataRoute } from "next";

export const dynamic = "force-static";

import { site } from "@/lib/content";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      // Search and AI answer engines, named so it is clear they are welcome to read and cite the site.
      {
        userAgent: ["Googlebot", "Bingbot", "Google-Extended", "GPTBot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "ClaudeBot", "Claude-SearchBot", "Applebot", "Applebot-Extended", "Perplexity-User", "DuckAssistBot", "Amazonbot", "MistralAI-User", "meta-externalagent", "CCBot"],
        allow: "/",
      },
    ],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
