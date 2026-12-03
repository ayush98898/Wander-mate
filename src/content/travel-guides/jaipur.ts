import type { TravelGuide } from "@/lib/travel-guides";

const guide: TravelGuide = {
  slug: "jaipur",
  name: "Jaipur",
  altNames: ["Pink City"],
  state: "Rajasthan",
  published: "2026-12-01",
  updated: "2026-12-01",
  seo: {
    title: "Jaipur Travel Guide: Best Time, Days, Sights, Tickets",
    description:
      "Jaipur travel guide: best time to visit, how many days, how to reach, where to stay, Amber Fort, Hawa Mahal and City Palace, the composite ticket, food and shopping.",
    keywords: ["Jaipur travel guide", "places to visit in Jaipur", "best time to visit Jaipur", "Jaipur itinerary", "Pink City"],
  },
  answer:
    "Jaipur, the Pink City and capital of Rajasthan, was founded in 1727 by Sawai Jai Singh II and is a UNESCO World Heritage city. Spend two to three days: Amber Fort, the City Palace, Hawa Mahal and Jantar Mantar, the bazaars and Nahargarh at sunset. October to March is the best time. It is about five hours from Delhi by road.",
  image: "/images/journal/jaipur-hawa-mahal-facade.jpg",
  imageAlt: "The Hawa Mahal in Jaipur: a tall honeycomb facade of pink and terracotta sandstone with hundreds of small latticed windows and domed balconies rising in tiers against a blue sky with white clouds",
  imagePosition: "50% 40%",
  glance: [
    { k: "State", v: "Rajasthan" },
    { k: "Founded", v: "1727, by Sawai Jai Singh II" },
    { k: "UNESCO", v: "Jantar Mantar (2010), walled city (2019), Amber Fort (2013)" },
    { k: "Best time", v: "October to March" },
    { k: "Days needed", v: "Two to three" },
    { k: "Airport", v: "Jaipur International, about 12 km from the old city" },
    { k: "From Delhi", v: "About 280 km, 5 hours by road" },
  ],
  questions: [
    {
      q: "What is the best time to visit Jaipur?",
      a: "October to March, when days are warm and clear and evenings cool; December and January mornings can be cold. April to June is very hot, often above 40°C, and July to September brings the monsoon. Mid-January has the kite festival of Makar Sankranti, and late January the Jaipur Literature Festival.",
    },
    {
      q: "How many days do you need in Jaipur?",
      a: "Two full days cover the essentials: Amber Fort and Jaigarh on one day, the City Palace, Jantar Mantar, Hawa Mahal and the bazaars on the other. A third day adds Nahargarh, the Albert Hall Museum and a block-printing village such as Sanganer or Bagru.",
    },
    {
      q: "How do you reach Jaipur?",
      a: "Jaipur International Airport, at Sanganer, is about 12 km from the old city, around 30 minutes by road, with flights from most Indian cities. Fast trains from Delhi take about four to five hours, and the expressway drive about five. Jaipur is the third corner of the Golden Triangle with Delhi and Agra.",
    },
    {
      q: "What are the top places to visit in Jaipur?",
      a: "**Amber Fort**, the **City Palace**, **Hawa Mahal**, **Jantar Mantar**, **Nahargarh Fort** at sunset, **Jaigarh Fort**, the **Albert Hall Museum**, **Jal Mahal** in Man Sagar lake, and the bazaars of the walled city: Johari, Bapu and Tripolia.",
    },
    {
      q: "Is there a combined ticket for Jaipur's monuments?",
      a: "Yes. The composite ticket, valid for two days, covers Amber Fort, Hawa Mahal, Jantar Mantar, the Albert Hall Museum, Nahargarh and some smaller sites. Rates were raised from January 2026, so check the current price. The City Palace, run by the royal family's trust, and Jaigarh have their own tickets.",
    },
    {
      q: "Why is Jaipur called the Pink City?",
      a: "In 1876 Maharaja Sawai Ram Singh II had the old city painted a terracotta pink, the colour of hospitality, to welcome the Prince of Wales. By law the buildings of the walled city are still painted in that colour.",
    },
    {
      q: "Where should you stay in Jaipur?",
      a: "Stay inside or near the walled city for walking access to the bazaars and monuments, or on the road to Amber for heritage hotels and quick access to the fort. Many old havelis and palaces are now hotels. C-Scheme and MI Road are central and convenient for restaurants.",
    },
    {
      q: "What food should you try in Jaipur?",
      a: "**Dal baati churma**, **pyaaz kachori** for breakfast, **ghewar** in the monsoon and festival season, thick **lassi** in a clay cup, **laal maas** for meat eaters, and a Rajasthani **thali**. The old bazaars around Johari Bazaar and MI Road have the best-known sweet and snack shops.",
    },
    {
      q: "Is Jaipur part of the Golden Triangle?",
      a: "Yes. The Golden Triangle links Delhi, Agra and Jaipur, each about four to five hours from the others by road. A typical circuit takes five to seven days.",
    },
  ],
  body: [
    {
      t: "p",
      text: "In the early morning the bazaars of the old city are still shuttered, and the long arcades of pink stone are empty but for sweepers, tea sellers and pigeons. Then the shutters go up one by one, the bicycles and scooters pour in, and by ten o'clock **Johari Bazaar** is a river of colour: bangles and gemstones, bolts of block-printed cotton, sweets frying in iron pans, and above it all the windows of the **Hawa Mahal**, a honeycomb of pink sandstone built so the women of the court could watch the street unseen.",
    },
    {
      t: "p",
      text: "**Jaipur** is one of the great cities of India, and one of the easiest to love. It was built to a plan, it is full of palaces, forts and workshops, and it is still very much a living city. This guide covers the history, the sights worth your time, a two- and three-day plan, tickets, food, shopping and when to go.",
    },
    { t: "h", text: "A city built to a plan" },
    {
      t: "p",
      text: "In **1727** the Kachwaha ruler **Sawai Jai Singh II**, outgrowing his hill capital at **Amber**, founded a new city on the plain below. With the architect **Vidyadhar Bhattacharya** he laid it out on a grid of wide streets and blocks, drawing on the principles of the **Vastu Shastra**, with walls and gates all round. Jai Singh was also an astronomer, and built the great observatory of **Jantar Mantar** beside his palace. UNESCO listed Jantar Mantar in **2010**, Amber Fort among the Hill Forts of Rajasthan in **2013**, and the walled city of Jaipur in **2019**.",
    },
    {
      t: "quote",
      text: "Jaipur was planned like a map of the heavens and built like a bazaar: the grid is perfect, and the life in it never is.",
    },
    { t: "h", text: "The essential sights" },
    {
      t: "list",
      ordered: true,
      items: [
        "**Amber Fort**, about 11 km north, the old capital on its ridge above Maota Lake, with the Sheesh Mahal and Ganesh Pol. Go at 8 AM. See our [Amber Fort guide](/journal/amber-fort-jaipur-guide).",
        "**The City Palace**, still partly the home of the royal family, with courtyards, museums of textiles and arms, and the painted gates of the **Pritam Niwas Chowk**.",
        "**Jantar Mantar**, Jai Singh's observatory of giant masonry instruments, including a sundial about **27 metres** high that tells the local time to within seconds.",
        "**Hawa Mahal**, the Palace of Winds of **1799**, built by **Sawai Pratap Singh**, best seen from the street in the morning and from the cafés opposite.",
        "**Nahargarh Fort**, on the ridge above the city, for the sunset over Jaipur.",
        "**The Albert Hall Museum**, in Ram Niwas Garden, the state museum in an Indo-Saracenic building opened in **1887**, beautifully lit at night.",
        "**Jal Mahal**, the water palace in Man Sagar lake, seen from the lakeside promenade on the road to Amber.",
      ],
    },
    {
      t: "img",
      src: "/images/journal/jaipur-city-palace-blue-room.jpg",
      alt: "A room in the City Palace of Jaipur with walls, arches and ceiling painted in deep blue and white floral patterns, with white marble floors and a row of scalloped arches",
      caption: "The blue rooms of the City Palace, painted from floor to ceiling in floral patterns.",
      credit: "Pexels",
    },
    {
      t: "tip",
      kind: "local",
      title: "Do the forts early, the city late",
      text: "Amber is best at opening time and fills with coaches by mid-morning. Spend the heat of the day in the City Palace museums, walk the bazaars in the late afternoon, and finish at Nahargarh for the sunset.",
    },
    { t: "h", text: "Jaipur in two or three days" },
    {
      t: "table",
      caption: "A plan for Jaipur",
      head: ["Day", "Morning", "Afternoon", "Evening"],
      rows: [
        ["1", "Amber Fort at 8 AM, then Jaigarh", "Jal Mahal; lunch; Panna Meena ka Kund step-well", "Nahargarh for sunset"],
        ["2", "City Palace and Jantar Mantar", "Hawa Mahal and the bazaars on foot", "Albert Hall Museum lit up"],
        ["3", "Block printing at Sanganer or Bagru", "Blue pottery workshop; Galta Ji, the monkey temple", "Dinner in a heritage haveli"],
      ],
    },
    { t: "h", text: "Tickets and timings" },
    {
      t: "table",
      caption: "Jaipur's main sights (rates revised in January 2026; check at the counter)",
      head: ["Sight", "Ticket", "Usual hours"],
      rows: [
        ["Amber Fort", "Composite ticket or own ticket", "About 8 AM to 5:30 PM"],
        ["Hawa Mahal", "Composite ticket or own ticket", "About 9 AM to 5 PM"],
        ["Jantar Mantar", "Composite ticket or own ticket", "Daytime"],
        ["Albert Hall Museum", "Composite ticket or own ticket", "Day, with evening opening"],
        ["Nahargarh Fort", "Composite ticket or own ticket", "Day, with evening access"],
        ["City Palace", "Separate ticket (royal trust)", "Daytime"],
        ["Jaigarh Fort", "Separate ticket", "Daytime"],
      ],
    },
    {
      t: "tip",
      kind: "know",
      title: "The composite ticket pays for itself",
      text: "If you will visit three or more of the state monuments, buy the two-day composite ticket at the first one. Carry ID, as Indian and foreign rates differ.",
    },
    { t: "h", text: "Food, shopping and crafts" },
    {
      t: "img",
      src: "/images/journal/jaipur-jal-mahal-sunset.jpg",
      alt: "Jal Mahal, a sandstone palace with domed corner pavilions, standing in the still water of Man Sagar lake at sunset, with the Aravalli hills behind under a red and orange sky",
      caption: "Jal Mahal in Man Sagar lake at sunset, with the Aravalli hills behind.",
      credit: "Pexels",
    },
    {
      t: "p",
      text: "Jaipur is one of the best cities in India for crafts. Look for **block-printed cotton** from Sanganer and Bagru, **blue pottery**, **lac bangles** in the lanes off Tripolia Bazaar, leather **mojaris** in Bapu Bazaar, and jewellery and gemstones in **Johari Bazaar**. Visiting a workshop is the best way to understand the work and buy it well.",
    },
    {
      t: "tip",
      kind: "avoid",
      title: "The gem scam",
      text: "Be wary of anyone who offers to take you to a gem dealer, or who proposes that you carry gems abroad to sell at a profit. It is a long-running scam. Buy only from established shops, ask for a certificate for valuable stones, and never pay for goods to be shipped later by a stranger.",
    },
    {
      t: "img",
      src: "/images/journal/jaipur-albert-hall.jpg",
      alt: "The Albert Hall Museum in Jaipur, an ornate sandstone building with domes, arches and chhatris, with a large flock of pigeons on the paved plaza in front under a blue sky",
      caption: "The Albert Hall Museum, Rajasthan's state museum, in Ram Niwas Garden.",
      credit: "Pexels",
    },
    { t: "h", text: "When to go" },
    {
      t: "table",
      caption: "Jaipur through the year",
      head: ["Months", "Weather", "What's on"],
      rows: [
        ["October to November", "Warm days, pleasant evenings", "Diwali, when the bazaars are lit"],
        ["December to February", "Cool to cold mornings, sunny days", "Makar Sankranti kites (14 January); Jaipur Literature Festival (late January)"],
        ["March", "Warming up", "Holi; Gangaur (March or April)"],
        ["April to June", "Very hot, often above 40°C", "Few visitors; sightsee early"],
        ["July to September", "Monsoon rain, green hills", "Teej festival"],
      ],
    },
    { t: "h", text: "Jaipur with WanderMate" },
    {
      t: "p",
      text: "We plan private journeys in [Rajasthan](/destinations/rajputana) on request. **Rajputana in Private** links Jaipur with Jodhpur and Udaipur, and the **Jaipur Crafts Trail** goes behind the scenes with block-printers and blue-pottery makers. Read our guides to [Amber Fort](/journal/amber-fort-jaipur-guide) and [the Pushkar Fair](/journal/pushkar-fair-2026-guide), and for the rest of the Golden Triangle, [the Taj Mahal](/journal/taj-mahal-tickets-timings-guide) and [Old Delhi](/journal/old-delhi-red-fort-jama-masjid-guide).",
    },
  ],
  faqs: [
    { q: "Is Jaipur safe for tourists?", a: "Yes, Jaipur is generally safe and very used to visitors. Take the usual care in crowded bazaars, use registered taxis or app cabs, and be wary of touts offering shopping trips or gem deals." },
    { q: "What is Jaipur famous for?", a: "Its pink walled city, Amber Fort, the City Palace, Hawa Mahal and Jantar Mantar, and its crafts: block printing, blue pottery, gemstones and jewellery." },
    { q: "Can I do Jaipur as a day trip from Delhi?", a: "It is possible but rushed, with about ten hours on the road. Two nights is the minimum to see Jaipur properly." },
  ],
  sources: [
    { name: "UNESCO: Jaipur City, Rajasthan", url: "https://whc.unesco.org/en/list/1605/" },
    { name: "UNESCO: The Jantar Mantar, Jaipur", url: "https://whc.unesco.org/en/list/1338/" },
    { name: "Rajasthan Tourism: Jaipur", url: "https://www.tourism.rajasthan.gov.in/jaipur.html" },
    { name: "Pink City Post: monument fees from 1 January 2026", url: "https://www.pinkcitypost.com/visiting-jaipurs-heritage-sites-to-cost-more-from-jan-1-what-tourists-should-know/" },
    { name: "Wikipedia: History of Jaipur", url: "https://en.wikipedia.org/wiki/History_of_Jaipur" },
  ],
  destination: "rajputana",
  tours: ["rajputana-in-private", "jaipur-crafts-trail", "udaipur-lakes-and-palaces"],
  journal: ["amber-fort-jaipur-guide", "pushkar-fair-2026-guide"],
};

export default guide;
