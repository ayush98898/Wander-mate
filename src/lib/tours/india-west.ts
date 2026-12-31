import { day, m, stop, tour } from "@/lib/tours/types";

export const indiaWestTours = [
  /* ---------------- Rajputana ---------------- */
  tour(
    "udaipur-lakes-and-palaces",
    "Udaipur at the pace it deserves: the City Palace from the inside, Lake Pichola from the water, painted havelis in the old city and folk dance by the lake at night.",
    [stop("Udaipur", 3, "The city of lakes, its palaces and its old city.", ["udaipur-lake-palace", "The Lake Palace on Lake Pichola"])],
    [
      day(
        "Arrival & sunset on the lake",
        "Arrive and settle in, then a private boat on Lake Pichola at sunset.",
        [
          m(undefined, "Arrival", "Private transfer from the airport or station"),
          m("Sunset", "A boat on Lake Pichola", "Jag Mandir, the Lake Palace and the ghats from the water"),
        ],
        ["udaipur-pichola-waterfront-dusk", "The Udaipur waterfront at dusk"],
      ),
      day(
        "The City Palace & Bagore ki Haveli",
        "The City Palace with your guide, the old city and folk dance by the water.",
        [
          m("Morning", "City Palace", "Courtyards, mirror work and balconies over the lake"),
          m("Afternoon", "Jagdish Temple & the old city", "A miniature painting studio on the way"),
          m("Evening", "Folk dance at Bagore ki Haveli", "Music and dance in an 18th-century haveli on Gangaur Ghat"),
        ],
        ["udaipur-city-palace-aerial", "The City Palace of Udaipur"],
      ),
      day(
        "Gardens & a slow afternoon",
        "Saheliyon ki Bari in the morning, the afternoon free, and the Monsoon Palace at sunset.",
        [
          m("Morning", "Saheliyon ki Bari", "Fountains and pavilions of the royal garden"),
          m("Afternoon", "Free", "A spa, a swim or the bazaars"),
          m("Sunset", "Sajjangarh, the Monsoon Palace", "The hilltop palace above the lakes"),
        ],
        ["udaipur-jag-mandir", "Jag Mandir in Lake Pichola"],
      ),
      day("Farewell", "A last breakfast by the lake.", [m(undefined, "Departure", "Private transfer onward")]),
    ],
  ),
  tour(
    "jaipur-crafts-trail",
    "Jaipur's crafts, in the workshops where they are made: block printers in Bagru, blue pottery in the city and the jewellers of Johari Bazaar, with Amber Fort above it all.",
    [stop("Jaipur", 2, "The pink city and the craft villages around it.", ["jaipur-hawa-mahal-facade", "The Hawa Mahal in Jaipur"])],
    [
      day(
        "Arrival & the pink city",
        "Arrive, then an afternoon in the old city: the Hawa Mahal, the City Palace and the bazaars.",
        [
          m(undefined, "Arrival", "Private transfer from the airport or station"),
          m("Afternoon", "City Palace & Hawa Mahal", "The royal residence and the palace of winds"),
          m("Evening", "Johari Bazaar", "Jewellers and gem cutters at work"),
        ],
        ["jaipur-city-palace-blue-room", "A blue room in the City Palace"],
      ),
      day(
        "Amber Fort, Bagru & blue pottery",
        "Amber Fort early, then a morning with block printers in Bagru and a blue pottery studio.",
        [
          m("Early morning", "Amber Fort", "The Mirror Palace before the crowds"),
          m("Late morning", "Block printing in Bagru", "Carve, dye and print with a family of printers"),
          m("Afternoon", "A blue pottery studio", "Quartz-based pottery, painted by hand"),
        ],
        ["amber-fort-courtyard-jaigarh", "A courtyard of Amber Fort"],
      ),
      day("Farewell", "Onward from Jaipur.", [m(undefined, "Departure", "Private transfer onward")]),
    ],
  ),
  tour(
    "jodhpur-unfiltered",
    "The blue city with a small group of travellers: Mehrangarh on its cliff, the indigo lanes below, the old stepwells and the bazaar around the clock tower.",
    [stop("Jodhpur", 3, "The blue city below the fort of Mehrangarh.", ["jodhpur-blue-city-aerial", "The blue city of Jodhpur"])],
    [
      day(
        "Arrival & the clock tower",
        "Meet the group and walk to the bazaar around the clock tower.",
        [m(undefined, "Arrival & welcome", "Meet your host and the group"), m("Evening", "Sardar Market", "Spices, textiles and a famous omelette stall")],
        ["jodhpur-clock-tower", "The clock tower in Jodhpur"],
      ),
      day(
        "Mehrangarh & the blue lanes",
        "The fort in the morning, then down through the blue city to the stepwell.",
        [
          m("Morning", "Mehrangarh Fort", "Palaces, armouries and painted rooms"),
          m("Afternoon", "The blue city on foot", "The indigo lanes of Brahmpuri"),
          m("Sunset", "Toorji ka Jhalra", "The restored stepwell in the evening light"),
        ],
        ["jodhpur-mehrangarh-arches", "Arches in Mehrangarh"],
      ),
      day(
        "Jaswant Thada & Umaid Bhawan",
        "The marble memorial by the lake and the Art Deco palace on the hill.",
        [m("Morning", "Jaswant Thada"), m("Afternoon", "Umaid Bhawan Palace museum"), m("Evening", "A farewell dinner with the group")],
        ["jodhpur-umaid-bhawan", "Umaid Bhawan Palace"],
      ),
      day("Farewell", "Onward from Jodhpur.", [m(undefined, "Departure", "Private transfer onward")]),
    ],
  ),

  /* ---------------- Khajuraho ---------------- */
  tour(
    "stone-and-sculpture",
    "The temple art of Bundelkhand with an art historian: Gwalior's fort and its rock-cut Jain colossi, the cenotaphs of Orchha on the Betwa and the carved temples of Khajuraho.",
    [
      stop("Gwalior", 1, "The hill fort, its painted palace and the Jain sculptures in the rock.", ["gwalior-fort-man-mandir", "The Man Mandir palace at Gwalior Fort"]),
      stop("Orchha", 1, "A medieval capital on the Betwa river.", undefined),
      stop("Khajuraho", 2, "The Chandela temples and their sculpture.", ["khajuraho-kandariya", "The Kandariya Mahadeva temple at Khajuraho"]),
    ],
    [
      day(
        "Gwalior Fort",
        "Arrive in Gwalior and climb to the fort, its painted palace and its temples.",
        [
          m(undefined, "Arrival", "By train from Delhi, met at the station"),
          m("Afternoon", "Gwalior Fort", "The tiled Man Mandir palace, Teli ka Mandir and the Sas-Bahu temples"),
          m("Sunset", "The Jain rock sculptures", "Giant Tirthankaras carved into the cliff"),
        ],
        ["gwalior-jain-rock-sculptures", "Jain sculptures carved into the rock at Gwalior"],
      ),
      day(
        "To Orchha on the Betwa",
        "A drive to Orchha, its palaces and its chhatris by the river.",
        [
          m("Morning", "Drive to Orchha"),
          m("Afternoon", "Jahangir Mahal & Raj Mahal", "Palaces with painted ceilings"),
          m("Evening", "Ram Raja temple aarti", "And the chhatris on the Betwa at sunset"),
        ],
      ),
      day(
        "To Khajuraho",
        "On to Khajuraho, and the Western Group at golden hour.",
        [m("Morning", "Drive to Khajuraho"), m("Afternoon", "The Western Group with your art historian", "Kandariya Mahadeva, Lakshmana and Chitragupta")],
        ["khajuraho-western-group", "The Western Group of temples at Khajuraho"],
      ),
      day(
        "The Eastern & Southern temples",
        "The Jain temples and the quieter southern shrines, and a slow afternoon.",
        [m("Morning", "Parsvanath & the Eastern Group"), m("Afternoon", "Duladeo & Chaturbhuj"), m("Evening", "The light and sound show, where it runs")],
        ["khajuraho-lakshmana", "Sculpture on the Lakshmana temple"],
      ),
      day("Farewell", "Onward from Khajuraho.", [m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),
  tour(
    "khajuraho-dance-festival",
    "The Khajuraho Dance Festival, held each February against the floodlit temples of the Western Group: Bharatanatyam, Kathak, Odissi and more, with temple walks by day.",
    [stop("Khajuraho", 3, "The temples, and India's classical dance performed before them.", ["khajuraho-kandariya", "The Kandariya Mahadeva temple"])],
    [
      day(
        "Arrival & the first performance",
        "Arrive, rest and take your seat for the first evening of dance.",
        [m(undefined, "Arrival", "Private transfer from the airport"), m("Evening", "Festival performances", "Classical dance against the lit temples")],
      ),
      day(
        "The Western Group & a second evening",
        "The temples by day with your guide, and dance again at night.",
        [m("Morning", "The Western Group", "Kandariya Mahadeva, Lakshmana and Vishvanatha"), m("Evening", "Festival performances")],
        ["khajuraho-western-group", "The Western Group of temples"],
      ),
      day(
        "Orchha, or a slow day",
        "A day trip to Orchha, or the Eastern temples, then a final evening of dance.",
        [m("Day", "Orchha add-on", "Palaces and chhatris on the Betwa"), m("Evening", "Festival performances")],
      ),
      day("Farewell", "Onward from Khajuraho.", [m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),
  tour(
    "orchha-river-town",
    "Orchha is a quiet medieval capital on the Betwa: palaces with painted ceilings, a temple where Ram is worshipped as a king, and royal cenotaphs that turn gold at sunset.",
    [stop("Orchha", 2, "A Bundela capital on the river, near Jhansi.")],
    [
      day(
        "Arrival & the chhatris at sunset",
        "Arrive from Jhansi and see the cenotaphs on the river at sunset.",
        [m(undefined, "Arrival", "Met at Jhansi station"), m("Sunset", "The chhatris on the Betwa"), m("Evening", "Ram Raja temple aarti")],
      ),
      day(
        "The palaces of Orchha",
        "Jahangir Mahal, Raj Mahal and the temples in the town.",
        [m("Morning", "Jahangir Mahal & Raj Mahal", "Painted ceilings and rooftop views"), m("Afternoon", "Chaturbhuj & Lakshmi Narayan temples"), m("Sunset", "A walk by the river")],
      ),
      day("Farewell", "Back to Jhansi for your train.", [m(undefined, "Departure", "Private transfer to Jhansi")]),
    ],
  ),

  /* ---------------- Gujarat ---------------- */
  tour(
    "stepwells-and-sun-temples",
    "Gujarat's water architecture and its great Sun Temple: the queen's stepwell at Patan, the Sun Temple of Modhera and the carved galleries of Adalaj, with Ahmedabad as your base.",
    [
      stop("Ahmedabad", 4, "India's first World Heritage City, and base for the stepwells.", ["gujarat-adalaj-balcony", "Carved galleries of the Adalaj stepwell"]),
      stop("Patan & Modhera", 0, "Rani ki Vav and the Sun Temple, by car from Ahmedabad.", ["gujarat-modhera-sun-temple-sunset", "The Modhera Sun Temple at sunset"]),
    ],
    [
      day(
        "Arrival & Adalaj",
        "Arrive in Ahmedabad and see the stepwell at Adalaj in the soft afternoon light.",
        [m(undefined, "Arrival", "Private transfer from the airport"), m("Afternoon", "Adalaj stepwell", "Five storeys of carved galleries going down to the water")],
        ["gujarat-adalaj-stepwell-interior", "Inside the Adalaj stepwell"],
      ),
      day(
        "Modhera & Rani ki Vav",
        "A day out to the Sun Temple and the queen's stepwell at Patan.",
        [
          m("Morning", "Modhera Sun Temple", "The temple and its stepped tank, the Surya Kund"),
          m("Afternoon", "Rani ki Vav, Patan", "A stepwell built as an inverted temple"),
          m("Late afternoon", "Patola weavers", "Double-ikat silk woven in Patan"),
        ],
        ["gujarat-modhera-surya-kund", "The Surya Kund at Modhera"],
      ),
      day(
        "Old Ahmedabad",
        "A heritage walk at dawn through the pols, then Sidi Saiyyed and the Sabarmati Ashram.",
        [m("Dawn", "Heritage walk through the pols"), m("Morning", "Sidi Saiyyed mosque", "The famous carved stone jali"), m("Afternoon", "Sabarmati Ashram")],
      ),
      day(
        "A Gujarati day",
        "A free morning, then a Gujarati thali and the night market at Manek Chowk.",
        [m("Midday", "A Gujarati thali"), m("Evening", "Manek Chowk night market")],
      ),
      day("Farewell", "Onward from Ahmedabad.", [m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),
  tour(
    "the-pols-of-ahmedabad",
    "Ahmedabad's old city, lane by lane: the gated pols with their carved wooden houses, the stone jali of Sidi Saiyyed and Gandhi's ashram on the Sabarmati.",
    [stop("Ahmedabad", 2, "India's first World Heritage City.", ["gujarat-adalaj-balcony", "The Adalaj stepwell near Ahmedabad"])],
    [
      day(
        "Arrival & Manek Chowk",
        "Arrive and spend the evening at the night market.",
        [m(undefined, "Arrival", "Private transfer from the airport"), m("Evening", "Manek Chowk", "Jewellers by day, food stalls by night")],
      ),
      day(
        "The pols at dawn",
        "A heritage walk at dawn through the old city, Sidi Saiyyed and the Sabarmati Ashram.",
        [m("Dawn", "Heritage walk", "Carved havelis, bird feeders and secret passages"), m("Morning", "Sidi Saiyyed mosque"), m("Afternoon", "Sabarmati Ashram")],
      ),
      day("Farewell", "Adalaj on the way to the airport.", [m("Morning", "Adalaj stepwell"), m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),
  tour(
    "kutch-and-the-white-rann",
    "The craft villages of Kutch and the salt desert of the Great Rann: weavers, Ajrakh printers and embroiderers around Bhuj, then nights on the white Rann under the moon, in the season of the Rann Utsav.",
    [
      stop("Bhuj", 3, "The old capital of Kutch, and the craft villages around it.", ["rann-road", "The road across the Rann of Kutch"]),
      stop("The White Rann", 2, "The salt desert, white to the horizon.", ["rann-kutch-camel", "A camel on the White Rann"]),
    ],
    [
      day(
        "Arrival in Bhuj",
        "Arrive and see the old palaces of the Kutch rulers.",
        [m(undefined, "Arrival", "Private transfer from Bhuj airport"), m("Afternoon", "Aina Mahal & Prag Mahal", "The mirror palace and its Italianate neighbour")],
      ),
      day(
        "Ajrakhpur & Bhujodi",
        "The block printers of Ajrakhpur and the weavers of Bhujodi.",
        [m("Morning", "Ajrakh printers", "Natural dyes and wooden blocks"), m("Afternoon", "Bhujodi weavers", "Shawls woven on pit looms")],
      ),
      day(
        "The embroidery villages",
        "A day among the villages of northern Kutch, known for their embroidery and mud-walled bhungas.",
        [m("Day", "Village visits", "Embroiderers, potters and leather workers"), m("Sunset", "Kala Dungar", "The black hill above the Rann")],
      ),
      day(
        "Onto the White Rann",
        "To the edge of the salt desert for sunset and a night under the stars.",
        [m("Afternoon", "Drive to the Rann"), m("Sunset", "The White Rann", "Salt to the horizon as the sky turns pink")],
        ["rann-kutch-camel", "The White Rann of Kutch"],
      ),
      day(
        "A full day on the Rann",
        "The Rann Utsav, the salt flats by moonlight and a slow day in between.",
        [m("Day", "Rann Utsav", "Music, crafts and food in the festival season"), m("Night", "The Rann under the moon")],
      ),
      day("Farewell", "Back to Bhuj for your flight.", [m(undefined, "Departure", "Private transfer to Bhuj airport")]),
    ],
  ),

  /* ---------------- Goa ---------------- */
  tour(
    "churches-of-old-goa",
    "Old Goa was once a capital to rival Lisbon. Its great churches still stand in the jungle by the Mandovi: the Basilica of Bom Jesus, the Se Cathedral and the domed church of St Cajetan.",
    [stop("Panjim", 2, "The Latin quarter of Fontainhas, close to the churches of Old Goa.", ["goa-bom-jesus-basilica", "The Basilica of Bom Jesus in Old Goa"])],
    [
      day(
        "Arrival & Fontainhas",
        "Arrive and walk through the painted houses of the Latin quarter.",
        [m(undefined, "Arrival", "Private transfer from the airport"), m("Evening", "Fontainhas", "Painted houses and the Church of the Immaculate Conception")],
        ["goa-fontainhas-house", "A painted house in Fontainhas"],
      ),
      day(
        "The churches of Old Goa",
        "A day among the great churches with a local historian.",
        [
          m("Morning", "Basilica of Bom Jesus", "The tomb of St Francis Xavier"),
          m("Late morning", "Se Cathedral & St Francis of Assisi"),
          m("Afternoon", "Church of St Cajetan & St Augustine's tower", "A domed church and the ruins of a great tower"),
        ],
        ["goa-rosary-church", "The Church of Our Lady of the Rosary"],
      ),
      day("Farewell", "Fish curry rice and onward.", [m("Midday", "Fish curry rice"), m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),
  tour(
    "fontainhas-and-feni",
    "Goa's Portuguese past with a small group of travellers: the painted houses of Fontainhas, an azulejo studio and long dinners of Goan-Portuguese food.",
    [stop("Panjim", 2, "The old Latin quarter of Fontainhas.", ["goa-fontainhas-house", "A painted house in Fontainhas"])],
    [
      day(
        "Fontainhas on foot",
        "Meet the group and walk the Latin quarter at golden hour.",
        [m(undefined, "Arrival & welcome", "Meet your host and the group"), m("Evening", "Fontainhas walk", "Balcões, tiled names and old bakeries")],
      ),
      day(
        "Azulejos & a Goan-Portuguese dinner",
        "Paint your own tile at an azulejo studio, Old Goa in the afternoon and dinner together.",
        [m("Morning", "An azulejo studio", "Paint a tile in the Portuguese style"), m("Afternoon", "Old Goa", "Bom Jesus and the Se Cathedral"), m("Evening", "Goan-Portuguese dinner")],
        ["goa-bom-jesus-basilica", "The Basilica of Bom Jesus"],
      ),
      day("Farewell", "A last breakfast and onward.", [m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),
  tour(
    "temples-and-spice-farms",
    "Goa's other side: the Hindu temples of Ponda, rebuilt inland when the coast was Portuguese, a spice plantation in the hills and the river island of Divar.",
    [stop("Ponda & the hinterland", 3, "Temples and spice farms in the green hills inland.")],
    [
      day("Arrival", "Arrive and settle into the hinterland.", [m(undefined, "Arrival", "Private transfer from the airport"), m("Evening", "Free")]),
      day(
        "The temples of Ponda",
        "Mangueshi and Shanta Durga, with their lamp towers and painted halls.",
        [m("Morning", "Mangueshi Temple"), m("Late morning", "Shanta Durga Temple"), m("Afternoon", "Spice farm lunch", "A walk through pepper, cardamom and nutmeg, then lunch on banana leaves")],
      ),
      day(
        "Divar island & Old Goa",
        "A ferry to the island of Divar, then the churches of Old Goa.",
        [m("Morning", "Divar island", "Villages and old houses across the river"), m("Afternoon", "Old Goa", "Bom Jesus and the Se Cathedral")],
        ["goa-bom-jesus-basilica", "The Basilica of Bom Jesus"],
      ),
      day("Farewell", "Onward from Goa.", [m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),

  /* ---------------- Ajanta & Ellora ---------------- */
  tour(
    "caves-of-the-deccan",
    "Two of the wonders of Indian art: the painted Buddhist caves of Ajanta and the Kailasa temple at Ellora, carved from the top down out of a single rock, with Daulatabad's fort between them. Ajanta closes on Mondays and Ellora on Tuesdays, so days are set around them.",
    [stop("Aurangabad", 3, "The base for Ajanta, Ellora and Daulatabad.", ["ellora-kailasa", "The Kailasa temple at Ellora"])],
    [
      day(
        "Arrival & Bibi ka Maqbara",
        "Arrive in Aurangabad and see the 'Taj of the Deccan' at sunset.",
        [m(undefined, "Arrival", "Private transfer from the airport or station"), m("Sunset", "Bibi ka Maqbara")],
      ),
      day(
        "The caves of Ajanta",
        "A full day at Ajanta, where Buddhist monks painted the caves over many centuries.",
        [m("Morning", "Drive to Ajanta"), m("Day", "The Ajanta caves with your guide", "The murals of the Jataka tales and the great chaitya halls")],
        ["ajanta-chaitya-facade", "The facade of a chaitya hall at Ajanta"],
      ),
      day(
        "Ellora & Daulatabad",
        "Ellora's Buddhist, Hindu and Jain caves and the Kailasa temple, with Daulatabad Fort on the way.",
        [m("Morning", "Daulatabad Fort", "A hill fort with a spiral tunnel to the top"), m("Afternoon", "Ellora", "The Kailasa temple, and caves of three faiths side by side")],
        ["ellora-kailasa", "The Kailasa temple at Ellora"],
      ),
      day("Farewell", "Paithani weavers on the way, if you wish.", [m("Morning", "Paithani weaving", "Silk saris woven with gold"), m(undefined, "Departure", "Private transfer onward")]),
    ],
  ),
  tour(
    "ellora-and-grishneshwar",
    "Ellora's caves of three faiths and, a short walk away, darshan at Grishneshwar, one of the twelve Jyotirlingas of Shiva.",
    [stop("Aurangabad", 2, "The base for Ellora and Grishneshwar.", ["ellora-kailasa", "The Kailasa temple at Ellora"])],
    [
      day("Arrival & Bibi ka Maqbara", "Arrive and see the Maqbara at sunset.", [m(undefined, "Arrival", "Private transfer from the airport or station"), m("Sunset", "Bibi ka Maqbara")]),
      day(
        "Grishneshwar & Ellora",
        "Darshan at Grishneshwar in the morning, then the caves of Ellora.",
        [m("Morning", "Grishneshwar Jyotirlinga", "Darshan at the temple"), m("Afternoon", "Ellora", "The Kailasa temple and the Buddhist and Jain caves")],
        ["ellora-kailasa", "The Kailasa temple"],
      ),
      day("Farewell", "Onward from Aurangabad.", [m(undefined, "Departure", "Private transfer onward")]),
    ],
  ),
  tour(
    "domes-of-the-deccan",
    "From the rock-cut temples of Ellora to the great domes of the Deccan sultans: the fort and madrasa of Bidar, and Bijapur's Gol Gumbaz, whose whispering gallery carries a voice across the dome.",
    [
      stop("Aurangabad", 2, "Ellora and the Maqbara.", ["ellora-kailasa", "The Kailasa temple at Ellora"]),
      stop("Bidar", 2, "A sultanate capital with a great fort and its own craft of Bidriware."),
      stop("Bijapur", 2, "Gol Gumbaz and the tombs of the Adil Shahi kings."),
    ],
    [
      day("Arrival & Bibi ka Maqbara", "Arrive in Aurangabad.", [m(undefined, "Arrival", "Private transfer"), m("Sunset", "Bibi ka Maqbara")]),
      day("Ellora", "A full day at Ellora and Daulatabad.", [m("Morning", "Daulatabad Fort"), m("Afternoon", "Ellora & the Kailasa temple")], ["ellora-kailasa", "The Kailasa temple"]),
      day("A long drive to Bidar", "A long drive across the Deccan plateau.", [m("Day", "Drive to Bidar", "Through farmland, with stops on the way")]),
      day(
        "Bidar Fort & Bidriware",
        "The fort, the madrasa of Mahmud Gawan and a Bidriware workshop.",
        [m("Morning", "Bidar Fort"), m("Midday", "Mahmud Gawan Madrasa"), m("Afternoon", "A Bidriware workshop", "Silver inlaid into darkened metal")],
      ),
      day(
        "To Bijapur & Gol Gumbaz",
        "On to Bijapur and its great dome.",
        [m("Morning", "Drive to Bijapur"), m("Afternoon", "Gol Gumbaz", "The whispering gallery under one of the largest domes in the world")],
      ),
      day("Ibrahim Rauza", "Bijapur's most beautiful tomb, and the old city.", [m("Morning", "Ibrahim Rauza"), m("Afternoon", "The old city & Jama Masjid")]),
      day("Farewell", "Onward from Bijapur.", [m(undefined, "Departure", "Private transfer onward")]),
    ],
  ),
];
