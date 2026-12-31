import { day, m, stop, tour } from "@/lib/tours/types";

export const indiaSouthEastTours = [
  /* ---------------- Hampi ---------------- */
  tour(
    "hampi-unfiltered",
    "The ruined capital of Vijayanagara with a small group of travellers: temples among the boulders, the stone chariot of Vittala, a coracle on the Tungabhadra and sunrise from Matanga Hill.",
    [stop("Hampi", 3, "A ruined imperial city among granite boulders on the Tungabhadra.", ["hampi-boulders-sunset", "Boulders and ruins at Hampi at sunset"])],
    [
      day(
        "Arrival & Hemakuta Hill",
        "Meet the group and climb Hemakuta Hill for sunset over the Virupaksha temple.",
        [m(undefined, "Arrival & welcome", "Private transfer from Hosapete station or the airport"), m("Sunset", "Hemakuta Hill", "Pavilions and early temples above the bazaar")],
        ["hampi-hemakuta-pavilion", "A pavilion on Hemakuta Hill"],
      ),
      day(
        "Virupaksha & the riverside",
        "The living temple of Virupaksha, then along the river and across it by coracle.",
        [
          m("Morning", "Virupaksha temple", "A working temple since before the empire, with its temple elephant"),
          m("Afternoon", "The riverside ruins", "A walk along the Tungabhadra"),
          m("Late afternoon", "Coracle on the Tungabhadra", "Round boats between the boulders"),
        ],
        ["hampi-virupaksha-aerial", "The Virupaksha temple from above"],
      ),
      day(
        "Matanga at sunrise & Vittala",
        "Sunrise from Matanga Hill, the Vittala temple and its stone chariot, and the Royal Enclosure.",
        [
          m("Sunrise", "Matanga Hill", "The whole ruined city in the first light"),
          m("Morning", "Vittala temple", "The stone chariot and the musical pillars"),
          m("Afternoon", "The Royal Enclosure", "The stepped tank, the Lotus Mahal and the Elephant Stables"),
        ],
        ["hampi-vittala-chariot", "The stone chariot at the Vittala temple"],
      ),
      day("Farewell", "Onward from Hampi.", [m(undefined, "Departure", "Private transfer to the station or airport")]),
    ],
  ),
  tour(
    "cradle-of-temple-architecture",
    "Where the south Indian temple took shape: the rock-cut caves of Badami, the experimental temples of Aihole and the royal temples of Pattadakal, followed by the ruined city of Hampi.",
    [
      stop("Badami", 2, "Cave temples cut into red sandstone above a lake, and the temples of Aihole and Pattadakal nearby."),
      stop("Hampi", 3, "The ruined capital of Vijayanagara on the Tungabhadra.", ["hampi-boulders-sunset", "The ruins of Hampi"]),
    ],
    [
      day("Arrival in Badami", "Arrive and walk by the lake below the caves.", [m(undefined, "Arrival", "Private transfer from Hubli airport"), m("Sunset", "Agastya Lake")]),
      day(
        "Badami, Aihole & Pattadakal",
        "The cave temples of Badami, then Aihole and Pattadakal.",
        [m("Morning", "Badami cave temples", "Four caves carved in the 6th century"), m("Midday", "Aihole", "The Durga temple and dozens of early shrines"), m("Afternoon", "Pattadakal", "Royal temples where the northern and southern styles meet")],
      ),
      day("To Hampi", "A drive to Hampi and sunset on Hemakuta Hill.", [m("Morning", "Drive to Hampi"), m("Sunset", "Hemakuta Hill")], ["hampi-hemakuta-pavilion", "A pavilion on Hemakuta Hill"]),
      day(
        "Virupaksha & Vittala",
        "The living temple of Virupaksha, the Vittala temple and its stone chariot.",
        [m("Morning", "Virupaksha temple"), m("Afternoon", "Vittala temple", "The stone chariot and the musical pillars")],
        ["hampi-vittala-chariot", "The stone chariot at Vittala"],
      ),
      day(
        "The Royal Enclosure & a coracle",
        "The royal centre of the empire, then a coracle on the river.",
        [m("Morning", "The Royal Enclosure", "The stepped tank and the Lotus Mahal"), m("Afternoon", "Coracle on the Tungabhadra")],
        ["hampi-stepped-tank", "The stepped tank at Hampi"],
      ),
      day("Farewell", "Sunrise from Matanga Hill, then onward.", [m("Sunrise", "Matanga Hill"), m(undefined, "Departure", "Private transfer onward")]),
    ],
  ),
  tour(
    "hampi-in-private",
    "Hampi at its quietest hours, with a private guide: the ruins at first light and in the late afternoon, a long lunch by the river in the heat of the day.",
    [stop("Hampi", 3, "The ruined capital of Vijayanagara.", ["hampi-virupaksha-night", "The Virupaksha temple at night"])],
    [
      day("Arrival", "Arrive and settle in, with sunset on Hemakuta Hill.", [m(undefined, "Arrival", "Private transfer"), m("Sunset", "Hemakuta Hill")]),
      day(
        "Vittala at first light & a riverside lunch",
        "The Vittala temple early, before the crowds, then lunch by the Tungabhadra.",
        [m("Early morning", "Vittala temple", "The stone chariot in soft light"), m("Midday", "Riverside lunch"), m("Late afternoon", "The Royal Enclosure")],
        ["hampi-vittala-chariot", "The stone chariot at Vittala"],
      ),
      day(
        "Virupaksha, Anegundi & a coracle",
        "The living temple, then across the river to the older village of Anegundi.",
        [m("Morning", "Virupaksha temple"), m("Afternoon", "Coracle to Anegundi", "Villages and temples across the river")],
        ["hampi-virupaksha-aerial", "The Virupaksha temple"],
      ),
      day("Farewell", "Sunrise from Matanga Hill and onward.", [m("Sunrise", "Matanga Hill"), m(undefined, "Departure", "Private transfer onward")]),
    ],
  ),

  /* ---------------- Temple country ---------------- */
  tour(
    "temple-country",
    "The great temple towns of Tamil Nadu in one journey: Madurai's Meenakshi temple and its night ceremony, the corridors of Rameswaram, and the Chola temples of Thanjavur and Kumbakonam.",
    [
      stop("Madurai", 2, "The Meenakshi Amman temple and the city around it.", undefined),
      stop("Rameswaram", 1, "An island temple town with the longest temple corridors in India."),
      stop("Thanjavur & Kumbakonam", 2, "The Chola heartland: Brihadeeswarar, Darasuram and the bronze-casters.", ["brihadeeswarar-vimana-thanjavur", "The vimana of the Brihadeeswarar temple at Thanjavur"]),
    ],
    [
      day(
        "Madurai & the palliyarai",
        "Arrive in Madurai and see the night ceremony at the Meenakshi temple.",
        [m(undefined, "Arrival", "Private transfer from the airport"), m("Night", "The palliyarai ceremony", "Shiva carried to Meenakshi's chamber for the night, with music and lamps")],
      ),
      day(
        "The Meenakshi temple",
        "The temple by morning with your guide, and the Nayak palace in the afternoon.",
        [m("Morning", "Meenakshi Amman temple", "The painted gopurams and the hall of a thousand pillars"), m("Afternoon", "Thirumalai Nayak Palace")],
      ),
      day(
        "To Rameswaram",
        "Across the Pamban bridge to the island temple of Ramanathaswamy.",
        [m("Morning", "Drive to Rameswaram"), m("Afternoon", "Ramanathaswamy temple", "The great pillared corridors"), m("Sunset", "Dhanushkodi", "The ghost town at the tip of the island")],
      ),
      day(
        "To the Chola country",
        "A drive north to Thanjavur and the Brihadeeswarar temple at sunset.",
        [m("Day", "Drive to Thanjavur"), m("Sunset", "Brihadeeswarar temple", "The great Chola temple of the 11th century")],
        ["brihadeeswarar-gateway-rain-reflection", "The gateway of the Brihadeeswarar temple reflected in rain"],
      ),
      day(
        "Darasuram & Swamimalai",
        "The carved Chola temple at Darasuram and the bronze-casters of Swamimalai.",
        [m("Morning", "Airavatesvara, Darasuram", "Fine Chola carving in stone"), m("Afternoon", "Bronze casting in Swamimalai", "Lost-wax casting, as in Chola times")],
        ["airavatesvara-darasuram-relief", "Carved reliefs at Darasuram"],
      ),
      day("Farewell", "Onward from Thanjavur.", [m(undefined, "Departure", "Private transfer to Tiruchirappalli airport")]),
    ],
  ),
  tour(
    "madurai-and-rameswaram",
    "A family pilgrimage to two of the south's great temples: the Meenakshi temple in Madurai and the Ramanathaswamy temple on the island of Rameswaram, with Dhanushkodi at the island's tip.",
    [stop("Madurai", 2, "The Meenakshi Amman temple."), stop("Rameswaram", 1, "The Ramanathaswamy temple and Dhanushkodi.")],
    [
      day("Arrival & the night ceremony", "Arrive in Madurai and see the palliyarai.", [m(undefined, "Arrival", "Private transfer"), m("Night", "Palliyarai at the Meenakshi temple")]),
      day("The Meenakshi temple", "Darshan with your guide and the Nayak palace.", [m("Morning", "Meenakshi Amman temple"), m("Afternoon", "Thirumalai Nayak Palace")]),
      day(
        "Rameswaram & Dhanushkodi",
        "Across the sea to Rameswaram, the temple and Dhanushkodi.",
        [m("Morning", "Drive to Rameswaram"), m("Afternoon", "Ramanathaswamy temple", "The 22 sacred wells and the corridors"), m("Sunset", "Dhanushkodi")],
      ),
      day("Farewell", "Back to Madurai for your flight.", [m(undefined, "Departure", "Private transfer to Madurai airport")]),
    ],
  ),
  tour(
    "chola-heritage-trail",
    "The Great Living Chola Temples, and the craftsmen who still cast bronzes the Chola way: Thanjavur, Gangaikonda Cholapuram, Darasuram and Swamimalai.",
    [
      stop("Thanjavur", 2, "The Brihadeeswarar temple and the Chola capital.", ["brihadeeswarar-vimana-thanjavur", "The Brihadeeswarar temple"]),
      stop("Kumbakonam", 2, "Temple town and base for Darasuram, Gangaikonda Cholapuram and Swamimalai.", ["airavatesvara-darasuram-relief", "Reliefs at Darasuram"]),
    ],
    [
      day("Arrival & Brihadeeswarar at sunset", "Arrive and see the great temple at sunset.", [m(undefined, "Arrival", "Private transfer from Tiruchirappalli"), m("Sunset", "Brihadeeswarar temple")]),
      day("Thanjavur", "The palace, its bronze gallery and the temple by morning.", [m("Morning", "Brihadeeswarar with your guide"), m("Afternoon", "Thanjavur Palace & the bronze gallery")], ["brihadeeswarar-gateway-rain-reflection", "The Brihadeeswarar gateway"]),
      day(
        "Gangaikonda Cholapuram & Darasuram",
        "The two other Great Living Chola Temples.",
        [m("Morning", "Gangaikonda Cholapuram"), m("Afternoon", "Airavatesvara, Darasuram")],
        ["airavatesvara-darasuram-relief", "Carved reliefs at Darasuram"],
      ),
      day("The bronze-casters of Swamimalai", "A morning in the workshops, and a Bharatanatyam evening.", [m("Morning", "Swamimalai bronze workshops", "Lost-wax casting by hand"), m("Evening", "Bharatanatyam")]),
      day("Farewell", "Onward from Kumbakonam.", [m(undefined, "Departure", "Private transfer to Tiruchirappalli airport")]),
    ],
  ),

  /* ---------------- Odisha ---------------- */
  tour(
    "jagannath-darshan",
    "Puri and Konark for the whole family: darshan at the Jagannath temple, the Sun Temple at Konark and the beach at dawn. Entry to the Jagannath temple is for Hindu travellers only.",
    [stop("Puri", 2, "The town of Jagannath on the Bay of Bengal.", ["konark-wheel-detail", "A carved wheel of the Konark Sun Temple"])],
    [
      day(
        "Arrival & the Jagannath temple",
        "Arrive from Bhubaneswar and go for darshan.",
        [m(undefined, "Arrival", "Private transfer from Bhubaneswar"), m("Afternoon", "Jagannath temple", "Darshan with a temple guide, for Hindu travellers"), m("Evening", "Puri beach")],
      ),
      day(
        "Puri at dawn & Konark",
        "Sunrise on the beach, then the Sun Temple at Konark.",
        [m("Dawn", "Puri beach at sunrise"), m("Morning", "Konark Sun Temple", "A temple built as the chariot of the sun"), m("Afternoon", "Raghurajpur", "The painted village of the pattachitra artists")],
        ["konark-jagamohana", "The Jagamohana of the Konark Sun Temple"],
      ),
      day("Farewell", "Back to Bhubaneswar for your flight.", [m(undefined, "Departure", "Private transfer to Bhubaneswar")]),
    ],
  ),
  tour(
    "rath-yatra",
    "The chariot festival of Jagannath in Puri, held each June or July, when the deities ride through the town on great wooden chariots. We plan the festival day so you see it well and safely.",
    [stop("Puri", 3, "The town of Jagannath, at the time of the chariot festival.", ["konark-wheel-wall", "Carved wheels on the Konark temple wall"])],
    [
      day("Arrival", "Arrive and walk the Grand Road as the chariots are readied.", [m(undefined, "Arrival", "Private transfer from Bhubaneswar"), m("Evening", "The Grand Road", "The three chariots being prepared")]),
      day(
        "The chariot procession",
        "The day of the Rath Yatra, from a vantage point we arrange.",
        [m("Morning", "The deities come out", "Pahandi, the procession of the deities to the chariots"), m("Afternoon", "The chariots are pulled", "Thousands pulling the ropes along the Grand Road")],
      ),
      day("Konark", "A day out to the Sun Temple.", [m("Morning", "Konark Sun Temple"), m("Afternoon", "Raghurajpur painters")], ["konark-jagamohana", "The Konark Sun Temple"]),
      day("Farewell", "Onward from Puri.", [m(undefined, "Departure", "Private transfer to Bhubaneswar")]),
    ],
  ),
  tour(
    "odisha-temples-and-crafts",
    "Bhubaneswar's temple city, the Sun Temple at Konark and the craft villages around them: the pattachitra painters of Raghurajpur and the applique workers of Pipli.",
    [
      stop("Bhubaneswar", 2, "The temple city of Odisha.", ["bhubaneswar-mukteswar-group", "The Mukteswar temple group in Bhubaneswar"]),
      stop("Puri", 2, "Konark, Raghurajpur and the beach.", ["konark-jagamohana", "The Konark Sun Temple"]),
    ],
    [
      day("Arrival", "Arrive in Bhubaneswar and see the temples of the old town at dusk.", [m(undefined, "Arrival", "Private transfer"), m("Evening", "Bindu Sagar", "The old tank and the temples around it")]),
      day(
        "The temples of Bhubaneswar",
        "Mukteswar, Rajarani and the rock-cut caves of Udayagiri and Khandagiri.",
        [m("Morning", "Mukteswar & Rajarani", "Finely carved temples of the 9th–11th centuries"), m("Afternoon", "Udayagiri & Khandagiri caves", "Jain caves cut into two hills")],
        ["bhubaneswar-mukteswar-carving", "Carving on the Mukteswar temple"],
      ),
      day(
        "Pipli & Konark",
        "The applique village of Pipli, then the Sun Temple at Konark.",
        [m("Morning", "Pipli applique"), m("Afternoon", "Konark Sun Temple")],
        ["konark-wheel-detail", "A wheel of the Konark Sun Temple"],
      ),
      day("Raghurajpur & Puri", "The painters' village and the beach at Puri.", [m("Morning", "Raghurajpur", "Pattachitra painters at work"), m("Evening", "Puri beach")]),
      day("Farewell", "Back to Bhubaneswar for your flight.", [m(undefined, "Departure", "Private transfer to Bhubaneswar")]),
    ],
  ),

  /* ---------------- Kolkata ---------------- */
  tour(
    "durga-puja-in-kolkata",
    "Kolkata's great festival: the idol-makers of Kumartuli, nights of pandal-hopping, dhunuchi dances to the drums and, on the last day, Sindoor Khela and the goddess's farewell on the river.",
    [stop("Kolkata", 4, "The city of joy at the height of its year.", ["durga-pandal", "A Durga Puja pandal in Kolkata"])],
    [
      day("Arrival & Kumartuli", "Arrive and see the idols being finished in Kumartuli.", [m(undefined, "Arrival", "Private transfer"), m("Afternoon", "Kumartuli", "Clay idols being painted and dressed")], ["kumartuli-artisan", "An idol-maker at work in Kumartuli"]),
      day("Pandal-hopping", "A night of pandals across the city, with your guide.", [m("Afternoon", "Rest"), m("Night", "Pandal-hopping", "Classic and themed pandals, lit until dawn")], ["durga-pandal", "A Durga Puja pandal"]),
      day(
        "Ashtami & the dhunuchi dance",
        "The morning anjali, a festival lunch and the evening aarti with dhunuchi dances.",
        [m("Morning", "Pushpanjali", "Flower offerings at a neighbourhood puja"), m("Midday", "Bhog", "The festival meal"), m("Evening", "Dhunuchi dance", "Clay incense burners and the dhak drums")],
      ),
      day(
        "Dashami & the farewell",
        "Sindoor Khela, then the goddess carried to the river.",
        [m("Morning", "Sindoor Khela", "Married women smearing vermilion on the goddess and each other"), m("Evening", "Immersion at the ghats", "The farewell on the Hooghly")],
      ),
      day("Farewell", "Onward from Kolkata.", [m(undefined, "Departure", "Private transfer")]),
    ],
  ),
  tour(
    "old-calcutta",
    "The old capital of British India and the Bengal that grew up around it: the Victoria Memorial and Dalhousie Square, the rajbaris of North Kolkata, the flower market by Howrah Bridge and a ferry on the Hooghly.",
    [stop("Kolkata", 3, "Colonial avenues, old Bengali mansions and the river.", ["victoria-memorial-sunset-reflection", "The Victoria Memorial reflected at sunset"])],
    [
      day("Arrival & the Victoria Memorial", "Arrive and see the Memorial at sunset.", [m(undefined, "Arrival", "Private transfer"), m("Sunset", "Victoria Memorial")], ["victoria-memorial-lake", "The Victoria Memorial and its lake"]),
      day(
        "Dalhousie Square & the river",
        "The colonial heart of the city, the flower market and a ferry on the Hooghly.",
        [m("Morning", "Dalhousie Square", "Writers' Building, the GPO and St John's Church"), m("Midday", "Mullick Ghat flower market"), m("Afternoon", "A ferry on the Hooghly", "Howrah Bridge from the water")],
        ["kolkata-howrah-bridge-river", "Howrah Bridge over the Hooghly"],
      ),
      day(
        "North Kolkata's rajbaris",
        "The old mansions of the Bengali elite, Kumartuli and Dakshineswar.",
        [m("Morning", "Rajbaris & the Marble Palace"), m("Afternoon", "Kumartuli", "The idol-makers' quarter"), m("Sunset", "Dakshineswar temple")],
        ["kolkata-dakshineswar-reflection", "The Dakshineswar temple reflected in the river"],
      ),
      day("Farewell", "A sweet-shop breakfast and onward.", [m("Morning", "The sweet shops of Kolkata"), m(undefined, "Departure", "Private transfer")]),
    ],
  ),
  tour(
    "tagore-and-terracotta",
    "Bengal beyond the city: Tagore's university town of Shantiniketan with its Baul singers, and the terracotta temples of Bishnupur, with Kolkata at either end.",
    [
      stop("Kolkata", 2, "The city at the start and end.", ["victoria-memorial-sunset-reflection", "The Victoria Memorial at sunset"]),
      stop("Shantiniketan", 2, "Tagore's open-air university and the Baul singers of the countryside."),
      stop("Bishnupur", 1, "Terracotta temples and Baluchari silk."),
    ],
    [
      day("Arrival in Kolkata", "Arrive and see the Victoria Memorial.", [m(undefined, "Arrival", "Private transfer"), m("Sunset", "Victoria Memorial")]),
      day("Old Calcutta", "Dalhousie Square, the flower market and North Kolkata.", [m("Morning", "Dalhousie Square"), m("Afternoon", "North Kolkata & Kumartuli")], ["kumartuli-artisan", "An idol-maker in Kumartuli"]),
      day("To Shantiniketan", "To Tagore's town and his home, Uttarayan.", [m("Morning", "Drive or train to Bolpur"), m("Afternoon", "Uttarayan & Visva-Bharati", "Tagore's houses and the open-air classrooms")]),
      day("Baul songs & the haat", "The Sonajhuri haat and an evening of Baul music.", [m("Afternoon", "Sonajhuri haat", "A weekly crafts market under the trees"), m("Evening", "A Baul evening", "Wandering minstrels and their songs")]),
      day("Bishnupur's terracotta", "The temples of Bishnupur and the Baluchari weavers.", [m("Day", "Drive to Bishnupur"), m("Afternoon", "Rasmancha & Jor Bangla", "Temples covered in terracotta panels"), m("Evening", "Baluchari weavers")]),
      day("Farewell", "Back to Kolkata for your flight.", [m(undefined, "Departure", "Private transfer to Kolkata")]),
    ],
  ),

  /* ---------------- Kerala ---------------- */
  tour(
    "the-spice-coast",
    "Fort Kochi, where the spice trade brought the world to Kerala: Chinese fishing nets, the Paradesi Synagogue in Jew Town, the murals of Mattancherry Palace and an evening of Kathakali.",
    [stop("Fort Kochi", 3, "An old port of churches, warehouses and fishing nets.", ["kerala-kettuvallam", "A kettuvallam on the backwaters of Kerala"])],
    [
      day("Arrival & the fishing nets", "Arrive and watch the Chinese nets at sunset.", [m(undefined, "Arrival", "Private transfer from Kochi airport"), m("Sunset", "The Chinese fishing nets")]),
      day(
        "Mattancherry & Jew Town",
        "The palace murals, the synagogue and the spice warehouses.",
        [m("Morning", "Mattancherry Palace", "Murals of the Ramayana"), m("Midday", "Paradesi Synagogue", "Closed on some days and Jewish holidays, so the day is set around it"), m("Afternoon", "The spice warehouses"), m("Evening", "Kathakali", "Watch the make-up go on in the green room, then the performance")],
      ),
      day("St Francis Church & a backwater canoe", "Fort Kochi's churches and a canoe on the quiet canals.", [m("Dawn", "Backwater canoe"), m("Afternoon", "St Francis Church & Santa Cruz Basilica")], ["kerala-backwater-village", "A village on the Kerala backwaters"]),
      day("Farewell", "A sadya on a banana leaf and onward.", [m("Midday", "Sadya on a banana leaf"), m(undefined, "Departure", "Private transfer")]),
    ],
  ),
  tour(
    "thrissur-pooram",
    "Kerala's grandest temple festival, held each April or May: caparisoned elephants, the umbrella exchange of Kudamattam, the great percussion of the Elanjithara Melam and fireworks before dawn.",
    [stop("Thrissur", 3, "The cultural capital of Kerala, at Pooram time.")],
    [
      day("Arrival in Thrissur", "Arrive and see the elephants being readied.", [m(undefined, "Arrival", "Private transfer from Kochi airport"), m("Evening", "The town before the festival")]),
      day(
        "Pooram day",
        "The Elanjithara Melam, the elephants and the Kudamattam at dusk.",
        [m("Afternoon", "Elanjithara Melam", "Hundreds of drummers and horn players"), m("Evening", "Kudamattam", "Rival temples raising sequinned umbrellas on the elephants")],
      ),
      day("Fireworks & a slow day", "The pre-dawn fireworks, then rest.", [m("Before dawn", "Fireworks over the town"), m("Afternoon", "Kerala Kalamandalam, if you wish", "The arts academy at Cheruthuruthy")]),
      day("Farewell", "Back to Kochi.", [m(undefined, "Departure", "Private transfer to Kochi airport")]),
    ],
  ),
  tour(
    "arts-and-backwaters",
    "Kerala's performing arts and its slow waters: Kathakali and Kalaripayattu in Kochi, the arts academy at Kalamandalam, a night on a kettuvallam and two days by the lake at Kumarakom.",
    [
      stop("Fort Kochi", 2, "Kathakali, Kalaripayattu and the old port.", ["kerala-canal-houseboat", "A houseboat on a Kerala canal"]),
      stop("Cheruthuruthy", 1, "Kerala Kalamandalam, the arts academy."),
      stop("A kettuvallam", 1, "A night on a traditional rice boat on the backwaters.", ["alleppey-houseboat-sunset", "A houseboat at sunset near Alleppey"]),
      stop("Kumarakom", 2, "The shores of Vembanad Lake.", ["alleppey-houseboat-vembanad", "A houseboat on Vembanad Lake"]),
    ],
    [
      day("Arrival in Fort Kochi", "Arrive and watch the fishing nets at sunset.", [m(undefined, "Arrival", "Private transfer"), m("Sunset", "The Chinese fishing nets")]),
      day("Kathakali & Kalaripayattu", "Kochi's old town, a Kalaripayattu display and Kathakali at night.", [m("Morning", "Mattancherry & Jew Town"), m("Afternoon", "Kalaripayattu", "Kerala's martial art"), m("Evening", "Kathakali", "From the green room to the stage")]),
      day("Kalamandalam", "A morning at the academy, watching students train.", [m("Morning", "Drive to Cheruthuruthy"), m("Afternoon", "Kerala Kalamandalam", "Classes in Kathakali, Mohiniyattam and percussion")]),
      day("Onto the kettuvallam", "Board a rice boat near Alleppey for a night on the water.", [m("Midday", "Board at Alleppey"), m("Afternoon", "Through the backwaters", "Villages, paddy fields and coconut palms"), m("Night", "On the water")], ["alleppey-houseboats-lake", "Houseboats on the backwaters"]),
      day("Kumarakom", "Off the boat and to the lake at Kumarakom.", [m("Morning", "Disembark"), m("Afternoon", "Vembanad Lake", "A slow afternoon by the water")], ["alleppey-houseboat-palms", "Palms and a houseboat by the lake"]),
      day("A canoe at dawn", "A dawn canoe and a free day.", [m("Dawn", "Backwater canoe"), m("Afternoon", "Free", "Ayurveda, a swim or rest")], ["kerala-backwater-village", "A backwater village"]),
      day("Farewell", "Onward to Kochi airport.", [m(undefined, "Departure", "Private transfer to Kochi airport")]),
    ],
  ),

  /* ---------------- Bodh Gaya ---------------- */
  tour(
    "under-the-bodhi-tree",
    "Two days at the place of the Buddha's awakening: meditation at the Mahabodhi Temple at dawn and at dusk, and the monasteries built here by Buddhist nations from Bhutan to Japan.",
    [stop("Bodh Gaya", 2, "The Mahabodhi Temple and the Bodhi Tree.", ["mahabodhi-temple", "The Mahabodhi Temple at Bodh Gaya"])],
    [
      day("Arrival & dusk at the Mahabodhi", "Arrive and sit at the temple as the lamps are lit.", [m(undefined, "Arrival", "Private transfer from Gaya airport or station"), m("Dusk", "The Mahabodhi Temple", "Chanting and butter lamps around the temple")]),
      day(
        "Dawn under the Bodhi Tree & the monastery trail",
        "Meditation at dawn, then the monasteries of many nations.",
        [m("Dawn", "Under the Bodhi Tree", "Meditation with monks and pilgrims"), m("Day", "The monastery trail", "Thai, Tibetan, Japanese and Bhutanese monasteries, and the Great Buddha")],
        ["bodh-gaya-great-buddha", "The Great Buddha statue at Bodh Gaya"],
      ),
      day("Farewell", "A last hour at the temple.", [m("Dawn", "The Mahabodhi at first light"), m(undefined, "Departure", "Private transfer")]),
    ],
  ),
  tour(
    "nalanda-and-rajgir",
    "The places of the Buddha's teaching: Bodh Gaya, Vulture's Peak at Rajgir where he gave many sermons, and the ruins of Nalanda, once the greatest university in Asia.",
    [
      stop("Bodh Gaya", 2, "The Mahabodhi Temple and the Bodhi Tree.", ["mahabodhi-temple", "The Mahabodhi Temple"]),
      stop("Rajgir", 2, "Vulture's Peak, and base for Nalanda."),
    ],
    [
      day("Arrival & the Mahabodhi at dusk", "Arrive and sit at the temple as the lamps are lit.", [m(undefined, "Arrival", "Private transfer"), m("Dusk", "The Mahabodhi Temple")]),
      day("Bodh Gaya", "Dawn meditation and the monasteries.", [m("Dawn", "Under the Bodhi Tree"), m("Day", "The monastery trail")], ["bodh-gaya-great-buddha", "The Great Buddha at Bodh Gaya"]),
      day("To Rajgir & Vulture's Peak", "A drive to Rajgir and the hill where the Buddha taught.", [m("Morning", "Drive to Rajgir"), m("Afternoon", "Vulture's Peak & the Peace Pagoda", "By ropeway to the Vishwa Shanti Stupa")]),
      day("Nalanda", "The ruins of the ancient university and its museum.", [m("Morning", "Nalanda ruins", "Monasteries and temples of a great centre of learning"), m("Afternoon", "Nalanda museum")]),
      day("Farewell", "Onward from Rajgir.", [m(undefined, "Departure", "Private transfer to Patna or Gaya")]),
    ],
  ),
  tour(
    "kashi-to-bodh-gaya",
    "From Varanasi and Sarnath, where the Buddha gave his first teaching, to Bodh Gaya, where he awoke, and the ruins of Nalanda: the heart of the Buddhist path in five nights.",
    [
      stop("Varanasi", 2, "The ghats of Kashi and nearby Sarnath.", ["kashi-golden-hour-ghats", "The ghats of Varanasi"]),
      stop("Bodh Gaya", 2, "The Mahabodhi Temple.", ["mahabodhi-temple", "The Mahabodhi Temple"]),
      stop("Rajgir", 1, "Vulture's Peak and Nalanda."),
    ],
    [
      day("Arrival & the Ganga Aarti", "Arrive in Varanasi and see the evening Aarti from a boat.", [m(undefined, "Arrival", "Private transfer"), m("Evening", "The Ganga Aarti by boat")], ["dashashwamedh-evening", "The evening Aarti at Dashashwamedh"]),
      day("Sunrise & Sarnath", "The river at sunrise, then Sarnath.", [m("Sunrise", "A boat on the Ganga"), m("Afternoon", "Sarnath", "The Dhamek Stupa and the Ashoka pillar")], ["dhamek-stupa", "The Dhamek Stupa at Sarnath"]),
      day("To Bodh Gaya", "A drive to Bodh Gaya and dusk at the Mahabodhi.", [m("Day", "Drive to Bodh Gaya"), m("Dusk", "The Mahabodhi Temple")]),
      day("Bodh Gaya", "Dawn under the Bodhi Tree and the monasteries.", [m("Dawn", "Under the Bodhi Tree"), m("Day", "The monastery trail")], ["bodh-gaya-great-buddha", "The Great Buddha"]),
      day("Rajgir & Nalanda", "Vulture's Peak and the ruins of Nalanda.", [m("Morning", "Vulture's Peak"), m("Afternoon", "Nalanda ruins")]),
      day("Farewell", "Onward from Rajgir.", [m(undefined, "Departure", "Private transfer to Patna")]),
    ],
  ),
];
