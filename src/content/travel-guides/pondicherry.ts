import type { TravelGuide } from "@/lib/travel-guides";

const guide: TravelGuide = {
  slug: "pondicherry",
  name: "Puducherry",
  altNames: ["Pondicherry", "Pondy"],
  state: "Puducherry",
  published: "2026-12-26",
  updated: "2026-12-26",
  seo: {
    title: "Pondicherry Travel Guide: White Town, Auroville, Days",
    description:
      "Pondicherry (Puducherry) travel guide: best time, how many days, the French Quarter, the Promenade, Sri Aurobindo Ashram, Auroville, beaches and food.",
    keywords: ["Pondicherry travel guide", "places to visit in Pondicherry", "best time to visit Pondicherry", "Auroville Matrimandir", "Pondicherry White Town"],
  },
  answer:
    "Puducherry, long known as Pondicherry, is a former French colony on the Tamil Nadu coast, about 150 km south of Chennai. Spend two or three days: the French Quarter's yellow streets, the seafront Promenade, the Sri Aurobindo Ashram, Auroville and its Matrimandir, and the beaches to the south. October to March is the best time, when it is warm, dry and breezy.",
  image: "/images/journal/pondicherry-yellow-colonial-street.jpg",
  imageAlt: "A two-storey colonial building in Pondicherry's French Quarter painted bright yellow, with white-framed windows, wooden shutters, a long balcony and a wall lamp, and a woman in a long dress standing on the pavement in front of it",
  imagePosition: "50% 50%",
  glance: [
    { k: "State", v: "Union Territory of Puducherry" },
    { k: "Best time", v: "October to March" },
    { k: "Days needed", v: "Two to three" },
    { k: "Airport", v: "Chennai, about 135 to 150 km; Puducherry airport has few flights" },
    { k: "Railway", v: "Puducherry station, a branch line from Villupuram" },
    { k: "From Chennai", v: "About 150 km by the East Coast Road, 3 to 3.5 hours" },
    { k: "French rule", v: "From 1674 until the transfer to India in 1954" },
  ],
  highlights: [
    "**A cycle through the French Quarter** at dawn, past yellow walls and bougainvillea",
    "**The Promenade at sunset**, closed to traffic in the evening",
    "**A quiet hour at the Sri Aurobindo Ashram**",
    "**The golden Matrimandir** in the forests of Auroville",
    "**A boat to Paradise Beach** from Chunnambar",
    "**Croissants for breakfast** and Creole seafood for dinner",
  ],
  topPlaces: [
    {
      name: "The French Quarter (White Town)",
      kind: "Heritage quarter",
      line: "A grid of quiet streets between the canal and the sea, lined with yellow, white and pink colonial mansions, walled gardens, churches and old French institutions.",
      time: "Half a day on foot or by bicycle",
      tip: "Go early, before the heat and the weekend crowds",
      image: "/images/journal/pondicherry-white-town-arcade.jpg",
      imageAlt: "A long yellow colonial building with a tiled veranda roof in Pondicherry's French Quarter",
    },
    {
      name: "The Promenade",
      kind: "Seafront",
      line: "A 1.5-km seafront along **Goubert Avenue** above a rocky shore, with the Gandhi statue, the old lighthouse and the war memorial, closed to traffic from about **6 PM to 7:30 AM**.",
      time: "1 to 2 hours",
      tip: "Walk it at dawn or after sunset",
      image: "/images/journal/pondicherry-seafront-hotel.jpg",
      imageAlt: "A blue and white colonial building with palm trees on Pondicherry's seafront",
    },
    {
      name: "Sri Aurobindo Ashram",
      kind: "Spiritual community",
      line: "Founded in **1926** around the philosopher **Sri Aurobindo** and **the Mother**, with their flower-covered samadhi in a peaceful courtyard where silence is observed.",
      time: "1 hour",
      tip: "Phones off and silence inside",
    },
    {
      name: "Auroville and the Matrimandir",
      kind: "International township",
      line: "An experimental township founded on **28 February 1968**, about 10 km north, centred on the **Matrimandir**, a golden sphere set in gardens.",
      time: "Half a day",
      tip: "The inner chamber needs booking in person, several days ahead",
      image: "/images/journal/auroville-matrimandir-discs.jpg",
      imageAlt: "Close view of the golden discs covering the Matrimandir in Auroville",
    },
    {
      name: "Basilica of the Sacred Heart of Jesus",
      kind: "Church",
      line: "A Gothic Revival basilica with tall stained-glass windows on the southern edge of the town, one of several fine churches of the French era.",
      time: "30 minutes",
    },
    {
      name: "Immaculate Conception Cathedral and Notre Dame des Anges",
      kind: "Churches",
      line: "The cathedral, in the Tamil Quarter, dates from the late 18th century, and **Notre Dame des Anges**, near the seafront, from the 19th, with twin towers facing the sea.",
      time: "1 hour",
    },
    {
      name: "Manakula Vinayagar Temple",
      kind: "Temple",
      line: "An old and much-loved temple to Ganesha just inside the French Quarter, its walls covered in painted scenes, busy from early morning.",
      time: "30 minutes",
      tip: "Remove shoes; dress modestly",
    },
    {
      name: "Paradise Beach and Chunnambar",
      kind: "Beach",
      line: "A sandy beach on a spit south of the town, reached by boat from the **Chunnambar** boat house, about 8 km away.",
      time: "Half a day",
      tip: "Check the time of the last boat back",
    },
    {
      name: "Bharathi Park and the Raj Nivas",
      kind: "Park · colonial core",
      line: "The leafy square at the heart of the French Quarter, with the white **Aayi Mandapam** monument, overlooked by the Lieutenant Governor's residence.",
      time: "30 minutes",
    },
    {
      name: "Puducherry Museum and the Tamil Quarter",
      kind: "Museum · old town",
      line: "A museum of Roman-era finds from nearby **Arikamedu**, bronzes and French furniture, and across the canal the Tamil Quarter's houses with their verandas and carved doors.",
      time: "2 hours",
    },
  ],
  questions: [
    {
      q: "What is the best time to visit Pondicherry?",
      a: "October to March, when the weather is warm and dry with sea breezes; December and January are the most pleasant and the busiest. April to June is hot and humid, and the northeast monsoon brings heavy rain from about mid-October to December, sometimes with cyclones.",
    },
    {
      q: "How many days do you need in Pondicherry?",
      a: "Two days cover the town: one for the French Quarter, the Promenade and the Ashram, the other for Auroville. Add a third for the beaches, a cookery class or a day trip to Mahabalipuram or the temple town of Chidambaram.",
    },
    {
      q: "How do you reach Pondicherry?",
      a: "Most visitors drive from Chennai, about 150 km and three to three and a half hours along the scenic East Coast Road, which passes Mahabalipuram. Chennai airport, about 135 to 150 km away, has the most flights. Trains reach Puducherry on a branch line from Villupuram.",
    },
    {
      q: "What are the top places to visit in Pondicherry?",
      a: "The **French Quarter**, the **Promenade**, the **Sri Aurobindo Ashram**, **Auroville and the Matrimandir**, the **Basilica of the Sacred Heart**, the **Immaculate Conception Cathedral and Notre Dame des Anges**, **Manakula Vinayagar Temple**, **Paradise Beach**, **Bharathi Park** and the **Puducherry Museum**.",
    },
    {
      q: "Can you go inside the Matrimandir?",
      a: "Yes, but only by booking. The inner chamber is for silent concentration and visits must be booked in person at Auroville, usually several days in advance; it is closed on some days of the week. Without a booking you can see the Matrimandir from a viewing point in its gardens.",
    },
    {
      q: "Where should you stay in Pondicherry?",
      a: "In the French Quarter for heritage guesthouses and hotels in old colonial houses, within walking distance of the Promenade; in the Tamil Quarter for restored Tamil houses; or in Auroville for guesthouses in the forest, which suit a quieter, longer stay.",
    },
    {
      q: "What food should you try in Pondicherry?",
      a: "The town's mix of French and Tamil cooking: **Creole** prawn and fish curries, fresh seafood, and French bakeries for croissants, baguettes and pastries. Auroville's cafés serve organic food from its farms.",
    },
    {
      q: "Is it safe to swim in Pondicherry?",
      a: "Not on the Promenade, which is a rocky shore. Swim only at sandy beaches such as Paradise Beach or Serenity Beach, and only where it is permitted, as currents along this coast can be strong.",
    },
    {
      q: "When did Pondicherry become part of India?",
      a: "Pondicherry was transferred from France to India de facto on 1 November 1954, and the treaty of cession was ratified in 1962, when it became a Union Territory. Its name was officially changed to Puducherry in 2006.",
    },
  ],
  body: [
    {
      t: "p",
      text: "At six in the morning on the **Promenade**, the sea is pale and calm and the light comes up behind the old lighthouse. Walkers and joggers pass under the statue of Gandhi, fishermen pull a boat up on the rocks, and a few cyclists turn off into the quiet streets behind, where the walls of the old French mansions are yellow and white and the bougainvillea hangs over the gateways. There is the smell of fresh bread from a bakery, and the bells of a church begin to ring.",
    },
    {
      t: "p",
      text: "**Puducherry**, still often called **Pondicherry** or simply Pondy, was the capital of French India for nearly three centuries. It lies on the coast of the Bay of Bengal, about **150 km** south of Chennai, and keeps a character unlike anywhere else in India: French street names, colonial villas, churches and bakeries side by side with Tamil temples and markets. This guide covers its history, how to see it well, a plan for two or three days, tickets, food and crafts, and when to go.",
    },
    { t: "h", text: "A French town in Tamil country" },
    {
      t: "p",
      text: "In **1674** the French East India Company set up a trading post here, and under its director **François Martin** Pondicherry became the capital of the French settlements in India. Under the governor **Joseph-François Dupleix** in the 1740s and 1750s it rivalled British Madras, and the two companies fought for control of the south. The town was captured and destroyed by the British in 1761 and changed hands several times, but it was returned to France and remained French until **1954**, when it was transferred to India; the transfer was formalised in **1962**. In the 20th century, the philosopher **Sri Aurobindo** settled here, and the ashram that grew around him and **the Mother** later gave rise to **Auroville**. The town's name was officially changed to Puducherry in **2006**.",
    },
    {
      t: "img",
      src: "/images/journal/pondicherry-dupleix-statue.jpg",
      alt: "A dark bronze statue of the French governor Joseph-François Dupleix in a long coat and wig, standing on a stone pedestal against a clear turquoise sky in Pondicherry",
      caption: "The statue of Joseph-François Dupleix, governor of French India in the 1740s and 1750s.",
      credit: "Pexels",
    },
    {
      t: "quote",
      text: "Pondicherry is a town of two quarters and two languages, and its pleasure lies in crossing the canal from one to the other.",
    },
    { t: "h", text: "Seeing Pondicherry well" },
    {
      t: "p",
      text: "The old town is divided by a canal, now mostly covered, into the **French Quarter**, or White Town, by the sea, and the **Tamil Quarter** inland. Both are flat and compact, and the best way to see them is on foot or by bicycle, which you can rent from guesthouses and shops. Walk the French Quarter early in the morning, when the streets are empty and the light is soft on the coloured walls; spend the middle of the day in a museum, a café or the Ashram; and come back to the Promenade at sunset, when the road is closed to traffic and the whole town comes out to walk. Keep a separate half day for Auroville, and another for the beaches to the south.",
    },
    {
      t: "img",
      src: "/images/journal/pondicherry-white-town-arcade.jpg",
      alt: "A long yellow and white colonial building in Pondicherry's French Quarter with a sloping tiled veranda roof on thin wooden posts, shaded by trees, with scooters parked along the street",
      caption: "A shaded colonial veranda in Pondicherry's French Quarter.",
      credit: "Pexels",
    },
    {
      t: "tip",
      kind: "local",
      title: "Hire a bicycle",
      text: "Pondicherry is flat, and a bicycle is the best way to see both quarters, the Promenade and even the road to Auroville. Ask your guesthouse; many rent them by the day. Lock it when you stop, and keep to the side streets in the busy Tamil Quarter.",
    },
    { t: "h3", text: "Auroville" },
    {
      t: "p",
      text: "**Auroville** was founded on **28 February 1968** as an international township where people from all countries could live and work together, inspired by the ideas of Sri Aurobindo and the Mother. Its residents have planted forest on what was once bare red earth, and today it is a scattered settlement of homes, farms, workshops, schools and cafés among the trees. At its centre stands the **Matrimandir**, a great sphere covered in golden discs, which contains a silent white chamber for concentration. Treat it as a living community rather than a sight: most of it is private, and visitors are welcome at the Visitors' Centre, the gardens, the cafés and the shops.",
    },
    { t: "h", text: "Pondicherry in two or three days" },
    {
      t: "table",
      caption: "A plan for Pondicherry",
      head: ["Day", "Morning", "Afternoon", "Evening"],
      rows: [
        ["1", "French Quarter by bicycle; Manakula Vinayagar Temple", "Sri Aurobindo Ashram; Puducherry Museum", "Sunset on the Promenade"],
        ["2", "Auroville Visitors' Centre and the Matrimandir viewing point", "Auroville cafés and boutiques", "Dinner in the French Quarter"],
        ["3", "Boat to Paradise Beach from Chunnambar", "The Tamil Quarter and the churches", "A Creole seafood dinner"],
      ],
    },
    { t: "h", text: "Tickets and timings" },
    {
      t: "table",
      caption: "Pondicherry's main sights (hours change; check locally)",
      head: ["Sight", "Entry", "Notes"],
      rows: [
        ["The Promenade", "Free", "Closed to traffic from about 6 PM to 7:30 AM"],
        ["Sri Aurobindo Ashram", "Free", "Silence inside; closed for part of the day"],
        ["Matrimandir viewing point", "Free pass from the Visitors' Centre", "Short walk through the gardens"],
        ["Matrimandir inner chamber", "Free, by booking in person", "Closed on some days; book several days ahead"],
        ["Chunnambar boat house", "Boat fare to Paradise Beach", "Usually 9 AM to 6 PM; last boat back earlier"],
        ["Puducherry Museum", "Small ticket", "Usually closed on Mondays"],
      ],
    },
    {
      t: "tip",
      kind: "know",
      title: "Visit Auroville in the right order",
      text: "Start at the **Auroville Visitors' Centre**, which explains the township and issues free passes for the walk to the Matrimandir viewing point. If you want to enter the inner chamber, ask there about booking, which must be done in person, usually some days ahead; it is closed on some days of the week.",
    },
    { t: "h", text: "Food, shopping and crafts" },
    {
      t: "p",
      text: "Pondicherry's food reflects its two worlds. There are French bakeries and cafés for croissants and coffee, and restaurants serving **Creole** dishes, a Franco-Tamil cooking of prawns, fish and meat in rich, spiced sauces, as well as excellent South Indian vegetarian food in the Tamil Quarter. Shopping is relaxed: look for handmade paper, incense, block-printed and handloom textiles, and pottery from the craft studios of Auroville and the town, and for the Ashram's own products in its shops.",
    },
    {
      t: "tip",
      kind: "avoid",
      title: "Do not swim off the Promenade",
      text: "The Promenade's shore is lined with rocks and the sea can be rough. Swim only at the sandy beaches south and north of the town, such as Paradise Beach and Serenity Beach, and only where it is permitted.",
    },
    { t: "h", text: "When to go" },
    {
      t: "table",
      caption: "Pondicherry through the year",
      head: ["Months", "Weather", "What's on"],
      rows: [
        ["October to December", "Warm; northeast monsoon rain", "Diwali; Christmas in the churches; New Year"],
        ["January to March", "Warm, dry and breezy; the best season", "International Yoga Festival, usually 4 to 7 January; Pongal; Auroville's birthday on 28 February"],
        ["April to June", "Hot and humid", "Quiet; early mornings only"],
        ["July to September", "Hot with some rain", "Bastille Day on 14 July"],
      ],
    },
    {
      t: "p",
      text: "The government of Puducherry holds an **International Yoga Festival** each year, usually from **4 to 7 January**, and Auroville marks its founding day on **28 February** with a bonfire gathering at dawn in the Matrimandir amphitheatre.",
    },
    { t: "h", text: "Pondicherry with WanderMate" },
    {
      t: "p",
      text: "We plan private journeys across India on request, and Pondicherry fits naturally on a journey down the Tamil coast with Mahabalipuram, Chidambaram and the great temples of the south; [tell us what you have in mind](/plan). Read our guide to [the Shore Temple and Arjuna's Penance at Mahabalipuram](/journal/mahabalipuram-shore-temple-arjunas-penance-guide), on the road from Chennai, our [Thanjavur guide](/journal/thanjavur-brihadeeswarar-temple-guide) for the great Chola temple, and see our [Temple Country](/destinations/temple-country) journeys through Tamil Nadu.",
    },
  ],
  faqs: [
    { q: "Is it Pondicherry or Puducherry?", a: "Both. The official name has been Puducherry since 2006, but Pondicherry, and Pondy, are still widely used." },
    { q: "How far is Auroville from Pondicherry?", a: "About 10 km north of the town, around 20 to 30 minutes by road or an easy bicycle ride." },
    { q: "Was Pondicherry French?", a: "Yes. It was the capital of French India from the late 17th century until its transfer to India in 1954, and many French street names, buildings and institutions survive." },
  ],
  sources: [
    { name: "Government of Puducherry: History", url: "https://py.gov.in/history" },
    { name: "Auroville: Matrimandir Inner Chamber booking", url: "https://mmaccess.auroville.org.in/visitors/new" },
    { name: "Incredible India: Chunnambar Boat House", url: "https://www.incredibleindia.gov.in/en/puducherry/puducherry/chunnambar-boat-house" },
    { name: "Incredible India: International Yoga Festival", url: "https://prod.incredibleindia.gov.in/content/incredible-india-v2/en/destinations/puducherry/Festival/international-yoga-festival.html" },
    { name: "Wikipedia: Pondicherry", url: "https://en.wikipedia.org/wiki/Pondicherry" },
  ],
  journal: ["mahabalipuram-shore-temple-arjunas-penance-guide", "thanjavur-brihadeeswarar-temple-guide"],
};

export default guide;
