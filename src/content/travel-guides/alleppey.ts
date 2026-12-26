import type { TravelGuide } from "@/lib/travel-guides";

const guide: TravelGuide = {
  slug: "alleppey",
  name: "Alleppey",
  altNames: ["Alappuzha"],
  state: "Kerala",
  published: "2026-12-23",
  updated: "2026-12-23",
  seo: {
    title: "Alleppey Travel Guide: Houseboats, Best Time, Days",
    description:
      "Alleppey travel guide: best time to visit, how many days, choosing a houseboat, Kuttanad's farms below sea level, Marari Beach, boat races and backwater food.",
    keywords: ["Alleppey travel guide", "places to visit in Alleppey", "Alleppey houseboat", "best time to visit Alleppey", "Alappuzha backwaters"],
  },
  answer:
    "Alleppey, officially Alappuzha, is the gateway to Kerala's backwaters: canals, rivers and Vembanad Lake, best seen from a houseboat. Spend two days, one on the water and one for Kuttanad's farms below sea level, the beach and Marari. November to February is best; August brings the Nehru Trophy Boat Race. It is about 85 km from Cochin airport.",
  image: "/images/journal/alleppey-houseboat-vembanad.jpg",
  imageAlt: "A Kerala houseboat with a curved thatched roof floating alone on the wide, rippling blue water of the backwaters near Alappuzha, with a low line of palms on the far horizon under a pale sky",
  imagePosition: "60% 55%",
  glance: [
    { k: "State", v: "Kerala (Alappuzha district)" },
    { k: "Best time", v: "November to February" },
    { k: "Days needed", v: "Two" },
    { k: "Airport", v: "Cochin International, about 85 km" },
    { k: "Railway", v: "Alappuzha station, in town" },
    { k: "From Kochi", v: "About 55 km, 1.5 to 2 hours by road" },
    { k: "Heritage", v: "Kuttanad farming system, FAO GIAHS since 2013" },
  ],
  highlights: [
    "**A night on a houseboat**, moored among the palms as the lamps come on",
    "**Kuttanad's rice fields**, lying below the level of the water beside them",
    "**Karimeen pollichathu**, pearl spot fish roasted in banana leaf",
    "**The public ferry to Kottayam**, a slow ride through village canals",
    "**Sunset on Alappuzha beach**, by the old lighthouse",
    "**The snake boats of the Nehru Trophy**, if you come in August",
  ],
  topPlaces: [
    {
      name: "The backwaters by houseboat",
      kind: "Backwaters · overnight cruise",
      line: "Houseboats, built on the pattern of the old rice barges or **kettuvallam**, cruise the canals and the open water of **Vembanad Lake** from the jetties around **Punnamada** and the Finishing Point, usually from about noon to the next morning.",
      time: "A day and a night",
      tip: "Cruising stops in the evening; boats moor overnight",
      image: "/images/journal/alleppey-houseboat-palms.jpg",
      imageAlt: "A houseboat moored under coconut palms on the Alappuzha backwaters",
    },
    {
      name: "Kuttanad",
      kind: "Farming landscape · GIAHS",
      line: "The rice bowl of Kerala, where fields reclaimed from the delta lie about **1 to 3 metres below sea level**, protected by bunds; recognised by the UN's FAO as a Globally Important Agricultural Heritage System in **2013**.",
      time: "Half a day",
      tip: "Best seen from a small canoe",
    },
    {
      name: "Alappuzha Beach and lighthouse",
      kind: "Beach · lighthouse",
      line: "The town beach, with the ruins of an old pier and a lighthouse established in **1862**, which can usually be climbed for views over the town and coast.",
      time: "1 to 2 hours",
      tip: "Come for the sunset",
    },
    {
      name: "Marari Beach",
      kind: "Beach",
      line: "A quiet fishing beach about **11 km** north of town, with fishermen's boats on the sand and resorts set back among the palms.",
      time: "Half a day",
    },
    {
      name: "Ambalappuzha Sri Krishna Temple",
      kind: "Temple",
      line: "A temple about 15 km south of town, famous for its **palpayasam**, a sweet rice and milk offering, and linked to the poet **Kunchan Nambiar** and the satirical dance **ottamthullal**.",
      time: "1 hour",
      tip: "Kerala temple dress code; entry rules apply",
    },
    {
      name: "Krishnapuram Palace",
      kind: "Palace · museum",
      line: "An 18th-century palace of the Travancore kings at **Kayamkulam**, about 45 km south, holding the **Gajendra Moksham** mural, the largest single mural panel found in Kerala.",
      time: "1.5 hours",
      tip: "Usually closed on Mondays; check",
    },
    {
      name: "Champakulam",
      kind: "Village · church · boat race",
      line: "A backwater village on the **Pamba** river with **St Mary's Forane Church**, one of the oldest churches in Kerala, and the Champakulam Moolam boat race in June or July.",
      time: "1 to 2 hours",
    },
    {
      name: "Pathiramanal",
      kind: "Island · birds",
      line: "A small wooded island in Vembanad Lake, reached by boat, where many water birds roost, especially in the cooler months.",
      time: "1 to 2 hours",
    },
    {
      name: "Karumadi Kuttan",
      kind: "Buddha statue",
      line: "A black stone Buddha in a small shrine at **Karumadi**, said to date from around the 11th century and protected by the state archaeology department.",
      time: "30 minutes",
    },
    {
      name: "The public ferry",
      kind: "Boat ride",
      line: "The State Water Transport ferries from the boat jetty to **Kottayam** and other villages cross the backwaters for a fraction of a houseboat's cost, a journey of two to three hours.",
      time: "Half a day",
      tip: "Check the current timetable at the jetty",
      image: "/images/journal/alleppey-houseboats-lake.jpg",
      imageAlt: "Houseboats out on the open water of the backwaters",
    },
  ],
  questions: [
    {
      q: "What is the best time to visit Alleppey?",
      a: "November to February is best, with cooler, drier weather and calm water. March to May is hot and humid. The monsoon, from June to September, is wet and green, with lower prices, and brings the snake boat races, including the Nehru Trophy in August.",
    },
    {
      q: "How many days do you need in Alleppey?",
      a: "Two days suit most travellers: one night on a houseboat, and a day for Kuttanad by small boat, the beach and Marari or Ambalappuzha. Add a third day for a slow ferry ride and Krishnapuram Palace, or simply to rest.",
    },
    {
      q: "How do you reach Alleppey?",
      a: "Alappuzha railway station, in town, is on the coastal line between Ernakulam and Thiruvananthapuram. Cochin International Airport is about 85 km away, and Kochi city about 55 km, a drive of 1.5 to 2 hours. Buses run often from Ernakulam.",
    },
    {
      q: "What are the top places to visit in Alleppey?",
      a: "**The backwaters by houseboat**, **Kuttanad**, **Alappuzha Beach and lighthouse**, **Marari Beach**, **Ambalappuzha Sri Krishna Temple**, **Krishnapuram Palace**, **Champakulam**, **Pathiramanal** island, **Karumadi Kuttan**, and the **public ferry** to Kottayam.",
    },
    {
      q: "How do you choose a houseboat in Alleppey?",
      a: "Book through an operator approved or classified by Kerala Tourism, and ask what is included: route, meals, air conditioning hours and the times of boarding and leaving. Boats usually board around noon, cruise in the afternoon, moor for the night and return by about 9 AM. For a quieter trip, ask for a smaller boat that can enter the narrower canals.",
    },
    {
      q: "Is an overnight houseboat worth it?",
      a: "Yes, for the evening and early morning on the water, which a day cruise misses. But cruising stops in the evening and the boat stays moored overnight, often near others, so do not expect to travel at night. If time or budget is short, a day cruise or a canoe trip through Kuttanad shows the backwaters well.",
    },
    {
      q: "Where should you stay in Alleppey?",
      a: "On a houseboat for one night; in a homestay or small resort on the backwaters near Punnamada or in Kuttanad; or on the coast at Marari Beach, about 11 km north. Town hotels are convenient for the station and jetty.",
    },
    {
      q: "What food should you try in Alleppey?",
      a: "**Karimeen pollichathu**, pearl spot fish roasted in banana leaf; **duck roast** and **duck curry** from the Kuttanad flocks; **fish curry** with tapioca; **appam** and stew; and the **palpayasam** of Ambalappuzha. Houseboat cooks usually prepare Kerala meals on board.",
    },
    {
      q: "When is the Nehru Trophy Boat Race?",
      a: "It is held on Punnamada Lake in August, traditionally on the second Saturday, though dates have varied: the 2026 race was on 22 August. The date for 2027 is set by the Nehru Trophy Boat Race Society; check before you plan.",
    },
  ],
  body: [
    {
      t: "p",
      text: "In the late afternoon on the backwaters, the houseboat slows and turns into a narrow canal. Coconut palms lean over the water on both sides. A woman washes pots on stone steps, a boy paddles a canoe loaded with grass, ducks scatter ahead of the bow, and beyond the bank the paddy fields stretch away, green and flat, lower than the water you are floating on. By dusk the boat is moored, the cook is frying fish, and the only sounds are frogs and a temple bell somewhere across the fields.",
    },
    {
      t: "p",
      text: "**Alleppey**, officially **Alappuzha**, is a busy town on the Kerala coast between Kochi and Kollam, and the gateway to the **backwaters**, the maze of lagoons, rivers and canals behind the shore. Most visitors come for a night on a houseboat, but there is more here: the low farmland of **Kuttanad**, old temples and churches, two beaches, and the snake boat races of the monsoon. This guide covers the town's story, how to see the backwaters well, a two-day plan, tickets, food and when to go.",
    },
    { t: "h", text: "A port, a canal town and the rice bowl of Kerala" },
    {
      t: "p",
      text: "Alappuzha grew as a port in the **18th century**, under **Raja Kesavadas**, the dewan of the kingdom of **Travancore**, who developed its harbour and network of canals. The **lighthouse** was established in **1862**. Its canals, warehouses and boat traffic earned it the name **Venice of the East**, a phrase often credited to Lord Curzon. Inland, generations of farmers drained the delta swamps of **Kuttanad**, building bunds of mud and coir and pumping out the water, to grow rice on land below sea level. In **2013** the FAO recognised the Kuttanad system as a Globally Important Agricultural Heritage System. The town is also the centre of Kerala's **coir** industry, which spins rope and matting from coconut husk.",
    },
    {
      t: "quote",
      text: "In Kuttanad the water is higher than the fields, and life is a long negotiation with it.",
    },
    { t: "h", text: "Seeing the backwaters well" },
    {
      t: "p",
      text: "A houseboat is the classic way, and a night on board is memorable, but it is not the only way. The big boats keep mostly to the wide channels and the open lake, and hundreds set out from the same jetties each day. To reach the narrow village canals, take a **canoe** or small motorboat for a few hours through Kuttanad, ideally early in the morning, when the birds are out and the light is soft. For a local view, ride a **State Water Transport ferry**, which carries villagers, schoolchildren and their shopping between landings. Spend at least one night on land as well, in a homestay by the water, to see village life at its own pace.",
    },
    { t: "h3", text: "Choosing and using a houseboat" },
    {
      t: "p",
      text: "Houseboats range from simple one-bedroom boats to large air-conditioned vessels with upper decks. Book through an operator approved or classified by Kerala Tourism, and agree the route, meals and timings in writing. Most boats board at about **noon**, cruise until the evening, moor for the night, and return to the jetty by about **9 AM**. Air conditioning is often run only at night. Ask for a boat with a smaller capacity if you want a quieter route.",
    },
    {
      t: "img",
      src: "/images/journal/alleppey-houseboat-palms.jpg",
      alt: "A Kerala houseboat with a cane and thatch roof moored at the edge of a backwater near Alappuzha, under tall coconut palms and dense tropical green, with a man standing on a small boat alongside and blue sky above",
      caption: "A houseboat moored under coconut palms on the backwaters of Alappuzha.",
      credit: "Pexels",
    },
    {
      t: "tip",
      kind: "local",
      title: "Take a canoe at dawn",
      text: "Book a small canoe or shikara for two or three hours from about 7 AM. You will slip into canals too narrow for houseboats, past homes, temples and fields, at the time of day when the backwaters are most alive.",
    },
    { t: "h3", text: "Kuttanad, the land below the water" },
    {
      t: "p",
      text: "South and east of the town, **Kuttanad** is the strangest and most beautiful part of the backwaters. Here the rice fields, called **padasekharams**, lie below the level of the canals that surround them, held back by earth bunds topped with coconut palms, and pumps lift the water out before each planting. From a canoe you look down on the fields from the water. Farmers grow rice, raise fish in the channels and herd ducks over the stubble after harvest, a way of life the FAO describes as rice, fish and duck farming working together. Visit in the growing season, when the paddy is green, or at harvest, when the fields turn gold. Treat the bunds as private land: they are paths and homes as well as walls, so ask before stepping ashore.",
    },
    { t: "h", text: "Alleppey in two days" },
    {
      t: "table",
      caption: "A plan for Alleppey",
      head: ["Day", "Morning", "Afternoon", "Evening"],
      rows: [
        ["1", "Arrive; board a houseboat at about noon", "Cruise Vembanad Lake and the wide channels", "Moored overnight; Kerala dinner on board"],
        ["2", "Leave the boat by 9 AM; canoe through Kuttanad", "Ambalappuzha temple or Marari Beach", "Sunset at Alappuzha beach and the lighthouse"],
        ["3 (optional)", "Ferry towards Kottayam and back", "Krishnapuram Palace at Kayamkulam", "Toddy shop supper"],
      ],
    },
    { t: "h", text: "Tickets and timings" },
    {
      t: "table",
      caption: "Alleppey's main sights (fees and hours change; check locally)",
      head: ["Sight", "Entry", "Notes"],
      rows: [
        ["Houseboat", "Priced per boat, by size and season", "Boarding about noon, return about 9 AM"],
        ["Canoe or shikara", "Priced per hour", "Best early morning"],
        ["Alappuzha lighthouse", "Small ticket", "Afternoons; check opening days"],
        ["Krishnapuram Palace", "Small ticket", "Usually closed on Mondays"],
        ["Ambalappuzha temple", "Free; offerings extra", "Kerala temple dress code; entry rules apply"],
        ["State Water Transport ferry", "Low fixed fares", "Timetables change; ask at the jetty"],
      ],
    },
    {
      t: "tip",
      kind: "avoid",
      title: "Do not book on the street",
      text: "Touts at the station and bus stand offer houseboats with unclear terms. Book with an approved operator, see the boat or its photos first, and confirm the route, meals and timings before you pay.",
    },
    { t: "h", text: "Food, toddy and coir" },
    {
      t: "p",
      text: "The backwaters eat from the water. Try **karimeen pollichathu**, pearl spot fish marinated in spices and roasted in banana leaf; **duck roast**, from the flocks herded through the Kuttanad fields after the harvest; prawns, crab and **fish curry** soured with kodampuli and eaten with **tapioca**; and **appam** with stew for breakfast. Toddy shops, serving palm toddy with spicy fish and tapioca, are part of local life; choose a licensed, well-run one. At Ambalappuzha, the temple's **palpayasam** is famous across Kerala. Look for **coir** mats and rugs in the town, the craft that made Alappuzha's fortune.",
    },
    {
      t: "img",
      src: "/images/journal/alleppey-houseboat-sunset.jpg",
      alt: "A houseboat on the Alappuzha backwaters at sunset, a dark shape on still water reflecting an orange sky, with a line of palm trees silhouetted on the far bank",
      caption: "A houseboat on the backwaters of Alappuzha at sunset.",
      credit: "Pexels",
    },
    {
      t: "tip",
      kind: "know",
      title: "Mosquitoes and the monsoon",
      text: "Carry insect repellent for evenings on the water, and check that your boat has mosquito nets or screens. In the monsoon, heavy rain can cancel cruises, and the race days fill hotels and boats months ahead.",
    },
    { t: "h", text: "When to go" },
    {
      t: "table",
      caption: "Alleppey through the year",
      head: ["Months", "Weather", "What's on"],
      rows: [
        ["November to February", "Cooler and drier; calm water", "Peak season; Christmas and New Year crowds"],
        ["March to May", "Hot and humid", "Fewer visitors; Vishu in April"],
        ["June to July", "Monsoon rain", "Champakulam Moolam boat race"],
        ["August", "Monsoon", "Nehru Trophy Boat Race on Punnamada Lake (2026: 22 August)"],
        ["September to October", "Rain easing", "Onam in August or September; boat races in the region"],
      ],
    },
    { t: "h", text: "Alleppey with WanderMate" },
    {
      t: "p",
      text: "Our [Kerala](/destinations/kerala) journeys include a slow boat through the backwaters, and we plan private journeys across India on request, so Alleppey can be paired with Fort Kochi, the hills or the temple festivals; [tell us what you have in mind](/plan). Before you go, read our guide to [choosing a Kerala houseboat](/journal/kerala-backwaters-houseboat-guide), and for the hills a few hours inland, our [Munnar travel guide](/travel-guides/munnar).",
    },
  ],
  faqs: [
    { q: "Is Alleppey the same as Alappuzha?", a: "Yes. Alappuzha is the official name of the town and district; Alleppey is the older English form, still widely used." },
    { q: "Why is Alleppey called the Venice of the East?", a: "For its canals, boat traffic and waterside warehouses. The phrase is often credited to Lord Curzon, Viceroy of India at the start of the 20th century." },
    { q: "Is Kuttanad really below sea level?", a: "Yes. Much of its rice land lies about 1 to 3 metres below sea level, reclaimed from the delta and protected by bunds. The FAO recognised the system as a Globally Important Agricultural Heritage System in 2013." },
  ],
  sources: [
    { name: "Kerala Tourism: Heritage status for Kuttanad", url: "https://www.keralatourism.org/kerala-article/2013/heritage-status-kuttanad/455" },
    { name: "Incredible India: Alappuzha", url: "https://www.incredibleindia.gov.in/en/kerala/alappuzha" },
    { name: "FAO: Kuttanad Below Sea Level Farming System", url: "https://www.fao.org/giahs/around-the-world/detail/india-kuttanad/en" },
    { name: "Directorate General of Lighthouses: Alappuzha Lighthouse", url: "https://dgll.nic.in/DGLL-light-house-location/about-kochi/alappuzha-lighthouse" },
    { name: "Incredible India: Krishnapuram Palace", url: "https://www.incredibleindia.gov.in/en/kerala/alappuzha/krishnapuram-palace" },
  ],
  destination: "kerala",
  tours: ["arts-and-backwaters"],
  journal: ["kerala-backwaters-houseboat-guide", "theyyam-season-north-kerala-guide"],
};

export default guide;
