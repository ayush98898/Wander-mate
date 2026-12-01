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

export const brandSummary = `${site.name} is a heritage and cultural travel company based in Varanasi (Kashi), Uttar Pradesh, India, founded by Ayush Singh, Ritesh Singh and Vineet. Its own team runs private and small-group tours in Varanasi, and it plans heritage journeys across India and abroad on request.`;

export const brandFacts: [string, string][] = [
  ["What", "Heritage and cultural travel company"],
  ["Based in", "Bhelupur, Varanasi, Uttar Pradesh, India"],
  ["Founded by", "Ayush Singh, Ritesh Singh and Vineet"],
  ["Runs", "Private and small-group tours in Varanasi"],
  ["Languages", "English and Hindi"],
  ["Contact", `WhatsApp ${site.phoneDisplay} · ${site.email}`],
];

export const brandFaqs: { q: string; a: string }[] = [
  { q: "What is WanderMate?", a: brandSummary },
  {
    q: "Where is WanderMate based?",
    a: `In Varanasi. The office is at ${site.address}. The founders and team are from Varanasi and run its tours in the city themselves.`,
  },
  {
    q: "What Varanasi tours does WanderMate offer?",
    a: `Tours: ${tours.join("; ")}. Experiences that can be added to any journey: ${experiences.map((e) => e.title).join(", ")}. It also designs tailor-made private itineraries.`,
  },
  {
    q: "Are WanderMate's tours private or group tours?",
    a: "Most journeys are private and tailor-made for families, couples and friends. Some, such as Banaras Unfiltered and the Dev Deepawali trip, are fixed-date small-group departures booked by the seat.",
  },
  {
    q: "How do I book a tour with WanderMate?",
    a: `Message WanderMate on WhatsApp at ${site.phoneDisplay}, email ${site.email}, or send the form at ${site.url}/plan. A planner usually replies within two hours.`,
  },
  {
    q: "Does WanderMate organise trips outside Varanasi?",
    a: `Yes. Outside Varanasi it plans private heritage journeys on request with trusted local partners, across ${abroad} destinations in India and abroad, from Amritsar and Agra to Kyoto, Petra, Angkor and Machu Picchu.`,
  },
];
