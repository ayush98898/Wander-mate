import type { TravelGuide } from "@/lib/travel-guides";

const guide: TravelGuide = {
  slug: "mysore",
  name: "Mysuru",
  altNames: ["Mysore"],
  state: "Karnataka",
  published: "2026-12-25",
  updated: "2026-12-25",
  seo: {
    title: "Mysuru Travel Guide: Palace, Dasara, Chamundi, Days",
    description:
      "Mysuru (Mysore) travel guide: best time to visit, how many days, Mysore Palace and its Sunday lights, Dasara, Chamundi Hill, Srirangapatna, food and silk.",
    keywords: ["Mysuru travel guide", "places to visit in Mysuru", "Mysore Palace timings", "Mysuru Dasara", "best time to visit Mysore"],
  },
  answer:
    "Mysuru (Mysore), the old royal capital of the Wadiyar kings in southern Karnataka, is about 145 km south-west of Bengaluru. Spend two or three days: Mysore Palace, lit by nearly 100,000 bulbs on Sunday evenings, Chamundi Hill, Srirangapatna and the Hoysala temple at Somanathapura. October to March is the best time, and Dasara in October is the city's great festival.",
  image: "/images/journal/mysore-palace-gardens.jpg",
  imageAlt: "The cream and pink facade of Mysore Palace with its red domes and tall central tower, seen across a lawn with flower beds, palms and a lamp post in the foreground",
  imagePosition: "50% 45%",
  glance: [
    { k: "State", v: "Karnataka" },
    { k: "Best time", v: "October to March; Dasara in late September or October" },
    { k: "Days needed", v: "Two to three" },
    { k: "Airport", v: "Mysuru, about 10 km, few flights; Bengaluru, about 170 to 180 km" },
    { k: "Railway", v: "Mysuru Junction; trains from Bengaluru in about 2 to 3 hours" },
    { k: "From Bengaluru", v: "About 145 km by road, 2.5 to 3.5 hours" },
    { k: "UNESCO nearby", v: "Keshava temple, Somanathapura (Hoysala ensembles, 2023)" },
  ],
  highlights: [
    "**Mysore Palace lit up** on a Sunday evening",
    "**The thousand steps of Chamundi Hill** and the great stone Nandi",
    "**Dasara's elephant procession**, the Jamboo Savari",
    "**Tipu Sultan's painted summer palace** at Srirangapatna",
    "**The carved star-shaped temple** at Somanathapura",
    "**Jasmine and incense** in the lanes of Devaraja Market",
  ],
  topPlaces: [
    {
      name: "Mysore Palace (Amba Vilas)",
      kind: "Royal palace",
      line: "The seat of the Wadiyar kings, rebuilt between **1897** and **1912** to designs by **Henry Irwin** after the old wooden palace burned, with a gilded Durbar Hall, stained glass and painted ceilings.",
      time: "2 to 3 hours",
      tip: "Shoes are removed and photography inside is restricted",
      image: "/images/journal/mysore-palace-evening-light.jpg",
      imageAlt: "Mysore Palace and its red domes in warm evening light under a blue sky",
    },
    {
      name: "The palace illuminations",
      kind: "Evening spectacle",
      line: "On Sundays, public holidays and through Dasara, the palace is outlined in nearly **100,000** bulbs for about an hour from **7 PM**.",
      time: "1 hour",
      tip: "Arrive by 6:45 PM for a place on the lawns",
      image: "/images/journal/mysore-palace-gate-illuminated.jpg",
      imageAlt: "An ornate palace gateway outlined in lights at night, with the illuminated Mysore Palace beyond",
    },
    {
      name: "Chamundi Hill",
      kind: "Hilltop temple · viewpoint",
      line: "The temple of **Chamundeshwari**, the family goddess of the Wadiyars, on a hill about **13 km** from the city, reached by road or by around **1,000 steps** past a great monolithic **Nandi** carved in the 17th century.",
      time: "Half a day",
      tip: "Climb early and take a cab down",
    },
    {
      name: "Srirangapatna",
      kind: "Island fortress town",
      line: "Tipu Sultan's capital on an island in the Kaveri, about **15 km** away, with the **Ranganathaswamy** temple, the painted **Daria Daulat Bagh** summer palace and the **Gumbaz**, Tipu's mausoleum.",
      time: "Half a day",
    },
    {
      name: "Keshava Temple, Somanathapura",
      kind: "Hoysala temple · UNESCO",
      line: "A star-shaped temple of the mid-13th century, about **35 to 40 km** east, its walls covered in carved friezes; part of UNESCO's **Sacred Ensembles of the Hoysalas** since **2023**.",
      time: "Half a day with the drive",
    },
    {
      name: "St Philomena's Cathedral",
      kind: "Neo-Gothic cathedral",
      line: "A towering neo-Gothic church begun in the **1930s**, with twin spires modelled on Cologne Cathedral and a crypt beneath the altar.",
      time: "45 minutes",
      image: "/images/journal/mysore-st-philomenas.jpg",
      imageAlt: "The grey stone spire of St Philomena's Cathedral, Mysuru, against a blue sky",
    },
    {
      name: "Devaraja Market",
      kind: "Market",
      line: "The old covered market of the city, piled with jasmine and marigolds, bananas, betel leaves, spices, incense and the coloured powders used for worship.",
      time: "1 hour",
      tip: "Go in the morning, when the flower sellers are busiest",
    },
    {
      name: "Jaganmohan Palace and Art Gallery",
      kind: "Palace · art gallery",
      line: "A royal palace of **1861** that houses a collection of paintings including works by **Raja Ravi Varma**, with musical instruments and royal curiosities.",
      time: "1 to 2 hours",
      tip: "Check it is open; it has been closed for renovation in the past",
    },
    {
      name: "Brindavan Gardens",
      kind: "Terraced garden · dam",
      line: "Terraced gardens below the **Krishnaraja Sagar** dam on the Kaveri, about **20 km** north-west, with a musical fountain in the evenings.",
      time: "2 to 3 hours",
    },
    {
      name: "Mysore Zoo",
      kind: "Zoo",
      line: "One of the oldest zoos in India, founded under royal patronage in **1892**, in green grounds close to the palace.",
      time: "2 to 3 hours",
    },
  ],
  questions: [
    {
      q: "What is the best time to visit Mysuru?",
      a: "October to March, when days are warm and evenings mild. **Dasara**, in late September or October, is the city's great festival but also its most crowded time. April and May are hot, and the monsoon from June to September is green and quieter.",
    },
    {
      q: "How many days do you need in Mysuru?",
      a: "Two days cover the city: the palace and markets on one, Chamundi Hill and the cathedral on the other, with the illuminations if one of your evenings is a Sunday. Add a third day for Srirangapatna, Somanathapura and Brindavan Gardens.",
    },
    {
      q: "How do you reach Mysuru?",
      a: "Most visitors come from Bengaluru, about 145 km away, by road on the Bengaluru to Mysuru expressway or by train, with the faster services taking around two to three hours; check current timetables. Bengaluru's Kempegowda airport, about 170 to 180 km away, has the most flights; Mysuru's own small airport has only a few.",
    },
    {
      q: "What are the top places to visit in Mysuru?",
      a: "**Mysore Palace** and its **Sunday illuminations**, **Chamundi Hill**, **Srirangapatna**, the **Keshava temple at Somanathapura**, **St Philomena's Cathedral**, **Devaraja Market**, **Jaganmohan Palace and Art Gallery**, **Brindavan Gardens** and the **Mysore Zoo**.",
    },
    {
      q: "When is Mysore Palace lit up?",
      a: "On Sunday evenings, public holidays and every night of Dasara, usually for about an hour from 7 PM. Watching from the palace grounds is generally free, but times change, so check locally on the day.",
    },
    {
      q: "What does it cost to enter Mysore Palace?",
      a: "There is a ticket for adults, recently reported at around ₹100 to ₹120 and higher for foreign visitors, with an audio guide available. The palace is usually open daily from 10 AM to 5:30 PM, and there is a separate sound and light show on some evenings. Fees and times change, so check before you go.",
    },
    {
      q: "What should you eat and buy in Mysuru?",
      a: "Try **Mysore pak**, the rich gram-flour and ghee sweet, and **Mysore masala dosa** with its red chutney. Buy **Mysore silk** saris from the government silk factory showroom, **sandalwood** oil, soap and carvings, incense, and traditional **Mysore paintings** with their gold leaf.",
    },
    {
      q: "When is Mysuru Dasara?",
      a: "Over ten days ending on Vijayadashami, usually in late September or October. In 2026 it ran from 11 to 21 October, with the **Jamboo Savari** elephant procession on the final day; the 2027 dates are expected in early October, so check the official announcement.",
    },
    {
      q: "Where should you stay in Mysuru?",
      a: "Near the palace and the old centre for walking, in one of the heritage hotels in former royal guesthouses and mansions, or in quieter areas near Chamundi Hill. Book well ahead for Dasara and for long weekends from Bengaluru.",
    },
  ],
  body: [
    {
      t: "p",
      text: "At seven o'clock on a Sunday evening, the crowds on the palace lawns go quiet. Then, all at once, nearly a hundred thousand bulbs come on, and **Mysore Palace** is drawn in gold against the night: every dome, arch and balustrade, the tall central tower and the great gateways around the grounds. Children cheer, phones go up, and for the next hour the old royal capital of southern India looks exactly as it did on the festival nights of its kings.",
    },
    {
      t: "p",
      text: "**Mysuru**, long known as **Mysore**, lies in southern Karnataka, about **145 km** south-west of Bengaluru. For centuries it was the capital of the **Wadiyar** kings, and it is still a city of palaces, broad avenues, markets and gardens, calmer and more gracious than the state capital. This guide covers its history, how to see it well, a plan for two or three days, tickets, food, silk and sandalwood, and when to go.",
    },
    { t: "h", text: "A royal capital" },
    {
      t: "p",
      text: "The **Wadiyar** dynasty ruled Mysore from the late 14th century, first as local chiefs and later as kings of a large state. In the 18th century power passed to **Hyder Ali** and his son **Tipu Sultan**, who ruled from the island fortress of **Srirangapatna** and between them fought four wars against the British. After Tipu died defending his capital in **1799**, the British restored the Wadiyars, and Mysuru became the capital once more. Under the later Wadiyar kings it grew into one of the most modern princely states in India, with schools, dams, industries and the palaces that fill the city today. The present Mysore Palace was built from **1897** to **1912**, after the old wooden palace burned down.",
    },
    {
      t: "quote",
      text: "Mysuru wears its royal past lightly: a city of palaces where the flower sellers still set up at dawn under the old market arches.",
    },
    { t: "h", text: "Seeing Mysuru well" },
    {
      t: "p",
      text: "Plan your days around the palace. Visit it in the morning, when it opens and the crowds are smaller, and come back on a Sunday evening for the illuminations; if no Sunday falls in your stay, ask whether a holiday will bring the lights on, or watch the evening sound and light show instead. Spend the rest of the morning on foot around **Devaraja Market** and the old streets nearby, and keep the cooler hours for **Chamundi Hill**. Srirangapatna, Brindavan Gardens and Somanathapura are best done as a single long day by car, out of the city in the morning and back by evening.",
    },
    {
      t: "img",
      src: "/images/journal/mysore-palace-domes.jpg",
      alt: "Close view of the towers of Mysore Palace, cream-coloured with carved balconies and arched windows, topped by red onion domes and slender white finials against a pale sky",
      caption: "Red domes and carved balconies on the towers of Mysore Palace.",
      credit: "Pexels",
    },
    {
      t: "tip",
      kind: "local",
      title: "Climb Chamundi Hill early",
      text: "Start up the steps of Chamundi Hill soon after sunrise, when it is cool and the city lies below in the morning haze. Stop at the great stone **Nandi** about two-thirds of the way up, where devotees break coconuts, and take a cab or bus back down.",
    },
    { t: "h3", text: "Inside the palace" },
    {
      t: "p",
      text: "The palace interior is a sequence of grand halls. The **Kalyana Mandapa**, the marriage pavilion, has an octagonal roof of stained glass and walls lined with paintings of the Dasara procession; the **Durbar Hall**, open along one side to the parade ground, has rows of carved and painted columns. Shoes are left at the entrance, and photography inside is restricted, so take your pictures from the grounds.",
    },
    { t: "h3", text: "A day out by car" },
    {
      t: "p",
      text: "Leave early for **Somanathapura**, an hour or so east through sugar cane and paddy fields, while the light is soft on the carved walls of the Keshava temple. Then drive north to **Srirangapatna**, where the Ranganathaswamy temple, the ramparts and the Daria Daulat Bagh, its walls painted with scenes of Tipu's battles, fill the middle of the day. End at **Brindavan Gardens** below the Krishnaraja Sagar dam, timing your arrival for the evening fountain.",
    },
    { t: "h3", text: "Dasara" },
    {
      t: "p",
      text: "For ten days each autumn, Mysuru keeps the festival of **Dasara** as the Wadiyar kings once did. The palace is lit every night, there are concerts, wrestling, food fairs and processions, and on the last day, **Vijayadashami**, decorated elephants carry the image of the goddess **Chamundeshwari** in a golden howdah through the city in the **Jamboo Savari**. Hotels fill months ahead, so book early if you want to see it.",
    },
    { t: "h", text: "Mysuru in two or three days" },
    {
      t: "table",
      caption: "A plan for Mysuru",
      head: ["Day", "Morning", "Afternoon", "Evening"],
      rows: [
        ["1", "Mysore Palace", "Devaraja Market and the old city", "Palace illuminations (Sundays) or sound and light show"],
        ["2", "Chamundi Hill on foot", "St Philomena's Cathedral; Jaganmohan Palace", "Silk and sandalwood shopping"],
        ["3", "Somanathapura", "Srirangapatna", "Brindavan Gardens and the fountain"],
      ],
    },
    { t: "h", text: "Tickets and timings" },
    {
      t: "table",
      caption: "Mysuru's main sights (fees and hours change; check locally)",
      head: ["Sight", "Entry", "Notes"],
      rows: [
        ["Mysore Palace", "Ticket; reported at about ₹100 to ₹120 for adults", "Usually 10 AM to 5:30 PM daily"],
        ["Palace illuminations", "Usually free from the grounds", "Sundays and holidays, about 7 to 8 PM"],
        ["Chamundeshwari temple", "Free; special darshan extra", "Closed for part of the afternoon"],
        ["Keshava temple, Somanathapura", "ASI ticket", "Daylight hours"],
        ["Daria Daulat Bagh, Srirangapatna", "ASI ticket", "Usually closed one day a week"],
        ["Brindavan Gardens", "Ticket", "Musical fountain in the evenings"],
      ],
    },
    {
      t: "tip",
      kind: "know",
      title: "Leave your shoes and camera",
      text: "At Mysore Palace you leave shoes at a counter before you enter, and photography inside the halls is restricted. Temples on Chamundi Hill and at Srirangapatna also ask you to remove shoes. Carry socks for hot stone floors in the afternoons.",
    },
    { t: "h", text: "Food, silk and sandalwood" },
    {
      t: "p",
      text: "Mysuru gave its name to **Mysore pak**, a crumbly, rich sweet of gram flour, sugar and ghee, and to the **Mysore masala dosa**, spread inside with a red chilli and garlic chutney. Breakfast in the city's old vegetarian restaurants, on idli, dosa and filter coffee, is one of its pleasures. The city is famous too for **Mysore silk**, woven at the government factory, whose showroom is the surest place to buy genuine saris; for **sandalwood**, as oil, soap, incense and carvings; and for **Mysore painting**, a classical style with fine detail and gold leaf.",
    },
    {
      t: "img",
      src: "/images/journal/mysore-palace-illuminated-crowd.jpg",
      alt: "Mysore Palace fully illuminated at dusk, its facade and domes outlined in golden and red lights under a deep blue sky, with the silhouettes of a large crowd watching in the foreground",
      caption: "Crowds gather to watch Mysore Palace lit up at dusk.",
      credit: "Pexels",
    },
    {
      t: "tip",
      kind: "avoid",
      title: "Avoid the sandalwood and silk touts",
      text: "Drivers and touts may steer you to private shops selling fake sandalwood and silk at high prices. Buy from the government emporiums and factory showrooms, where quality is certified and prices are fixed.",
    },
    { t: "h", text: "When to go" },
    {
      t: "table",
      caption: "Mysuru through the year",
      head: ["Months", "Weather", "What's on"],
      rows: [
        ["October to November", "Warm, clearing after the rains", "Dasara, with the Jamboo Savari procession on the last day"],
        ["December to February", "Pleasant days, cool nights", "The best season for walking; Sankranti in January"],
        ["March to May", "Hot", "Early starts; mango season"],
        ["June to September", "Monsoon", "Green and quiet; the Kaveri in flood"],
      ],
    },
    { t: "h", text: "Mysuru with WanderMate" },
    {
      t: "p",
      text: "We plan private journeys across India on request, and Mysuru combines well with the Hoysala temples of Belur and Halebidu, with Coorg's coffee hills and with the ruins of Hampi further north; [tell us what you have in mind](/plan). Read our [Hampi travel guide](/travel-guides/hampi) for the Vijayanagara capital, our [Munnar travel guide](/travel-guides/munnar) for the tea hills of Kerala to the south, and our [Thanjavur guide](/journal/thanjavur-brihadeeswarar-temple-guide) for the great Chola temple.",
    },
  ],
  faqs: [
    { q: "Is Mysore the same as Mysuru?", a: "Yes. The city's official name was changed from Mysore to Mysuru in 2014, but both names are widely used, and the palace is still known as Mysore Palace." },
    { q: "How far is Srirangapatna from Mysuru?", a: "About 15 km, around half an hour by road towards Bengaluru. It is usually combined with Brindavan Gardens in a day out." },
    { q: "Who built Mysore Palace?", a: "The present palace was designed by the British architect Henry Irwin for the Wadiyar family and built between 1897 and 1912, after the earlier wooden palace burned down." },
  ],
  sources: [
    { name: "Karnataka Tourism: Mysore Palace", url: "https://karnatakatourism.org/en/experiences/mysore-palace-amba-vilas-palace-mysuru" },
    { name: "Karnataka Tourism: Chamundeshwari Temple", url: "https://karnatakatourism.org/attractions/chamundeshwari-temple/" },
    { name: "Incredible India: Somnathpur Temple", url: "https://www.incredibleindia.gov.in/en/karnataka/mysuru/somnathpur-temple" },
    { name: "UNESCO: Sacred Ensembles of the Hoysalas", url: "https://whc.unesco.org/en/list/1670/" },
    { name: "Wikipedia: Mysore Palace", url: "https://en.wikipedia.org/wiki/Mysore_Palace" },
  ],
  journal: ["thanjavur-brihadeeswarar-temple-guide", "hampi-travel-guide"],
};

export default guide;
