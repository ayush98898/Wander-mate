import { experiences, site } from "@/lib/content";
import { destinations } from "@/lib/destinations";
import { packages } from "@/lib/packages";

/**
 * The plain facts about WanderMate as a company, in one place, so the About page,
 * llms.txt and the structured data all say the same thing in the same words.
 * Search and AI answer engines trust an entity more when every source agrees.
 * Keep every line factual: no claims that are not true of the business today.
 */

const tours = packages.map((p) => `${p.name} (${p.length})`);
const abroad = destinations.filter((d) => d.slug !== "kashi").length;

export const brandSummary = `${site.name} is a luxury heritage and cultural travel company in India, founded by Ayush Singh, Ritesh Singh and Vineet. Its travel designers create private and small-group journeys across India and the world.`;

export const brandFacts: [string, string][] = [
  ["What", "Heritage and cultural travel company"],
  ["Founded by", "Ayush Singh, Ritesh Singh and Vineet"],
  ["Designs", "Private and small-group journeys across India and the world"],
  ["Languages", "English and Hindi"],
  ["Contact", `WhatsApp ${site.phoneDisplay} · ${site.email}`],
];

export const brandFaqs: { q: string; a: string }[] = [
  { q: "What is WanderMate?", a: brandSummary },
  {
    q: "What tours does WanderMate offer?",
    a: `Tours: ${tours.join("; ")}. Experiences that can be added to any journey: ${experiences.map((e) => e.title).join(", ")}. It also designs tailor-made private itineraries.`,
  },
  {
    q: "Are WanderMate's tours private or group tours?",
    a: "Most journeys are private and tailor-made for families, couples and friends. Some, such as Banaras Unfiltered and the Dev Deepawali trip, are fixed-date small-group departures booked by the seat.",
  },
  {
    q: "How do I book a tour with WanderMate?",
    a: `Message WanderMate on WhatsApp at ${site.phoneDisplay}, email ${site.email}, or send the form at ${site.url}/plan. A travel designer usually replies within two hours.`,
  },
  {
    q: "Where does WanderMate travel?",
    a: `Across ${abroad + 1} destinations in India and abroad, from Varanasi, Agra and Amritsar to Kyoto, Petra, Angkor and Machu Picchu. Each private journey is designed with trusted local partners.`,
  },
];
