import type { TravelGuide } from "@/lib/travel-guides";

const guide: TravelGuide = {
  slug: "darjeeling",
  name: "Darjeeling",
  state: "West Bengal",
  published: "2026-12-24",
  updated: "2026-12-24",
  seo: {
    title: "Darjeeling Travel Guide: Tiger Hill, Toy Train, Tea",
    description:
      "Darjeeling travel guide: best time to visit, how many days, Tiger Hill sunrise over Kanchenjunga, the toy train, tea estates, monasteries, food and travel.",
    keywords: ["Darjeeling travel guide", "places to visit in Darjeeling", "best time to visit Darjeeling", "Darjeeling toy train", "Tiger Hill sunrise"],
  },
  answer:
    "Darjeeling is a hill town at about 2,000 metres in northern West Bengal, famous for its tea, its Himalayan toy train and the view of Kanchenjunga, the world's third-highest mountain. Spend two or three days. October to December brings the clearest views, and March to May is pleasant. It is about 70 km, roughly three hours, from Bagdogra airport.",
  image: "/images/journal/darjeeling-kanchenjunga-mono.jpg",
  imageAlt: "Black and white view of the snow-covered Kanchenjunga massif as seen from Darjeeling, its jagged summit ridges and glaciers bright against a dark sky with streaks of cloud",
  imagePosition: "50% 40%",
  glance: [
    { k: "State", v: "West Bengal" },
    { k: "Altitude", v: "About 2,000 m" },
    { k: "Best time", v: "October to December for views; March to May for weather" },
    { k: "Days needed", v: "Two to three" },
    { k: "Airport", v: "Bagdogra, about 65 to 70 km, around 3 hours" },
    { k: "Railway", v: "New Jalpaiguri (NJP), about 70 to 75 km; toy train to Darjeeling" },
    { k: "UNESCO", v: "Darjeeling Himalayan Railway, 1999 (Mountain Railways of India)" },
  ],
  highlights: [
    "**Sunrise on Kanchenjunga from Tiger Hill**, the snow turning pink then gold",
    "**The toy train round the Batasia Loop**, with the mountains behind",
    "**A cup of first-flush tea** where it was grown",
    "**Morning on Chowrasta**, as the town wakes and the clouds lift",
    "**Red pandas at the Himalayan zoo**, and the story of Everest at HMI",
    "**The cable car over the tea gardens** to the valley below",
  ],
  topPlaces: [
    {
      name: "Tiger Hill",
      kind: "Viewpoint · sunrise",
      line: "A summit at about **2,590 m**, some 11 km from town, where crowds gather before dawn to watch the sun strike **Kanchenjunga** (**8,586 m**) and the peaks of the eastern Himalaya.",
      time: "Half a day, from about 4 AM",
      tip: "Clear skies are likeliest from October to December",
      image: "/images/journal/darjeeling-kanchenjunga-sunrise.jpg",
      imageAlt: "Kanchenjunga lit orange by the rising sun above dark ridges",
    },
    {
      name: "Toy train and Batasia Loop",
      kind: "Heritage railway · UNESCO",
      line: "The **Darjeeling Himalayan Railway**, a narrow-gauge line opened in **1881** and a UNESCO site since **1999**; the joy ride to **Ghum** circles the **Batasia Loop** with its war memorial and mountain views.",
      time: "2 hours for the joy ride",
      tip: "Book ahead; steam rides cost more than diesel",
    },
    {
      name: "Chowrasta and the Mall",
      kind: "Town square · promenade",
      line: "The open square at the top of the town and the walk around **Observatory Hill**, with benches, ponies, cafés and, on clear days, Kanchenjunga at the end of the road.",
      time: "1 to 2 hours",
    },
    {
      name: "Happy Valley Tea Estate",
      kind: "Tea estate",
      line: "One of the oldest tea gardens close to town, about 3 km away, where in season you can watch tea being processed and taste the estate's teas.",
      time: "1.5 hours",
      tip: "The factory may be closed in winter and on some days; check",
    },
    {
      name: "Himalayan Zoo and HMI",
      kind: "Zoo · mountaineering museum",
      line: "The **Padmaja Naidu Himalayan Zoological Park**, known for red pandas and snow leopards, beside the **Himalayan Mountaineering Institute**, founded in **1954** after the first ascent of Everest, with a museum of Himalayan climbing.",
      time: "2 to 3 hours",
      tip: "Usually closed on Thursdays",
    },
    {
      name: "Ghum Monastery",
      kind: "Buddhist monastery",
      line: "The **Yiga Choeling** monastery at Ghum, founded in the 19th century, with a large statue of the Maitreya Buddha, near the highest station of the toy train.",
      time: "45 minutes",
    },
    {
      name: "Peace Pagoda",
      kind: "Buddhist stupa",
      line: "A white stupa built by the Japanese Buddhist order **Nipponzan Myohoji**, with gilded figures of the Buddha, a short walk from the Japanese temple on the slopes below town.",
      time: "1 hour",
    },
    {
      name: "Darjeeling Ropeway",
      kind: "Cable car",
      line: "Cable cars that glide from the edge of town down over steep tea gardens towards the valley floor, with views of the hills on either side.",
      time: "1.5 hours",
      tip: "Closed in bad weather; queues build by mid-morning",
      image: "/images/journal/darjeeling-ropeway-tea.jpg",
      imageAlt: "A yellow cable car over the tea gardens of Darjeeling",
    },
    {
      name: "Tibetan Refugee Self Help Centre",
      kind: "Craft centre",
      line: "A workshop set up by Tibetan refugees in **1959**, where weavers make carpets and other crafts, with a shop for their work.",
      time: "1 hour",
    },
    {
      name: "The Kanchenjunga range",
      kind: "View",
      line: "The great wall of snow peaks to the north, seen from almost anywhere in town on a clear morning, from rooftops, terraces and the Mall.",
      time: "Every clear morning",
      image: "/images/journal/darjeeling-kanchenjunga-range.jpg",
      imageAlt: "The snow-covered Kanchenjunga range above forested ridges",
    },
  ],
  questions: [
    {
      q: "What is the best time to visit Darjeeling?",
      a: "October to December gives the clearest mountain views, with cool, dry weather; December nights are cold. March to May is pleasant and brings the spring tea harvest, though haze can hide the mountains. The monsoon, from June to September, is wet, misty and prone to landslides.",
    },
    {
      q: "How many days do you need in Darjeeling?",
      a: "Two to three days. Spend one morning on Tiger Hill and the toy train to Ghum, a day on the zoo, HMI, a tea estate and the ropeway, and keep a spare morning in case cloud hides Kanchenjunga.",
    },
    {
      q: "How do you reach Darjeeling?",
      a: "Fly to Bagdogra, about 65 to 70 km away, or take a train to New Jalpaiguri (NJP), about 70 to 75 km away, then drive about three hours up the hill. The toy train also climbs from NJP to Darjeeling, a slow and scenic journey of most of a day.",
    },
    {
      q: "What are the top places to visit in Darjeeling?",
      a: "**Tiger Hill**, the **toy train and Batasia Loop**, **Chowrasta and the Mall**, **Happy Valley Tea Estate**, the **Himalayan Zoo and HMI**, **Ghum Monastery**, the **Peace Pagoda**, the **Darjeeling Ropeway**, the **Tibetan Refugee Self Help Centre**, and the **Kanchenjunga range** itself.",
    },
    {
      q: "How much is the Darjeeling toy train joy ride?",
      a: "Fares vary by engine and season. In the 2026 festive season, extra diesel joy rides between Darjeeling and Ghum were priced at about ₹800; steam rides cost more. Book through Indian Railways or at the station, well ahead in peak season.",
    },
    {
      q: "Can you see Everest from Tiger Hill?",
      a: "On very clear mornings, a small peak far to the west is pointed out as Everest, but the great sight is Kanchenjunga, close and huge to the north. Clouds often hide both, so allow a spare morning.",
    },
    {
      q: "Where should you stay in Darjeeling?",
      a: "Near Chowrasta and the Mall for walking, in a heritage hotel from the colonial era, or in a tea-estate bungalow outside town for quiet. Ask for a room with a north view of Kanchenjunga.",
    },
    {
      q: "What food should you try in Darjeeling?",
      a: "**Momos** and **thukpa**, Tibetan **shapale** pies, Nepali **sel roti** and dal bhat, and of course **Darjeeling tea**, best tasted plain, without milk. Bakeries and old tea rooms on the Mall serve cakes and breakfasts.",
    },
    {
      q: "Is Darjeeling safe to visit in the monsoon?",
      a: "Travel is possible, but heavy rain causes landslides that can block the roads from the plains for hours or days, and mist hides the views. If you must go between June and September, keep your plans flexible and check road conditions.",
    },
  ],
  body: [
    {
      t: "p",
      text: "At four in the morning, the road to **Tiger Hill** is a line of headlights climbing through the dark. At the top, people stand packed together in woollen hats, cupping glasses of tea, facing north into nothing. Then a pink light touches a single point high in the sky, and spreads, and the vast white wall of **Kanchenjunga** appears out of the darkness, glowing rose, then gold, then white, while the valleys below are still in night.",
    },
    {
      t: "p",
      text: "**Darjeeling**, on a ridge in the far north of West Bengal, grew from a small hill village into the summer retreat of British India and the capital of the world's most famous tea. Today it is a crowded, steep, lively town of Nepali, Tibetan, Lepcha and Bengali life, with tea gardens tumbling down the slopes around it and the toy train still puffing through its streets. This guide covers its story, how to see it well, a two- or three-day plan, tickets, food and when to go.",
    },
    { t: "h", text: "From hill village to queen of the hills" },
    {
      t: "p",
      text: "In the 1830s, the East India Company acquired the ridge from the kingdom of Sikkim as a sanatorium, a cool refuge from the plains. Tea planting began in the 1840s and 1850s, and estates spread across the hills, worked largely by labourers from Nepal. In **1881** the **Darjeeling Himalayan Railway** reached the town, climbing from the plains on a 2-foot gauge line full of loops and zig-zags; UNESCO inscribed it in **1999**. After independence, Tibetan refugees arrived from 1959, and in **1954** the **Himalayan Mountaineering Institute** was founded here, after Tenzing Norgay, who lived in Darjeeling, reached the summit of Everest with Edmund Hillary. **Darjeeling tea** was the first product in India to receive a geographical indication.",
    },
    {
      t: "quote",
      text: "In Darjeeling everyone looks north in the morning, and on the days the mountain shows itself, the whole town seems to stop and breathe.",
    },
    { t: "h", text: "Seeing Darjeeling well" },
    {
      t: "p",
      text: "Darjeeling rewards slowness. The views come and go with the clouds, so rise early every day: mornings are clearest, and by noon the mist often rolls up from the valleys. Walk rather than drive in the town, which is steep but compact, and use taxis for Tiger Hill, Ghum and the tea estates. Spend at least one afternoon simply wandering the Mall and Chowrasta, drinking tea and watching the town. Do the joy ride on the toy train for the experience, and if you have time, ride a longer stretch of the line through the bazaars of the hill towns below.",
    },
    {
      t: "img",
      src: "/images/journal/darjeeling-ropeway-tower.jpg",
      alt: "A red cable car of the Darjeeling ropeway hanging from cables beside a steel pylon above a steep, bright green tea garden, with mist and trees on the hillside beyond",
      caption: "A cable car of the Darjeeling ropeway passing over a steep tea garden in the mist.",
      credit: "Pexels",
    },
    {
      t: "tip",
      kind: "local",
      title: "Watch Kanchenjunga from town if Tiger Hill is full",
      text: "Tiger Hill is often crowded and noisy at sunrise. If you would rather avoid it, watch the dawn on Kanchenjunga from Observatory Hill, Chowrasta or a hotel rooftop facing north. The light on the mountain is just as beautiful.",
    },
    { t: "h3", text: "Riding the toy train" },
    {
      t: "p",
      text: "The little blue trains of the Darjeeling Himalayan Railway are the town's great pleasure. The line climbs from the plains at New Jalpaiguri to Darjeeling in a series of loops, reverses and zig-zags, running through the middle of bazaars so close that shopkeepers step back to let it pass. Most visitors take the **joy ride**, a round trip of about two hours from Darjeeling to **Ghum**, often called the highest station on the line, with a stop at the **Batasia Loop**, where the track spirals round a garden and war memorial with Kanchenjunga beyond. Some joy rides are hauled by vintage steam engines, which cost more and sell out first. For a longer journey, ride down to **Kurseong**, a few hours below, and return by road.",
    },
    { t: "h3", text: "Into the tea gardens" },
    {
      t: "p",
      text: "Tea gardens cover the slopes all around Darjeeling, and walking among them is one of the joys of a visit. Pickers move along the rows with baskets on their backs, picking the youngest leaves and buds by hand. At **Happy Valley**, close to town, and at larger estates further out, you can usually see the withering, rolling and drying of the leaf in season, and taste the teas. Go in the morning, when picking is under way, wear sturdy shoes for the steep paths, and ask before photographing the pickers.",
    },
    { t: "h", text: "Darjeeling in two or three days" },
    {
      t: "table",
      caption: "A plan for Darjeeling",
      head: ["Day", "Morning", "Afternoon", "Evening"],
      rows: [
        ["1", "Tiger Hill at sunrise; Ghum Monastery; Batasia Loop", "Toy train joy ride", "Chowrasta and the Mall"],
        ["2", "Himalayan Zoo and HMI", "Happy Valley Tea Estate; Tibetan Refugee Self Help Centre", "Tea tasting in town"],
        ["3", "Darjeeling Ropeway", "Peace Pagoda and the Japanese temple", "Sunset from Observatory Hill"],
      ],
    },
    { t: "h", text: "Tickets and timings" },
    {
      t: "table",
      caption: "Darjeeling's main sights (fees and hours change; check locally)",
      head: ["Sight", "Entry", "Notes"],
      rows: [
        ["Tiger Hill", "Small fee reported; viewing gallery may cost more", "Leave town by about 4 AM"],
        ["Toy train joy ride", "About ₹800 for diesel (2026 festive services); steam more", "Book ahead in peak season"],
        ["Himalayan Zoo and HMI", "Combined ticket", "Usually closed on Thursdays"],
        ["Happy Valley Tea Estate", "Free or small fee", "Factory visits depend on season and day"],
        ["Darjeeling Ropeway", "Ticket", "Weather permitting"],
        ["Monasteries and Peace Pagoda", "Free; donations welcome", "Daytime"],
      ],
    },
    {
      t: "tip",
      kind: "know",
      title: "Bring warm layers",
      text: "Even in spring and autumn, Darjeeling mornings are cold, and in December and January temperatures near freezing. Bring a warm jacket, hat and gloves for Tiger Hill, and expect few heated rooms in older hotels.",
    },
    { t: "h", text: "Tea, food and crafts" },
    {
      t: "p",
      text: "Darjeeling tea is picked in **flushes**: the delicate **first flush** in spring, the fuller, muscatel **second flush** in early summer, and lighter autumn teas. Buy from estates or established tea shops, and ask to taste before you buy. Eat **momos** and **thukpa** in small Tibetan cafés, **shapale**, fried pies of spiced meat, Nepali **sel roti** and dal bhat, and the cakes and breakfasts of the old bakeries on the Mall. Look for Tibetan carpets, woollens, prayer flags, thangka paintings and silver in the bazaars and at the refugee centre.",
    },
    {
      t: "img",
      src: "/images/journal/darjeeling-kanchenjunga-range.jpg",
      alt: "The snow-covered Kanchenjunga range rising above layers of dark forested ridges and valleys under a blue sky with a lenticular cloud above the summit",
      caption: "The Kanchenjunga range above the forested ridges, the view to the north of Darjeeling.",
      credit: "Pexels",
    },
    {
      t: "tip",
      kind: "avoid",
      title: "Avoid buying cheap 'Darjeeling' tea",
      text: "Much tea sold as Darjeeling in markets is blended or from elsewhere. Look for the Darjeeling tea logo, buy from an estate or a reputable shop, and expect to pay a fair price for a good first or second flush.",
    },
    { t: "h", text: "When to go" },
    {
      t: "table",
      caption: "Darjeeling through the year",
      head: ["Months", "Weather", "What's on"],
      rows: [
        ["October to December", "Cool and clear; cold nights", "The best views; Durga Puja and Diwali in autumn"],
        ["January to February", "Cold, sometimes snow on the hills", "Losar, the Tibetan New Year, in some years"],
        ["March to May", "Mild and pleasant; some haze", "First flush tea harvest; peak holiday season"],
        ["June to September", "Monsoon; mist and landslides", "Green and quiet; travel can be disrupted"],
      ],
    },
    { t: "h", text: "Darjeeling with WanderMate" },
    {
      t: "p",
      text: "We plan private journeys across India on request, and can build a few days in Darjeeling into a longer journey through the eastern Himalaya or after a stay in Kolkata; [tell us what you have in mind](/plan). Read our guide to [Kolkata by the Hooghly](/journal/hooghly-ferry-dakshineswar-belur-math-guide), and for another great Himalayan hill town, our [Manali travel guide](/travel-guides/manali). For the other high mountain journey we know well, see our [Leh and Ladakh travel guide](/travel-guides/leh-ladakh).",
    },
  ],
  faqs: [
    { q: "Is the Darjeeling toy train a UNESCO site?", a: "Yes. The Darjeeling Himalayan Railway, opened in 1881, was inscribed by UNESCO in 1999 and is part of the Mountain Railways of India World Heritage property." },
    { q: "How far is Darjeeling from Bagdogra?", a: "About 65 to 70 km by road, which takes around three hours, longer in traffic or bad weather." },
    { q: "What is the altitude of Darjeeling?", a: "About 2,000 metres. Tiger Hill, above the town, rises to about 2,590 metres." },
  ],
  sources: [
    { name: "UNESCO: Mountain Railways of India", url: "https://whc.unesco.org/en/list/944/" },
    { name: "Darjeeling district: Happy Valley Tea Estate", url: "https://darjeeling.gov.in/tourist-place/happy-valley-tea-estate/" },
    { name: "Incredible India: Darjeeling Himalayan Railway", url: "https://incredibleindia.gov.in/en/west-bengal/darjeeling/darjeeling-himalayan-railway" },
    { name: "Incredible India: Tiger Hill", url: "https://www.incredibleindia.gov.in/en/west-bengal/darjeeling/tiger-hill" },
    { name: "Incredible India: Padmaja Naidu Himalayan Zoological Park", url: "https://www.incredibleindia.gov.in/en/west-bengal/darjeeling/padmaja-naidu-himalayan-zoological-park" },
  ],
  journal: ["hooghly-ferry-dakshineswar-belur-math-guide"],
};

export default guide;
