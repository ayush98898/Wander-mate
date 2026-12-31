import type { TravelGuide } from "@/lib/travel-guides";

const guide: TravelGuide = {
  slug: "jodhpur",
  name: "Jodhpur",
  altNames: ["The Blue City", "Sun City"],
  state: "Rajasthan",
  published: "2026-12-23",
  updated: "2026-12-23",
  seo: {
    title: "Jodhpur Travel Guide: Mehrangarh, Blue City, Best Time",
    description:
      "Jodhpur travel guide: best time to visit, how many days, Mehrangarh Fort tickets, Brahmpuri's blue lanes, Jaswant Thada, Umaid Bhawan, food and festivals.",
    keywords: ["Jodhpur travel guide", "places to visit in Jodhpur", "Mehrangarh Fort tickets", "best time to visit Jodhpur", "Jodhpur blue city"],
  },
  answer:
    "Jodhpur, the Blue City of Rajasthan, grew below Mehrangarh, the great fort founded by Rao Jodha in 1459 on a rock above the Thar desert. Spend two or three days: Mehrangarh and its museum, the blue lanes of Brahmpuri, Jaswant Thada, Umaid Bhawan and the clock-tower bazaar. October to March is best. It is about 335 km from Jaipur.",
  image: "/images/journal/jodhpur-blue-city-aerial.jpg",
  imageAlt: "Looking down over the old city of Jodhpur, a dense patchwork of flat-roofed houses painted in shades of blue and sand, with a few green trees between them and the rooftops stretching away into the haze",
  imagePosition: "50% 50%",
  glance: [
    { k: "State", v: "Rajasthan" },
    { k: "Best time", v: "October to March" },
    { k: "Days needed", v: "Two to three" },
    { k: "Airport", v: "Jodhpur Airport, about 5 km from the old city" },
    { k: "Railway", v: "Jodhpur Junction, in the city" },
    { k: "From Jaipur", v: "About 335 km, 5 to 6 hours by road" },
    { k: "Founded", v: "1459, by Rao Jodha" },
  ],
  highlights: [
    "**Mehrangarh at opening time**, before the heat and the crowds",
    "**The blue lanes of Brahmpuri**, climbing towards the fort walls",
    "**Jaswant Thada's white marble** glowing in the late afternoon",
    "**Sunset over the old city** from a rooftop below the fort",
    "**A mirchi vada and a makhaniya lassi** near the clock tower",
    "**The walking trails of Rao Jodha park**, under the ramparts",
  ],
  topPlaces: [
    {
      name: "Mehrangarh Fort",
      kind: "Hilltop fort · museum",
      line: "Founded by **Rao Jodha** in **1459**, rising about 120 metres above the city, with palaces of carved sandstone, period rooms such as the **Phool Mahal** and **Sheesh Mahal**, and galleries of howdahs, palanquins, arms and paintings.",
      time: "Half a day",
      tip: "Audio guide included for foreign visitors",
    },
    {
      name: "The blue city and Brahmpuri",
      kind: "Old city · walk",
      line: "The lanes below the fort, especially around **Brahmpuri** and Navchokiya, where many houses are washed in blue; why is still debated, with explanations from caste custom to cooling and keeping off insects.",
      time: "2 hours",
      tip: "Go early morning or late afternoon",
    },
    {
      name: "Jaswant Thada",
      kind: "Royal cenotaph",
      line: "A white marble memorial built in **1899** by Maharaja **Sardar Singh** for his father, **Jaswant Singh II**, on a ridge near the fort, with thin marble panels that glow in the sun and a small lake below.",
      time: "1 hour",
      image: "/images/journal/jodhpur-jaswant-thada.jpg",
      imageAlt: "The white marble cenotaphs of Jaswant Thada among lawns and trees",
    },
    {
      name: "Umaid Bhawan Palace",
      kind: "Palace · museum",
      line: "A vast Art Deco palace of sandstone on Chittar hill, begun in **1929** and finished in the 1940s, built partly to give work in a time of famine; today part royal residence, part hotel and part museum.",
      time: "1.5 hours",
      tip: "Only the museum wing is open to non-residents",
      image: "/images/journal/jodhpur-umaid-bhawan.jpg",
      imageAlt: "The domed sandstone facade of Umaid Bhawan Palace in Jodhpur",
    },
    {
      name: "Clock Tower and Sardar Market",
      kind: "Bazaar · landmark",
      line: "The **Ghanta Ghar** stands in the middle of the city's busiest market, built under Maharaja Sardar Singh, with stalls of spices, textiles, bangles and street food all around.",
      time: "1 to 2 hours",
      tip: "Come in the evening, when it is lit",
      image: "/images/journal/jodhpur-clock-tower.jpg",
      imageAlt: "Jodhpur's clock tower at sunset above the crowded market square",
    },
    {
      name: "Toorji ka Jhalra",
      kind: "Stepwell",
      line: "A deep stepwell of carved red sandstone, built in the **1740s** by a queen of Maharaja **Abhay Singh**, now the centrepiece of a restored square with cafés and shops.",
      time: "45 minutes",
    },
    {
      name: "Rao Jodha Desert Rock Park",
      kind: "Nature park · trails",
      line: "About **70 hectares** of rocky land below Mehrangarh, restored with native desert plants since **2006**, with walking trails among the volcanic rock and views of the ramparts.",
      time: "1.5 hours",
      tip: "Walk in the early morning",
    },
    {
      name: "Mandore",
      kind: "Old capital · gardens",
      line: "The former capital of Marwar, a few kilometres north of the city, with gardens and the tall red sandstone cenotaphs of earlier Rathore rulers.",
      time: "1.5 hours",
    },
    {
      name: "Osian",
      kind: "Temple town · desert",
      line: "An old trading town about **65 km** north, with Hindu and Jain temples of around the **8th to 12th centuries** and sand dunes nearby.",
      time: "Half a day",
    },
    {
      name: "Bishnoi villages",
      kind: "Villages · crafts",
      line: "Villages south of the city of the **Bishnoi**, a community known for protecting trees and wildlife, where blackbuck graze near the fields and families weave durries and shape pottery.",
      time: "Half a day",
      tip: "Go with a guide who works with the families",
    },
  ],
  questions: [
    {
      q: "What is the best time to visit Jodhpur?",
      a: "October to March is best, with warm days and cool nights; December and January nights can be chilly. April to June is very hot, often over 40°C. October brings the Rajasthan International Folk Festival and the Marwar Festival, both at Sharad Purnima.",
    },
    {
      q: "How many days do you need in Jodhpur?",
      a: "Two to three days. Spend one on Mehrangarh, Jaswant Thada and Rao Jodha park, one on the blue city, the stepwell, the clock tower bazaar and Umaid Bhawan, and a third on Mandore and Osian or the Bishnoi villages.",
    },
    {
      q: "How do you reach Jodhpur?",
      a: "Jodhpur Airport, about 5 km from the old city, has flights from Delhi, Mumbai and other cities. Jodhpur Junction has overnight trains from Delhi and connections to Jaipur, Udaipur and Jaisalmer. By road, Jaipur is about 335 km and Udaipur about 250 km.",
    },
    {
      q: "What are the top places to visit in Jodhpur?",
      a: "**Mehrangarh Fort**, **the blue city and Brahmpuri**, **Jaswant Thada**, **Umaid Bhawan Palace**, the **Clock Tower and Sardar Market**, **Toorji ka Jhalra**, **Rao Jodha Desert Rock Park**, **Mandore**, **Osian**, and the **Bishnoi villages**.",
    },
    {
      q: "How much is the Mehrangarh Fort ticket?",
      a: "Recent sources give about ₹100 for Indian adults and ₹600 for foreign visitors, with the audio guide included for foreign visitors and charged extra for Indian visitors. Tickets are sold at the Jai Pol counter and online. Entry is free on 12 May, Jodhpur's foundation day. Check mehrangarh.org for current fees.",
    },
    {
      q: "Why is Jodhpur called the Blue City?",
      a: "Many houses in the old city, especially in Brahmpuri below the fort, are washed in blue. No one explanation is settled: it is said to have begun as a mark of Brahmin households, and blue wash is also said to keep houses cooler and deter insects. Today families of many communities paint their homes blue.",
    },
    {
      q: "Where should you stay in Jodhpur?",
      a: "In a haveli guesthouse in the old city below the fort, for rooftop views and walking access; in a heritage hotel such as a converted palace or haveli; or in the newer parts of the city for larger hotels. The lanes are narrow, so arrange a pick-up for luggage.",
    },
    {
      q: "What food should you try in Jodhpur?",
      a: "**Mirchi vada**, a large chilli stuffed with spiced potato and fried in batter; **pyaaz kachori**; **mawa kachori**, a sweet pastry; and **makhaniya lassi**, thick and creamy with saffron. For a full meal, try a Rajasthani thali with dal baati churma, gatte ki sabzi and ker sangri.",
    },
    {
      q: "Is Jodhpur safe for visitors?",
      a: "Yes. As in any busy old city, watch for traffic in the lanes, agree auto-rickshaw fares before you set off, and be wary of touts offering shops or guides near the clock tower. Dress modestly in the old city and at temples.",
    },
  ],
  body: [
    {
      t: "p",
      text: "From the ramparts of **Mehrangarh**, the old city of Jodhpur spreads out below like a sea of blue cubes, its flat roofs crowded together almost to the horizon. Kites and pigeons wheel over the walls, the sound of a wedding band drifts up from somewhere in the lanes, and far beyond the last houses the land fades into the pale scrub of the **Thar** desert. The fort itself, built straight up from a sheer rock, seems to grow out of the hill rather than sit on it.",
    },
    {
      t: "p",
      text: "**Jodhpur** is the second city of Rajasthan and the old capital of **Marwar**, the kingdom of the **Rathore** Rajputs. It is a working city, busy and loud, but its old quarter below the fort, its palaces and its bazaars keep much of the character that made it one of the great cities of the desert. This guide covers its history, how to see it well, a two- or three-day plan, tickets, food and crafts, and when to go.",
    },
    { t: "h", text: "A Rathore capital on the edge of the desert" },
    {
      t: "p",
      text: "The Rathores ruled Marwar first from **Mandore**. In **1459**, **Rao Jodha** moved his capital to a high rocky ridge a few miles south, which offered far better defence, and founded the fort of Mehrangarh and the city named after him. Much of the fort that stands today was built in the following centuries, as successive rulers added palaces, gates and courtyards. Jodhpur grew rich on the trade routes that crossed the Thar, carrying opium, copper, silk and spices. In the 20th century, Maharaja **Umaid Singh** built the immense **Umaid Bhawan Palace**, begun in **1929**, partly as famine relief for his people. After Indian independence Marwar joined the new state of Rajasthan, and the fort passed into the care of a trust that runs it as a museum.",
    },
    {
      t: "quote",
      text: "Mehrangarh does not so much stand above Jodhpur as keep watch over it, as it has for more than five hundred years.",
    },
    { t: "h", text: "Seeing Jodhpur well" },
    {
      t: "p",
      text: "Begin at Mehrangarh at opening time, when the light on the sandstone is soft and the galleries are quiet, and take the audio guide, which is widely praised. Walk down to **Jaswant Thada** and the trails of the **Rao Jodha park** before the midday heat. In the afternoon, lose yourself in the blue lanes below the fort: start at the fort's foot and wind downhill towards the **clock tower**, through **Brahmpuri** and **Navchokiya**, past small temples, wells and doorways. End the day on a rooftop for sunset, as the fort turns gold and then is lit against the dark.",
    },
    { t: "h3", text: "Inside Mehrangarh" },
    {
      t: "p",
      text: "The approach climbs through a series of gates, among them **Jai Pol** and **Loha Pol**, where the handprints of royal widows are carved by the gateway. Inside, the palaces are built of red sandstone carved as finely as wood, with screened balconies and courtyards. The museum's period rooms include the **Phool Mahal**, a hall of gilt and painted ceilings, and the **Sheesh Mahal**, set with mirror work; the galleries hold royal howdahs and palanquins, arms, textiles and paintings of the Marwar school. On the ramparts, old cannon still point out over the city.",
    },
    {
      t: "tip",
      kind: "local",
      title: "Walk down from the fort",
      text: "Instead of taking an auto-rickshaw back from Mehrangarh, follow the footpath down from the fort towards Navchokiya and the old city. It is a short walk downhill, and brings you straight into the blue lanes.",
    },
    { t: "h3", text: "The blue lanes" },
    {
      t: "p",
      text: "The blue city is not a single street but a web of lanes on the slopes below the fort, too narrow for cars and often too steep for bicycles. Houses are washed in every shade from pale sky to deep indigo, with carved doorways, small shrines set into the walls, and stone benches where neighbours sit in the evening. Walk slowly, look up at the balconies and rooftops, and expect to get lost; the fort above is your compass. Remember that these are homes: ask before photographing people or stepping into a courtyard, keep your voice down in the early morning, and do not climb onto roofs without being invited. A local guide can take you to the old wells and temples you would never find alone.",
    },
    { t: "h", text: "Jodhpur in two or three days" },
    {
      t: "table",
      caption: "A plan for Jodhpur",
      head: ["Day", "Morning", "Afternoon", "Evening"],
      rows: [
        ["1", "Mehrangarh at opening, with the audio guide", "Jaswant Thada and Rao Jodha park", "Sunset from a rooftop in the old city"],
        ["2", "The blue lanes of Brahmpuri", "Toorji ka Jhalra and Umaid Bhawan museum", "Clock tower bazaar and street food"],
        ["3", "Mandore gardens", "Osian, or a Bishnoi village", "Dinner in a haveli"],
      ],
    },
    { t: "h", text: "Tickets and timings" },
    {
      t: "table",
      caption: "Jodhpur's main sights (fees and hours change; check before you go)",
      head: ["Sight", "Entry", "Notes"],
      rows: [
        ["Mehrangarh Fort", "About ₹100 Indians, ₹600 foreign visitors", "About 9 AM to 5 PM; audio guide included for foreign visitors; free on 12 May"],
        ["Jaswant Thada", "Small fee", "Daytime"],
        ["Umaid Bhawan museum", "Ticket", "Museum wing only; the rest is a hotel and residence"],
        ["Rao Jodha Desert Rock Park", "Small fee", "Best early morning"],
        ["Toorji ka Jhalra", "Free", "Open square"],
        ["Mandore gardens", "Free or small fee", "Daytime"],
      ],
    },
    {
      t: "tip",
      kind: "avoid",
      title: "Beware of the shop commission",
      text: "Drivers and touts around the clock tower may steer you to particular shops for spices, textiles or antiques, where they earn a commission. Shop where you choose, compare prices, and never let anyone hurry you into buying.",
    },
    { t: "h", text: "Food, markets and crafts" },
    {
      t: "p",
      text: "Jodhpur's street food is famous. Try a **mirchi vada**, a large green chilli stuffed with spiced potato and fried in batter, and a **pyaaz kachori**, followed by a sweet **mawa kachori** and a glass of **makhaniya lassi**, thick and creamy with saffron. For a full meal, order a Rajasthani thali with **dal baati churma**, **gatte ki sabzi** and **ker sangri**, a dish of desert beans and berries. In the bazaars round the clock tower, look for **bandhej** tie-dyed textiles, embroidered leather **mojari** shoes, spices, silver and bangles.",
    },
    {
      t: "img",
      src: "/images/journal/jodhpur-clock-tower.jpg",
      alt: "Jodhpur's tall sandstone clock tower glowing at sunset above the market square, with auto-rickshaws, motorbikes and people crowding the street below and trees and low buildings around it",
      caption: "The clock tower at sunset, above the crowded market square of Sardar Market.",
      credit: "Pexels",
    },
    {
      t: "tip",
      kind: "know",
      title: "Mind the midday heat",
      text: "Even in winter, the midday sun is strong in the desert, and from April to June temperatures pass 40°C. Visit the fort and walk the lanes in the morning and late afternoon, carry water, and rest in the middle of the day.",
    },
    { t: "h", text: "When to go" },
    {
      t: "table",
      caption: "Jodhpur through the year",
      head: ["Months", "Weather", "What's on"],
      rows: [
        ["October", "Warm days, cooling nights", "Rajasthan International Folk Festival at Mehrangarh and the Marwar Festival at Sharad Purnima (2026: RIFF 22 to 26 October, Marwar 24 to 25 October)"],
        ["November to February", "Pleasant days, cold nights", "Peak season; Diwali in October or November"],
        ["March", "Warming up", "Holi, celebrated across the city"],
        ["April to June", "Very hot", "Few visitors; 12 May, Jodhpur's foundation day"],
        ["July to September", "Monsoon, humid", "Teej and the greening of the desert"],
      ],
    },
    { t: "h", text: "Jodhpur with WanderMate" },
    {
      t: "p",
      text: "Our [Rajputana](/destinations/rajputana) journeys include **Jodhpur Unfiltered**, three nights with the blue city, its stepwells and the fort, and **Rajputana in Private**, which links Udaipur, Jodhpur and Jaipur with a private historian. Like all our journeys outside Varanasi, they are planned privately on request; [tell us what you have in mind](/plan). Read our [Jaipur](/travel-guides/jaipur) and [Udaipur](/travel-guides/udaipur) travel guides for the rest of the route, and our guide to [the Pushkar camel fair](/journal/pushkar-fair-2026-guide).",
    },
  ],
  faqs: [
    { q: "Who founded Jodhpur?", a: "Rao Jodha, the Rathore ruler of Marwar, founded the city and the fort of Mehrangarh in 1459, moving his capital from Mandore." },
    { q: "Is Umaid Bhawan Palace open to visitors?", a: "Partly. The palace is a royal residence and a hotel, but a museum wing is open to visitors with a ticket." },
    { q: "When is the Rajasthan International Folk Festival?", a: "It is held each October at Mehrangarh around Sharad Purnima. In 2026 it ran from 22 to 26 October; check the festival's own site for future dates." },
  ],
  sources: [
    { name: "Mehrangarh: Museum Trail", url: "https://www.mehrangarh.org/explore/museum-trails/" },
    { name: "Incredible India: Mehrangarh Fort", url: "https://www.incredibleindia.gov.in/en/rajasthan/jodhpur/mehrangarh-fort" },
    { name: "Incredible India: Marwar Festival 2026", url: "https://www.incredibleindia.gov.in/en/festivals-and-events/rajasthan/marwar-festival-2026" },
    { name: "Incredible India: Rajasthan International Folk Festival", url: "https://www.incredibleindia.gov.in/en/festivals-and-events/rajasthan-international-folk-festival" },
    { name: "Atlas Obscura: The Blue City of Jodhpur", url: "https://www.atlasobscura.com/places/the-blue-city-of-jodhpur" },
  ],
  destination: "rajputana",
  tours: ["jodhpur-unfiltered", "rajputana-in-private"],
  journal: ["pushkar-fair-2026-guide", "amber-fort-jaipur-guide"],
};

export default guide;
