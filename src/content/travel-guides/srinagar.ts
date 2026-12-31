import type { TravelGuide } from "@/lib/travel-guides";

const guide: TravelGuide = {
  slug: "srinagar",
  name: "Srinagar",
  state: "Jammu and Kashmir",
  published: "2026-12-25",
  updated: "2026-12-25",
  seo: {
    title: "Srinagar Travel Guide: Dal Lake, Gardens, Best Time",
    description:
      "Srinagar travel guide: best time to visit, how many days, Dal Lake by shikara, houseboats, the Mughal gardens, Hazratbal, the old city, food and day trips.",
    keywords: ["Srinagar travel guide", "places to visit in Srinagar", "best time to visit Srinagar", "Dal Lake shikara ride", "Mughal gardens Srinagar"],
  },
  answer:
    "Srinagar, summer capital of Jammu and Kashmir, is a city of lakes, gardens and wooden mosques at about 1,585 metres. Spend three or four days: a shikara on Dal Lake, a houseboat night, the Mughal gardens, Hazratbal and the old city. April to October is the main season, and spring brings the tulips. It is about 250 km by road from Jammu, or three hours by train from Katra.",
  image: "/images/journal/srinagar-dal-lake-shikara.jpg",
  imageAlt: "A shikara with a canopy carrying passengers across Dal Lake in Srinagar, past carved wooden houseboats and bare winter trees, with snow-capped mountains under a clear blue sky behind",
  imagePosition: "50% 50%",
  glance: [
    { k: "State", v: "Jammu and Kashmir (summer capital)" },
    { k: "Altitude", v: "About 1,585 m" },
    { k: "Best time", v: "April to October; late March and April for the tulips" },
    { k: "Days needed", v: "Three to four, more with Gulmarg or Pahalgam" },
    { k: "Airport", v: "Srinagar (Sheikh ul-Alam), about 12 km from the city" },
    { k: "Railway", v: "Srinagar station; trains from Katra in about 3 hours" },
    { k: "From Jammu", v: "About 250 km by road, 7 to 9 hours" },
    { k: "UNESCO", v: "Creative City of Crafts and Folk Arts (2021); Mughal gardens on India's tentative list" },
  ],
  highlights: [
    "**A shikara on Dal Lake** at dawn, through the floating gardens",
    "**A night on a carved houseboat**, with kahwa on the deck",
    "**The terraces and fountains of Shalimar Bagh**, under the chinars",
    "**The white dome of Hazratbal** reflected in the lake",
    "**The forest of deodar pillars** in the Jamia Masjid",
    "**A wazwan feast**, course after course of slow-cooked lamb",
  ],
  topPlaces: [
    {
      name: "Dal Lake",
      kind: "Lake · shikara rides",
      line: "The heart of Srinagar: open water, lotus beds, floating vegetable gardens and lanes of houseboats, crossed by painted **shikaras** below the Zabarwan hills.",
      time: "Half a day on the water",
      tip: "Agree the fare before you board; rate cards are posted at the ghats",
      image: "/images/journal/srinagar-shikara-zabarwan.jpg",
      imageAlt: "A yellow shikara on Dal Lake with the Zabarwan hills behind",
    },
    {
      name: "Shalimar Bagh",
      kind: "Mughal garden",
      line: "The grandest of Srinagar's Mughal gardens, laid out by **Jahangir** around **1619**, with terraces, water channels, fountains and a black stone pavilion at the top.",
      time: "1 to 2 hours",
      image: "/images/journal/srinagar-shalimar-bagh-pavilion.jpg",
      imageAlt: "The dark stone pavilion of Shalimar Bagh among autumn chinar leaves",
    },
    {
      name: "Nishat Bagh",
      kind: "Mughal garden",
      line: "A garden of **twelve terraces** running down from the mountains to the lake, laid out in the 1630s by **Asaf Khan**, brother of the empress Nur Jahan.",
      time: "1 to 2 hours",
      tip: "Come in late afternoon for the light on the lake",
    },
    {
      name: "Chashme Shahi and Pari Mahal",
      kind: "Mughal garden · ruined palace",
      line: "A small garden built around a spring under **Shah Jahan**, and above it the terraced ruin of **Pari Mahal**, linked to his son **Dara Shikoh**, with the finest view over Dal Lake.",
      time: "1 to 2 hours",
    },
    {
      name: "Hazratbal Shrine",
      kind: "Shrine · mosque",
      line: "A white marble mosque with a dome on the northern shore of Dal Lake, holding a relic revered as a hair of the Prophet Muhammad.",
      time: "1 hour",
      tip: "Visit outside prayer times and dress modestly",
      image: "/images/journal/srinagar-hazratbal-dal-lake.jpg",
      imageAlt: "The white dome of Hazratbal across Dal Lake below misty hills",
    },
    {
      name: "Jamia Masjid",
      kind: "Mosque · old city",
      line: "The great mosque of Srinagar, founded by **Sultan Sikandar** around **1400** and rebuilt after fires, its cloisters held up by hundreds of tall deodar pillars around a garden courtyard.",
      time: "1 hour",
      image: "/images/journal/srinagar-jamia-masjid-night.jpg",
      imageAlt: "An aerial view of the Jamia Masjid in Srinagar lit up at night",
    },
    {
      name: "Old city and Khanqah-e-Moula",
      kind: "Old town · shrine",
      line: "Wooden houses, bridges and bazaars along the **Jhelum**, and the shrine of **Shah Hamadan**, a 14th-century Sufi saint, its walls carved and painted with papier-mâché.",
      time: "Half a day",
    },
    {
      name: "Shankaracharya Temple",
      kind: "Hilltop temple · viewpoint",
      line: "An ancient Shiva temple on a hill above the city, reached by a road and then a long flight of steps, with views over the lake and the city.",
      time: "2 hours",
      tip: "Phones and cameras usually have to be left before the final climb",
    },
    {
      name: "Indira Gandhi Memorial Tulip Garden",
      kind: "Seasonal garden",
      line: "Asia's largest tulip garden, about **30 hectares** on the slopes above the lake, open for a few weeks each spring; in 2026 it opened on **16 March**.",
      time: "1 to 2 hours",
      tip: "Only open in spring; go early on a weekday",
    },
    {
      name: "Gulmarg",
      kind: "Day trip · meadows and snow",
      line: "A high meadow about **50 km** west of the city, with a **gondola** cable car to the slopes of Mount Apharwat and skiing in winter.",
      time: "A full day",
    },
  ],
  questions: [
    {
      q: "What is the best time to visit Srinagar?",
      a: "April to October is the main season. Late March and April bring the tulips and blossom, summer is mild while the plains bake, and autumn turns the chinar trees red and gold. Winter is cold, with snow in most years and the hardest cold from late December to late January.",
    },
    {
      q: "How many days do you need in Srinagar?",
      a: "Three days cover the city: a day on Dal Lake, a day for the Mughal gardens and Hazratbal, and a day for the old city. Add a day each for Gulmarg, Pahalgam or Sonamarg, which are usually visited as day trips or with an overnight stay.",
    },
    {
      q: "How do you reach Srinagar?",
      a: "Srinagar's airport, about 12 km from the city, has direct flights from Delhi, Mumbai and other cities. By rail, Vande Bharat trains have run from Katra to Srinagar since June 2025 in about three hours, crossing the Chenab Bridge; check current schedules. By road, Srinagar is about 250 km from Jammu, a drive of seven to nine hours.",
    },
    {
      q: "What are the top places to visit in Srinagar?",
      a: "**Dal Lake**, **Shalimar Bagh**, **Nishat Bagh**, **Chashme Shahi and Pari Mahal**, **Hazratbal Shrine**, the **Jamia Masjid**, the **old city and Khanqah-e-Moula**, the **Shankaracharya Temple**, the **Tulip Garden** in spring, and a day trip to **Gulmarg**.",
    },
    {
      q: "How much does a shikara ride cost on Dal Lake?",
      a: "The tourism department sets rates for shikaras and posts them at the ghats along the Boulevard; recent reports put them at around ₹700 to ₹800 an hour per boat, not per person, with a daily rate for longer trips. Rates change, so check the board at the ghat and agree the price and route before you set off.",
    },
    {
      q: "Is it worth staying on a houseboat?",
      a: "Yes, for at least a night. The best houseboats are carved cedar, with panelled rooms, verandas and a shikara to bring you to shore. Standards vary widely, so book a registered houseboat with recent reviews, and confirm what is included before you pay.",
    },
    {
      q: "Do the Mughal gardens charge entry?",
      a: "Yes, a small fee, higher for foreign visitors. The gardens usually open from morning to early evening, with shorter hours in winter. Fees and times change, so check at the gate.",
    },
    {
      q: "What food should you try in Srinagar?",
      a: "**Wazwan**, the Kashmiri feast of many courses, with **rista**, **rogan josh** and **gushtaba**; **kahwa**, green tea with saffron, cardamom and almonds; **noon chai**, the pink salted tea, with bread from a local bakery in the morning; and lotus stem, **nadru**, from the lake.",
    },
    {
      q: "Is Srinagar safe to visit?",
      a: "Large numbers of tourists visit every year, and the main sights are busy and well guarded. The security situation in Kashmir can change, so check current government travel advisories before you go and follow local advice. Dress modestly, especially at shrines and in the old city.",
    },
  ],
  body: [
    {
      t: "p",
      text: "Before sunrise on Dal Lake, the only sound is the dip of a heart-shaped paddle. Shikaras slip out from the lanes of houseboats, some carrying visitors wrapped in shawls, others piled with turnips, lotus stems and greens for the floating vegetable market, where the gardeners of the lake trade from boat to boat. As the light comes up, the mist lifts off the water, the Zabarwan hills turn from grey to green, and far away the snows of the Pir Panjal catch the sun.",
    },
    {
      t: "p",
      text: "**Srinagar**, the summer capital of Jammu and Kashmir, spreads around the **Dal** and **Nigeen** lakes and along the **Jhelum** river in the middle of the Kashmir Valley. It is a city of water and wood: houseboats and shikaras, wooden mosques and old bridges, and the terraced gardens that the Mughal emperors loved. This guide covers its history, how to see it well, a three-day plan, tickets, food and crafts, and when to go.",
    },
    { t: "h", text: "A city of kings, saints and emperors" },
    {
      t: "p",
      text: "There has been a city here for well over a thousand years, and tradition credits its founding near the present site to the king **Pravarasena II**, around the 6th century. From the 14th century, Kashmir's sultans built in brick and timber, and Sufi saints such as **Mir Sayyid Ali Hamadani**, remembered as Shah Hamadan, shaped its faith and crafts; the **Jamia Masjid** was founded by **Sultan Sikandar** around 1400. The **Mughals** took Kashmir in **1586** and made it their summer retreat, laying out gardens such as **Shalimar** and **Nishat** along the lake. Afghan, Sikh and Dogra rule followed, and in the 19th century the **houseboats** appeared, so the story goes, because outsiders were not permitted to own land.",
    },
    {
      t: "quote",
      text: "In Srinagar the lake is not a view but a neighbourhood, with its own lanes, gardens, markets and morning traffic.",
    },
    { t: "h", text: "Seeing Srinagar well" },
    {
      t: "p",
      text: "Divide your time between the water, the gardens and the old city. Take your first shikara ride early in the morning, when the lake is still and the market is on, and a second at sunset. Visit the Mughal gardens on the eastern shore in a single loop by road, starting with Shalimar and ending at Pari Mahal for the evening view. Give the old city a morning of its own, on foot, from the Jamia Masjid down through the lanes to the Jhelum and the shrine of Shah Hamadan.",
    },
    {
      t: "img",
      src: "/images/journal/srinagar-houseboat.jpg",
      alt: "A long cedar houseboat with a carved wooden veranda moored on Dal Lake in Srinagar, its reflection rippling in the water, with snow on the mountains behind under a cloudy evening sky",
      caption: "A carved cedar houseboat moored on Dal Lake.",
      credit: "Pexels",
    },
    { t: "h3", text: "Houseboats and the quieter lakes" },
    {
      t: "p",
      text: "Most houseboats lie along the edges of **Dal Lake**, facing the Boulevard road, and on the quieter **Nigeen Lake** to the north-west, which many travellers prefer for its calm. The best are panelled in carved cedar, with chandeliers, carpets and a veranda over the water. Your hosts will bring you to shore by shikara at any hour, and in the evening the traders paddle up selling flowers, saffron, jewellery and papier-mâché.",
    },
    {
      t: "tip",
      kind: "local",
      title: "Go to the floating market at dawn",
      text: "The vegetable market on the lake is held by the boatmen around first light and is over soon after. Ask your houseboat or shikara man the night before, set out in the dark, and bring a warm layer, as the water is cold at that hour even in summer.",
    },
    { t: "h3", text: "Visiting the shrines" },
    {
      t: "p",
      text: "**Hazratbal**, the Jamia Masjid and the Khanqah-e-Moula are places of worship first. Dress modestly, cover your head where asked, take off your shoes, and avoid the Friday midday prayers. In some shrines women are asked to stay in a separate part of the hall, and in others the interior may be closed to visitors, so you may only look in from the doorway. Always ask before you photograph people.",
    },
    { t: "h3", text: "Day trips into the valley" },
    {
      t: "p",
      text: "Srinagar is the base for the valley's great meadows. **Gulmarg**, about 50 km west, has its gondola and, in winter, India's best-known ski slopes. **Pahalgam**, about 90 km east, sits where the Lidder river runs through pine forest, and **Sonamarg**, about 80 km north-east on the road to Ladakh, opens onto glaciers and high pastures. Each makes a long day out, and each is better with a night's stay. Roads can close after heavy snow, so check before you set off in winter.",
    },
    { t: "h", text: "Srinagar in three days" },
    {
      t: "table",
      caption: "A plan for Srinagar",
      head: ["Day", "Morning", "Afternoon", "Evening"],
      rows: [
        ["1", "Shikara to the floating market", "Houseboat lunch; Nigeen Lake", "Sunset shikara on Dal Lake"],
        ["2", "Shalimar Bagh and Nishat Bagh", "Hazratbal; Chashme Shahi", "Pari Mahal for the view"],
        ["3", "Jamia Masjid and the old city on foot", "Khanqah-e-Moula; crafts shopping", "Wazwan dinner"],
      ],
    },
    { t: "h", text: "Tickets and timings" },
    {
      t: "table",
      caption: "Srinagar's main sights (fees and hours change; check locally)",
      head: ["Sight", "Entry", "Notes"],
      rows: [
        ["Mughal gardens", "Small fee; higher for foreign visitors", "Usually morning to early evening; shorter in winter"],
        ["Shikara ride", "Per boat, by the hour, from the rate card", "Agree the price and route first"],
        ["Tulip Garden", "Ticket", "Open for a few weeks in spring only"],
        ["Hazratbal and Jamia Masjid", "Free", "Closed to visitors at prayer times"],
        ["Shankaracharya Temple", "Free", "Phones and cameras usually deposited"],
        ["Gulmarg gondola", "Ticket by phase", "Book online ahead in peak seasons"],
      ],
    },
    {
      t: "tip",
      kind: "know",
      title: "Prepaid mobile connections",
      text: "Prepaid mobile connections from other states generally do not work in Jammu and Kashmir, though postpaid connections do. If you rely on your phone for maps and payments, check with your network before you travel, and carry some cash.",
    },
    { t: "h", text: "Food, shopping and crafts" },
    {
      t: "p",
      text: "The great meal of Kashmir is the **wazwan**, cooked by specialist chefs called **wazas** and served in many courses, among them **rista**, meatballs in a red gravy, **rogan josh**, and **gushtaba**, soft meatballs in yoghurt, which traditionally comes last. Drink **kahwa**, green tea with saffron, cardamom and almonds, and try **noon chai**, the pink salted tea, with breads from the city's bakeries. In 2021, UNESCO named Srinagar a **Creative City of Crafts and Folk Arts**. Look for **pashmina** and **kani** shawls, **sozni** embroidery, **papier-mâché**, walnut wood carving and hand-knotted carpets, and buy from registered shops or the government emporium.",
    },
    {
      t: "img",
      src: "/images/journal/srinagar-hazratbal-dal-lake.jpg",
      alt: "The white marble dome and minaret of Hazratbal shrine seen across the still water of Dal Lake in Srinagar, below a dark forested hill and misty mountains in the early morning",
      caption: "Hazratbal across Dal Lake on a misty morning.",
      credit: "Pexels",
    },
    {
      t: "tip",
      kind: "avoid",
      title: "Avoid the hard sell",
      text: "Touts at the ghats and on the houseboats will press you to buy carpets, shawls and saffron, and to book trips. Take your time, never pay for a houseboat or tour in advance to someone you met on the street, and ask for a certificate when buying genuine pashmina.",
    },
    { t: "h", text: "When to go" },
    {
      t: "table",
      caption: "Srinagar through the year",
      head: ["Months", "Weather", "What's on"],
      rows: [
        ["March to April", "Cool and fresh; blossom", "The Tulip Garden; almond and fruit blossom"],
        ["May to August", "Mild and sunny; busiest", "Houseboats and gardens at their liveliest"],
        ["September to November", "Crisp, clear days", "Chinar trees turn red and gold; saffron harvest"],
        ["December to February", "Cold; snow in most years", "Chillai Kalan, the hardest cold, from late December; skiing at Gulmarg"],
      ],
    },
    { t: "h", text: "Srinagar with WanderMate" },
    {
      t: "p",
      text: "We plan private journeys across India on request, and Srinagar pairs well with Ladakh, which it is linked to by road over the Zoji La in summer; [tell us what you have in mind](/plan). Read our [Leh Ladakh travel guide](/travel-guides/leh-ladakh) for the high desert beyond the passes, our [Amritsar travel guide](/travel-guides/amritsar) for the Golden Temple, and our [Manali travel guide](/travel-guides/manali) for another way into the Himalaya.",
    },
  ],
  faqs: [
    { q: "What is Srinagar famous for?", a: "Dal Lake and its houseboats and shikaras, the Mughal gardens, its shrines and wooden mosques, Kashmiri crafts such as pashmina and papier-mâché, and the wazwan feast." },
    { q: "How far is Gulmarg from Srinagar?", a: "About 50 km, around one and a half to two hours by road. Pahalgam is about 90 km and Sonamarg about 80 km." },
    { q: "When does the Tulip Garden in Srinagar open?", a: "For a few weeks each spring, usually from late March into April, depending on the bloom. In 2026 it opened on 16 March." },
  ],
  sources: [
    { name: "Incredible India: Nishat Bagh", url: "https://incredibleindia.gov.in/en/jammu-and-kashmir/srinagar/nishat-bagh" },
    { name: "Incredible India: Pari Mahal", url: "https://incredibleindia.gov.in/en/jammu-and-kashmir/srinagar/pari-mahal" },
    { name: "UNESCO Tentative List: Mughal Gardens in Kashmir", url: "https://whc.unesco.org/en/tentativelists/5580/" },
    { name: "PIB: Udhampur–Srinagar–Baramulla Rail Link and Chenab Bridge", url: "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/jun/doc202564562401.pdf" },
    { name: "JKTDC: Gulmarg", url: "https://www.jktdc.co.in/Gulmarg.aspx" },
  ],
};

export default guide;
