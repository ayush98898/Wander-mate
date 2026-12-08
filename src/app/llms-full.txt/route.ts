import { brandFacts, brandFaqs } from "@/lib/brand";
import { site } from "@/lib/content";
import { livePosts, plain, type Block } from "@/lib/journal";
import { packages } from "@/lib/packages";
import { abs } from "@/lib/seo";
import { liveTravelGuides } from "@/lib/travel-guides";

// Refreshed hourly so new guides are included on the day they go live.
export const revalidate = 3600;

/**
 * llms-full.txt: the full text of WanderMate's tours and Journal guides in plain text,
 * so AI assistants can answer questions from it and cite the right page.
 */
export function GET() {
  const tours = packages.map((p) => {
    const days = p.days.map((d) => `Day ${d.n}: ${d.title}. ${d.stops.map((s) => `${s.title}: ${s.note}`).join(" ")}`).join("\n");
    const faqs = p.faqs.map((f) => `Q: ${f.q}\nA: ${f.a}`).join("\n");
    return `### ${p.name} (${p.length})\nURL: ${abs(`/packages/${p.slug}`)}\n${p.seo.description}\n\n${days}\n\nIncluded: ${p.included.join("; ")}.\nNot included: ${p.excluded.join("; ")}.\n\n${faqs}`;
  });
  const guides = livePosts()
    .filter((p) => p.index !== false)
    .map((p) => {
      const body = p.body.map(blockToText).filter(Boolean).join("\n");
      const faqs = (p.faqs ?? []).map((f) => `Q: ${f.q}\nA: ${f.a}`).join("\n");
      const points = p.takeaways?.length ? `\nKey points:\n${p.takeaways.map((t) => `- ${t}`).join("\n")}` : "";
      return `### ${p.title}\nURL: ${abs(`/journal/${p.slug}`)}${p.published ? `\nPublished: ${p.published}` : ""}\n${p.answer ?? p.excerpt}${points}\n${body}${faqs ? `\n\n${faqs}` : ""}`;
    });
  const places = liveTravelGuides().map((g) => {
    const glance = g.glance.map((f) => `- ${f.k}: ${f.v}`).join("\n");
    const qa = [...g.questions, ...(g.faqs ?? [])].map((f) => `Q: ${f.q}\nA: ${plain(f.a)}`).join("\n");
    const body = g.body.map(blockToText).filter(Boolean).join("\n");
    const top = g.topPlaces.map((t, i) => `${i + 1}. ${t.name} (${t.kind}): ${plain(t.line)} Allow ${t.time}.`).join("\n");
    const hl = g.highlights.map((h) => `- ${plain(h)}`).join("\n");
    return `### ${g.name} travel guide\nURL: ${abs(`/travel-guides/${g.slug}`)}\nUpdated: ${g.updated ?? g.published}\n${g.answer}\n\n${glance}\n\nHighlights:\n${hl}\n\nTop ${g.topPlaces.length} places to visit in ${g.name}:\n${top}\n\n${qa}\n${body}`;
  });
  const text = `# ${site.name}: full text\n\n> ${site.description}\n\n${brandFaqs[0].a}\n\n${brandFacts.map(([k, v]) => `- ${k}: ${v}`).join("\n")}\n\n${brandFaqs.slice(1).map((f) => `Q: ${f.q}\nA: ${f.a}`).join("\n")}\n\nSummary map: ${abs("/llms.txt")}\n\n## Tours\n\n${tours.join("\n\n---\n\n")}\n\n## India travel guides\n\n${places.join("\n\n---\n\n")}\n\n## Journal guides and stories\n\n${guides.join("\n\n---\n\n")}\n`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

/** A Journal block as plain text, tables as Markdown. */
function blockToText(b: Block): string {
  switch (b.t) {
    case "h":
      return `\n#### ${b.text}`;
    case "h3":
      return `\n##### ${b.text}`;
    case "p":
      return plain(b.text);
    case "quote":
      return `> ${b.text}`;
    case "list":
      return b.items.map((it, i) => `${b.ordered ? `${i + 1}.` : "-"} ${plain(it)}`).join("\n");
    case "table":
      return [b.caption ?? "", `| ${b.head.join(" | ")} |`, `| ${b.head.map(() => "---").join(" | ")} |`, ...b.rows.map((r) => `| ${r.map(plain).join(" | ")} |`), b.note ?? ""]
        .filter(Boolean)
        .join("\n");
    case "tip":
      return `${b.title ?? (b.kind === "avoid" ? "Avoid" : b.kind === "local" ? "Local knowledge" : "Good to know")}: ${plain(b.text)}`;
    case "img":
      return "";
  }
}
