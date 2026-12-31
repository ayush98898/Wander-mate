import type { TravelGuide } from "@/lib/travel-guides";

const guide: TravelGuide = {
  slug: "mumbai",
  name: "Mumbai",
  altNames: ["Bombay"],
  state: "Maharashtra",
  published: "2026-12-26",
  updated: "2026-12-26",
  seo: {
    title: "Mumbai Travel Guide: Best Time, Elephanta, Food, Days",
    description:
      "Mumbai travel guide: best time to visit, how many days, the Gateway of India, Elephanta Caves, CSMT and the Art Deco Fort, Marine Drive, street food, tips.",
    keywords: ["Mumbai travel guide", "places to visit in Mumbai", "best time to visit Mumbai", "Elephanta Caves ferry", "Mumbai street food"],
  },
  answer:
    "Mumbai, India's financial capital on the Arabian Sea, holds three UNESCO sites: Elephanta Caves, Chhatrapati Shivaji Terminus and its Victorian Gothic and Art Deco ensembles. Spend three days: the Gateway of India and Colaba, a ferry to Elephanta, the Fort district and Marine Drive at sunset. November to February is the best time, cool and dry; the monsoon runs from June to September.",
  image: "/images/journal/mumbai-gateway-of-india.jpg",
  imageAlt: "The Gateway of India in Mumbai, a great basalt triumphal arch with four turrets and carved stone, rising above a crowd of visitors on the waterfront promenade under a pale blue sky",
  imagePosition: "50% 40%",
  glance: [
    { k: "State", v: "Maharashtra (state capital)" },
    { k: "Best time", v: "November to February" },
    { k: "Days needed", v: "Three, more with day trips" },
    { k: "Airports", v: "Chhatrapati Shivaji Maharaj International; Navi Mumbai International (opened December 2025)" },
    { k: "Railway", v: "CSMT, Mumbai Central, Dadar and other mainline stations" },
    { k: "From Pune", v: "About 150 km, around 3 hours by road or rail" },
    { k: "UNESCO", v: "Elephanta Caves (1987), CSMT (2004), Victorian Gothic and Art Deco Ensembles (2018)" },
  ],
  highlights: [
    "**The ferry to Elephanta** past the Gateway of India",
    "**Sunset on Marine Drive**, the Queen's Necklace lighting up",
    "**The Gothic halls of CSMT** at rush hour",
    "**A vada pav on the street** and a Parsi lunch in an Irani café",
    "**The dhobi ghat at Mahalaxmi**, washing laid out in the sun",
    "**The causeway to Haji Ali** at low tide",
  ],
  topPlaces: [
    {
      name: "Gateway of India and Colaba",
      kind: "Monument · waterfront",
      line: "The basalt arch on the harbour, completed in **1924** to commemorate the landing of King George V and Queen Mary in 1911, beside the Taj Mahal Palace hotel of **1903**.",
      time: "2 hours",
      image: "/images/journal/mumbai-taj-palace-dusk.jpg",
      imageAlt: "The domes of the Taj Mahal Palace hotel in Mumbai lit up at dusk",
    },
    {
      name: "Elephanta Caves",
      kind: "Rock-cut cave temples · UNESCO",
      line: "Cave temples to Shiva on Gharapuri Island, about **10 km** across the harbour, with the great three-headed **Sadashiva** carving; inscribed by UNESCO in **1987**.",
      time: "Half a day with the ferry",
      tip: "The caves are closed on Mondays",
    },
    {
      name: "Chhatrapati Shivaji Maharaj Terminus",
      kind: "Railway station · UNESCO",
      line: "The former Victoria Terminus, designed by **F. W. Stevens** and finished in **1888**, a Victorian Gothic palace that is still one of India's busiest stations; UNESCO site since **2004**.",
      time: "1 hour",
      image: "/images/journal/mumbai-csmt-night.jpg",
      imageAlt: "Chhatrapati Shivaji Maharaj Terminus in Mumbai lit up in colours at night",
    },
    {
      name: "The Fort district and the Oval Maidan",
      kind: "Heritage quarter · UNESCO",
      line: "Gothic courts, university halls and the **Rajabai Clock Tower** on one side of the Oval Maidan and Art Deco apartment blocks on the other, inscribed together by UNESCO in **2018**.",
      time: "Half a day on foot",
    },
    {
      name: "Marine Drive",
      kind: "Seafront promenade",
      line: "A curving seafront of about **3.5 km** from Nariman Point to Chowpatty, lined with Art Deco buildings and called the Queen's Necklace for its lights at night.",
      time: "1 to 2 hours",
      tip: "Come at sunset and walk to Chowpatty for street food",
      image: "/images/journal/mumbai-marine-drive.jpg",
      imageAlt: "The curve of Marine Drive and the Mumbai skyline across the bay",
    },
    {
      name: "Chhatrapati Shivaji Maharaj Vastu Sangrahalaya",
      kind: "Museum",
      line: "The city's great museum, formerly the Prince of Wales Museum, in an Indo-Saracenic building, with sculpture, miniature paintings and decorative arts.",
      time: "2 to 3 hours",
    },
    {
      name: "Haji Ali Dargah",
      kind: "Shrine",
      line: "A white mosque and tomb on an islet off Worli, reached by a long causeway that floods at high tide.",
      time: "1 hour",
      tip: "Check the tide times before you go",
    },
    {
      name: "Mahalaxmi Dhobi Ghat",
      kind: "Open-air laundry",
      line: "Rows of concrete washing pens where generations of washermen scrub, beat and dry the city's laundry, best seen from the bridge above.",
      time: "30 minutes",
    },
    {
      name: "Bandra and the Sea Link",
      kind: "Neighbourhood · viewpoint",
      line: "Bandra's lanes of old Christian cottages, cafés and street art, and the cable-stayed **Bandra-Worli Sea Link** across the bay.",
      time: "Half a day",
      image: "/images/journal/mumbai-sea-link.jpg",
      imageAlt: "The cable-stayed towers of the Bandra-Worli Sea Link over the sea",
    },
    {
      name: "Kanheri Caves",
      kind: "Buddhist caves · national park",
      line: "More than a hundred Buddhist caves cut into a hill in **Sanjay Gandhi National Park**, in the northern suburbs, from around the 1st century BCE onwards.",
      time: "Half a day",
    },
  ],
  questions: [
    {
      q: "What is the best time to visit Mumbai?",
      a: "November to February, when the weather is warm, dry and comfortable. March to May is hot and humid, and the monsoon from June to September brings very heavy rain and sometimes flooding. Ganesh Chaturthi, in late August or September, is the city's greatest festival.",
    },
    {
      q: "How many days do you need in Mumbai?",
      a: "Three days cover the essentials: one for Colaba, the Gateway and the Fort, one for Elephanta and Marine Drive, and one for the museums, Dhobi Ghat, Haji Ali and Bandra. Add more for Kanheri or a day trip out of the city.",
    },
    {
      q: "How do you reach Mumbai?",
      a: "Chhatrapati Shivaji Maharaj International Airport has flights from across India and the world, and the new Navi Mumbai International Airport began commercial flights in December 2025. Long-distance trains arrive at CSMT, Mumbai Central, Dadar and other stations. Within the city, suburban trains, the Metro and taxis link the main areas.",
    },
    {
      q: "What are the top places to visit in Mumbai?",
      a: "The **Gateway of India and Colaba**, **Elephanta Caves**, **Chhatrapati Shivaji Maharaj Terminus**, the **Fort district and Oval Maidan**, **Marine Drive**, the **CSMVS museum**, **Haji Ali Dargah**, **Mahalaxmi Dhobi Ghat**, **Bandra and the Sea Link**, and the **Kanheri Caves**.",
    },
    {
      q: "How do you get to Elephanta Caves?",
      a: "By ferry from the Gateway of India, about an hour each way, with boats usually from around 9 AM and the last ones back in the late afternoon. On the island, a short walk or toy train and a flight of steps lead up to the caves. There is a ferry fare and a separate ASI ticket, and the caves are closed on Mondays.",
    },
    {
      q: "Where should you stay in Mumbai?",
      a: "In Colaba or the Fort area for the heritage sights, the Gateway and Elephanta ferries; around Marine Drive and Churchgate for the sea; in Bandra for cafés and nightlife; or near the airport if you are passing through.",
    },
    {
      q: "What food should you try in Mumbai?",
      a: "**Vada pav**, the city's potato-fritter bun; **pav bhaji**; **bhel puri** and **pani puri** at Chowpatty; Parsi dishes such as **berry pulao** and **dhansak** in the old Irani cafés; and Konkan seafood, including **bombil** (Bombay duck) and fish thalis.",
    },
    {
      q: "Is Mumbai safe for visitors?",
      a: "Mumbai is generally considered one of the safer big cities in India. Take the usual care with bags on crowded trains and in markets, avoid the suburban trains at peak hours with luggage, and use metered or app taxis.",
    },
    {
      q: "Is Bombay the same as Mumbai?",
      a: "Yes. The city's official name was changed from Bombay to Mumbai in 1995, after the goddess Mumbadevi, but Bombay is still widely used, especially for its old institutions.",
    },
  ],
  body: [
    {
      t: "p",
      text: "Early in the morning at the **Gateway of India**, the harbour is grey and still. Pigeons wheel over the promenade, ferry touts call out for Elephanta, and the first boats rock beside the jetty as the domes of the **Taj Mahal Palace** catch the light. Behind them, the city is already waking: delivery men on bicycles, joggers on the seafront, and the first suburban trains pouring thousands of commuters into the great Gothic hall of the old Victoria Terminus.",
    },
    {
      t: "p",
      text: "**Mumbai**, long called **Bombay**, is India's largest city and its financial and film capital, spread over a long peninsula on the Arabian Sea. It is crowded, fast and expensive, but also one of the most rewarding cities in India, with three UNESCO World Heritage Sites, a harbour full of history and the best street food in the country. This guide covers its history, how to see it well, a three-day plan, tickets, food and shopping, and when to go.",
    },
    { t: "h", text: "Seven islands and an empire's port" },
    {
      t: "p",
      text: "Mumbai began as **seven islands** of fishing villages, home to the Koli people. The Portuguese took them in the 16th century and passed them to England in **1661** as part of the dowry of Catherine of Braganza; the East India Company leased them a few years later and built a fort and a port. Over the following two centuries the islands were joined by land reclamation into one, and in the 19th century the cotton trade and the railway made Bombay rich. Its merchants, Parsi, Gujarati, Baghdadi Jewish and British, built the Gothic courts and colleges of the Fort district, and in the 1930s the city added a seafront of Art Deco apartments. After independence it became the capital of Maharashtra, and in **1995** it was officially renamed Mumbai.",
    },
    {
      t: "quote",
      text: "Mumbai is a city that never quite stops, and the best way to love it is to slow down inside it: a ferry, an old café, a walk by the sea.",
    },
    { t: "h", text: "Seeing Mumbai well" },
    {
      t: "p",
      text: "The sights of most interest to visitors are concentrated in **South Mumbai**, between Colaba at the tip of the peninsula and Marine Drive, so base yourself there and explore on foot, by taxi and by suburban train. Walk the **Fort district** early on a Sunday, when the offices are closed and the Gothic buildings stand out against empty streets. Take the Elephanta ferry on a weekday morning, and save **Marine Drive** for sunset, when the whole city seems to come out to sit on the sea wall. Avoid crossing the city by road in rush hours, when even short journeys can take an hour.",
    },
    {
      t: "img",
      src: "/images/journal/mumbai-marine-drive-night.jpg",
      alt: "Marine Drive in Mumbai at night seen from above, the curving road along the bay traced by a necklace of street lights, with lit apartment blocks behind and the dark sea beside it",
      caption: "Marine Drive's lights at night, the Queen's Necklace.",
      credit: "Pexels",
    },
    {
      t: "tip",
      kind: "local",
      title: "Ride a local train, off-peak",
      text: "The suburban trains are Mumbai's lifeline and an experience in themselves. Ride one in the middle of the day, buy a first-class ticket for more space, and use the ladies' compartments if you are a woman travelling alone. Avoid the morning and evening rush, when the trains are packed beyond belief.",
    },
    { t: "h3", text: "Elephanta" },
    {
      t: "p",
      text: "The cave temples on **Gharapuri**, or Elephanta, Island were cut into the rock in the 5th to 7th centuries and dedicated to **Shiva**. The main cave is a great pillared hall, and at its heart, carved into the back wall, is the **Sadashiva**, a colossal three-headed bust of Shiva in his creating, preserving and destroying aspects, one of the masterpieces of Indian sculpture. Go early, take water, and allow at least two hours on the island.",
    },
    { t: "h3", text: "The Fort district on foot" },
    {
      t: "p",
      text: "Start at **Kala Ghoda**, the arts quarter around the museum, and walk north past the David Sassoon Library and the old Esplanade mansions to **Flora Fountain** and the Gothic courts around it. From the **Oval Maidan**, where cricket matches go on all day, you can see the whole UNESCO ensemble at once: the Gothic **High Court**, the **University** and the **Rajabai Clock Tower** on one side, and the cream and pastel Art Deco apartment blocks of **Marine Drive** and Churchgate on the other. End at **CSMT**, ideally in the evening when it is lit up.",
    },
    { t: "h", text: "Mumbai in three days" },
    {
      t: "table",
      caption: "A plan for Mumbai",
      head: ["Day", "Morning", "Afternoon", "Evening"],
      rows: [
        ["1", "Gateway of India; ferry to Elephanta", "Colaba Causeway and the Taj", "Sunset on Marine Drive; Chowpatty"],
        ["2", "Fort district and Oval Maidan on foot", "CSMVS museum; Kala Ghoda", "CSMT lit up; dinner in an Irani café"],
        ["3", "Mahalaxmi Dhobi Ghat; Haji Ali", "Bandra and the Sea Link", "Bandra's cafés and bars"],
      ],
    },
    { t: "h", text: "Tickets and timings" },
    {
      t: "table",
      caption: "Mumbai's main sights (fees and hours change; check locally)",
      head: ["Sight", "Entry", "Notes"],
      rows: [
        ["Elephanta Caves", "Ferry fare plus ASI ticket", "Caves closed on Mondays; ferries from the Gateway"],
        ["Gateway of India", "Free", "Security checks at the entrance"],
        ["CSMT", "Free to see; heritage tours on some days", "A working station; photography limits"],
        ["CSMVS museum", "Ticket; higher for foreign visitors", "Usually open daily; check for holidays"],
        ["Haji Ali Dargah", "Free", "The causeway floods at high tide"],
        ["Kanheri Caves", "National park and cave tickets", "Inside Sanjay Gandhi National Park"],
      ],
    },
    {
      t: "tip",
      kind: "know",
      title: "Check the tide and the day",
      text: "Elephanta's caves close on Mondays, Haji Ali can only be reached when the causeway is above water, and the Fort district is best on a Sunday morning. Plan your three days around these, and check the ferry times at the Gateway jetty the day before.",
    },
    { t: "h", text: "Food, shopping and crafts" },
    {
      t: "p",
      text: "Mumbai's food is its glory. Eat **vada pav**, a spiced potato fritter in a bun, from a street stall; **pav bhaji** and **bhel puri** on Chowpatty beach; Parsi dishes such as **berry pulao**, **dhansak** and **salli boti** in the old **Irani cafés**, with their bentwood chairs and bun maska; and the seafood of the Konkan coast, including **bombil** and fish curries with kokum and coconut. For shopping, browse **Colaba Causeway** for clothes and souvenirs, **Crawford Market** for spices and dried fruit, and **Chor Bazaar** for antiques and old film posters, bargaining as you go.",
    },
    {
      t: "img",
      src: "/images/journal/mumbai-taj-palace-dusk.jpg",
      alt: "The Taj Mahal Palace hotel in Mumbai at dusk, its red central dome and corner turrets lit up against a purple sky, the long facade of balconies and arches glowing with lights",
      caption: "The Taj Mahal Palace hotel, opened in 1903, at dusk.",
      credit: "Pexels",
    },
    {
      t: "tip",
      kind: "avoid",
      title: "Avoid the Gateway touts",
      text: "At the Gateway of India, people may approach you offering private Elephanta boats, photographs or guided tours. Buy ferry tickets only at the official counters by the jetty, and agree any price before accepting a service.",
    },
    { t: "h", text: "When to go" },
    {
      t: "table",
      caption: "Mumbai through the year",
      head: ["Months", "Weather", "What's on"],
      rows: [
        ["November to February", "Warm, dry and pleasant", "Christmas in Bandra; the Kala Ghoda Arts Festival, usually late January into February"],
        ["March to May", "Hot and humid", "Gudi Padwa, the Marathi New Year, in spring"],
        ["June to September", "Monsoon; heavy rain", "Ganesh Chaturthi, from 4 September in 2027"],
        ["October", "Hot and sticky, clearing", "Navratri and Diwali"],
      ],
    },
    { t: "h", text: "Mumbai with WanderMate" },
    {
      t: "p",
      text: "We plan private journeys across India on request, and Mumbai is a natural start or end to a journey to the caves of Ajanta and Ellora or down the coast to Goa; [tell us what you have in mind](/plan). Read our [Ajanta and Ellora guide](/journal/ajanta-ellora-caves-guide) for the great caves of Maharashtra, our [Goa travel guide](/travel-guides/goa) for the beaches to the south, and our [Delhi travel guide](/travel-guides/delhi) for India's other great city.",
    },
  ],
  faqs: [
    { q: "How many UNESCO sites are in Mumbai?", a: "Three: the Elephanta Caves (1987), Chhatrapati Shivaji Maharaj Terminus (2004), and the Victorian Gothic and Art Deco Ensembles of Mumbai (2018)." },
    { q: "When was the Gateway of India built?", a: "It was completed in 1924, to commemorate the landing of King George V and Queen Mary at Bombay in 1911." },
    { q: "How long is the ferry to Elephanta?", a: "About an hour each way from the Gateway of India. Allow half a day in all, including time on the island." },
  ],
  sources: [
    { name: "UNESCO: Elephanta Caves", url: "https://whc.unesco.org/en/list/244/" },
    { name: "UNESCO: Chhatrapati Shivaji Terminus", url: "https://whc.unesco.org/en/list/945/" },
    { name: "UNESCO: Victorian Gothic and Art Deco Ensembles of Mumbai", url: "https://whc.unesco.org/en/list/1480/" },
    { name: "Incredible India: Elephanta Caves", url: "https://www.incredibleindia.gov.in/en/maharashtra/mumbai/elephanta-caves" },
  ],
  journal: ["ajanta-ellora-caves-guide"],
};

export default guide;
