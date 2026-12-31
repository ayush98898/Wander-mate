import { day, m, stop, tour } from "@/lib/tours/types";

export const worldTours = [
  /* ---------------- Istanbul & Türkiye ---------------- */
  tour(
    "city-on-two-continents",
    "Istanbul across its empires: Hagia Sophia and the Blue Mosque, the courts of the Topkapi Palace, the Grand Bazaar with a dealer who knows it, and an evening boat on the Bosphorus between Europe and Asia.",
    [stop("Istanbul", 4, "Byzantine Constantinople and Ottoman Istanbul, on two continents.", ["hagia-sophia-aerial", "Hagia Sophia from above"])],
    [
      day("Arrival & the Bosphorus", "Arrive and take an evening boat along the Bosphorus.", [m(undefined, "Arrival", "Private transfer from the airport"), m("Evening", "The Bosphorus by boat", "Palaces, fortresses and the bridges between continents")]),
      day(
        "Hagia Sophia & the Blue Mosque",
        "The great church-turned-mosque, the Blue Mosque and the Basilica Cistern.",
        [m("Morning", "Hagia Sophia", "Fourteen centuries under one dome"), m("Midday", "The Blue Mosque", "Visits between the prayer times"), m("Afternoon", "Basilica Cistern")],
        ["blue-mosque-interior", "Tiles and domes inside the Blue Mosque"],
      ),
      day("Topkapi & the Grand Bazaar", "The palace of the sultans, then the bazaar with a dealer.", [m("Morning", "Topkapi Palace", "The harem, the treasury and views over the water; closed on Tuesdays"), m("Afternoon", "The Grand Bazaar with a dealer", "Carpets, ceramics and the stories behind them")]),
      day("Süleymaniye & a hammam", "Sinan's great mosque, the Spice Bazaar and a historic hammam.", [m("Morning", "Süleymaniye Mosque"), m("Midday", "The Spice Bazaar"), m("Afternoon", "A historic hammam")], ["suleymaniye-mosque", "The Süleymaniye Mosque"]),
      day("Farewell", "Onward from Istanbul.", [m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),
  tour(
    "the-rumi-trail",
    "In the footsteps of Rumi: Istanbul, then Konya, the city of the Mevlevi order, for the Mevlana Museum and a sema of the whirling dervishes, and on to the painted cave churches of Cappadocia.",
    [
      stop("Istanbul", 2, "The city of empires.", ["hagia-sophia-aerial", "Hagia Sophia"]),
      stop("Konya", 1, "Rumi's city and the home of the whirling dervishes."),
      stop("Cappadocia", 3, "Fairy chimneys, cave churches and balloons at dawn.", ["cappadocia-balloons-valley", "Balloons over a Cappadocian valley"]),
    ],
    [
      day("Arrival & the Bosphorus", "Arrive in Istanbul and take an evening boat on the Bosphorus.", [m(undefined, "Arrival", "Private transfer"), m("Evening", "The Bosphorus")]),
      day("Hagia Sophia & Topkapi", "The great dome and the palace of the sultans.", [m("Morning", "Hagia Sophia & the Blue Mosque"), m("Afternoon", "Topkapi Palace")], ["blue-mosque-interior", "The Blue Mosque"]),
      day("To Konya & the sema", "A short flight to Konya, the Mevlana Museum and a sema ceremony.", [m("Morning", "Fly to Konya"), m("Afternoon", "The Mevlana Museum", "Rumi's tomb under its green tiled dome"), m("Evening", "A sema ceremony", "The whirling dervishes, on the evenings it is held")]),
      day("Across the steppe to Cappadocia", "A drive across Anatolia, stopping at a Seljuk caravanserai.", [m("Day", "Sultanhanı caravanserai"), m("Evening", "Arrive in Cappadocia")], ["cappadocia-fairy-chimneys-snow", "Fairy chimneys in Cappadocia"]),
      day("Göreme & the cave churches", "The painted rock churches of the Göreme Open-Air Museum.", [m("Morning", "Göreme Open-Air Museum"), m("Afternoon", "A valley walk")], ["cappadocia-rock-cut-church", "A rock-cut church in Cappadocia"]),
      day("Balloons at dawn & an underground city", "A balloon flight at sunrise, weather permitting, then Derinkuyu.", [m("Sunrise", "Balloon flight"), m("Afternoon", "Derinkuyu underground city")], ["cappadocia-balloons-snow", "Balloons over Cappadocia"]),
      day("Farewell", "Onward from Cappadocia.", [m(undefined, "Departure", "Private transfer to Kayseri or Nevşehir airport")]),
    ],
  ),
  tour(
    "cappadocia-at-dawn",
    "Cappadocia's valleys of fairy chimneys: a balloon flight at sunrise, the frescoed rock churches of Göreme and a city carved deep underground.",
    [stop("Cappadocia", 3, "Volcanic valleys of rock chimneys and cave houses.", ["cappadocia-balloons-valley", "Balloons over the valleys of Cappadocia"])],
    [
      day("Arrival & Uçhisar", "Arrive and watch the sunset from Uçhisar castle.", [m(undefined, "Arrival", "Private transfer from the airport"), m("Sunset", "Uçhisar castle")]),
      day("Balloons & Göreme", "A balloon at sunrise, then the rock churches.", [m("Sunrise", "Balloon flight", "Weather permitting"), m("Afternoon", "Göreme Open-Air Museum")], ["cappadocia-rock-cut-church", "A rock-cut church"]),
      day("An underground city & the valleys", "Derinkuyu, then a walk through Love and Rose valleys.", [m("Morning", "Derinkuyu underground city"), m("Sunset", "Rose valley walk")], ["cappadocia-fairy-chimneys-snow", "Fairy chimneys"]),
      day("Farewell", "Onward from Cappadocia.", [m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),

  /* ---------------- Jordan ---------------- */
  tour(
    "petra-by-night",
    "Petra at every hour: the Siq at first light to reach the Treasury before anyone else, the climb to the Monastery, and Petra by Night, when the Siq and the Treasury are lit by candles.",
    [
      stop("Amman", 1, "The capital, on arrival."),
      stop("Petra", 3, "The rose-red city of the Nabataeans.", ["petra-treasury", "The Treasury at Petra"]),
    ],
    [
      day("Arrival in Amman", "Arrive and see the Citadel at sunset.", [m(undefined, "Arrival", "Private transfer from the airport"), m("Sunset", "Amman Citadel")]),
      day("Down the King's Highway to Petra", "South to Petra, with Little Petra on the way.", [m("Day", "The King's Highway"), m("Afternoon", "Little Petra", "Siq al-Barid, a smaller sister to Petra")]),
      day("The Siq at first light", "Petra from opening time, and Petra by Night.", [m("First light", "The Siq & Al-Khazneh", "The Treasury before the crowds"), m("Day", "The Street of Facades & the Royal Tombs"), m("Night", "Petra by Night", "Candles in the Siq, on the evenings it runs")], ["petra-by-night", "Petra by Night"]),
      day("The Monastery", "The climb to Ad-Deir, the Monastery.", [m("Morning", "Ad-Deir", "Some 800 steps up to the Monastery"), m("Evening", "A Bedouin dinner")], ["petra-monastery", "The Monastery at Petra"]),
      day("Farewell", "Back to Amman for your flight.", [m(undefined, "Departure", "Private transfer to Amman airport")]),
    ],
  ),
  tour(
    "stars-over-wadi-rum",
    "The red desert of Wadi Rum: jeep and camel through the sandstone mountains, nights in a Bedouin camp and some of the darkest skies you will ever see.",
    [stop("Wadi Rum", 3, "A desert of red sand and sandstone mountains.", ["wadi-rum-golden-hour", "Wadi Rum at golden hour"])],
    [
      day("Arrival in the desert", "Arrive and settle into a desert camp.", [m(undefined, "Arrival", "Private transfer from Aqaba"), m("Sunset", "A desert viewpoint"), m("Night", "A Bedouin dinner", "Zarb, cooked under the sand")], ["wadi-rum-dome-camp", "A camp in Wadi Rum"]),
      day("The desert by jeep", "A day by jeep through the canyons and arches.", [m("Day", "Desert by jeep", "Lawrence's Spring, Khazali canyon and the Burdah arch"), m("Night", "Stargazing")], ["wadi-rum-campfire-bedouin", "A Bedouin campfire in Wadi Rum"]),
      day("By camel", "A camel trek across the sands and a slow afternoon.", [m("Morning", "Camel trek"), m("Afternoon", "Rest in camp")]),
      day("Farewell", "Onward from Wadi Rum.", [m(undefined, "Departure", "Private transfer to Aqaba or Petra")]),
    ],
  ),
  tour(
    "jerash-and-the-jordan-valley",
    "Jordan from north to south: Roman Jerash, the view from Mount Nebo, the Madaba mosaic map, a night by the Dead Sea, then Petra and the desert of Wadi Rum.",
    [
      stop("Amman", 2, "The capital, and base for Jerash."),
      stop("The Dead Sea", 1, "The lowest point on earth.", undefined),
      stop("Petra", 2, "The rose-red city.", ["petra-treasury-below", "The Treasury at Petra"]),
      stop("Wadi Rum", 1, "The red desert.", ["wadi-rum-golden-hour", "Wadi Rum"]),
    ],
    [
      day("Arrival in Amman", "Arrive and see the Citadel.", [m(undefined, "Arrival", "Private transfer"), m("Sunset", "Amman Citadel")]),
      day("Jerash & Ajloun", "The Roman city of Jerash and the castle of Ajloun.", [m("Morning", "Jerash", "Colonnaded streets, theatres and the Oval Plaza"), m("Afternoon", "Ajloun castle")]),
      day("Madaba, Mount Nebo & the Dead Sea", "The mosaic map, the view from Nebo and a float in the Dead Sea.", [m("Morning", "Madaba mosaic map"), m("Midday", "Mount Nebo"), m("Afternoon", "The Dead Sea")]),
      day("To Petra", "South to Petra.", [m("Day", "Drive to Petra"), m("Evening", "Petra by Night, if it runs")], ["petra-by-night", "Petra by Night"]),
      day("Petra", "The Siq at first light and the Monastery.", [m("First light", "The Siq & the Treasury"), m("Afternoon", "The Monastery")], ["petra-monastery", "The Monastery at Petra"]),
      day("Wadi Rum", "Into the desert by jeep and a night in camp.", [m("Afternoon", "Desert by jeep"), m("Night", "Bedouin dinner & stargazing")], ["wadi-rum-campfire-bedouin", "A campfire in Wadi Rum"]),
      day("Farewell", "To Aqaba or Amman for your flight.", [m(undefined, "Departure", "Private transfer")]),
    ],
  ),

  /* ---------------- Egypt ---------------- */
  tour(
    "pyramids-and-old-cairo",
    "Cairo's three ages: the pyramids of Giza at opening time, the treasures of the Grand Egyptian Museum, and the mosques, madrasas and bazaar of Islamic Cairo.",
    [stop("Cairo", 3, "The pyramids, the museum and the medieval city.", ["giza-sunset", "The pyramids of Giza at sunset"])],
    [
      day("Arrival & Islamic Cairo", "Arrive and walk Al-Muizz street to Khan el-Khalili at dusk.", [m(undefined, "Arrival", "Private transfer from the airport"), m("Evening", "Al-Muizz & Khan el-Khalili", "Mosques, madrasas and the old bazaar")]),
      day("Giza at opening", "The pyramids and the Sphinx as the gates open, then Saqqara.", [m("Early morning", "The pyramids of Giza & the Sphinx"), m("Afternoon", "Saqqara", "The step pyramid of Djoser")], ["giza-sunset", "The pyramids of Giza"]),
      day("The Grand Egyptian Museum", "A day with the treasures of Tutankhamun and the pharaohs.", [m("Day", "Grand Egyptian Museum", "With an Egyptologist"), m("Evening", "Koshari in Cairo")], ["gem-obelisk", "The obelisk at the Grand Egyptian Museum"]),
      day("Farewell", "Coptic Cairo, then onward.", [m("Morning", "Coptic Cairo"), m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),
  tour(
    "the-nile-by-dahabiya",
    "The Nile from Luxor to Aswan on a dahabiya, a traditional sailing boat with a handful of cabins: Karnak and the Valley of the Kings, then Edfu and Kom Ombo, moored where the big ships cannot.",
    [
      stop("Luxor", 2, "Karnak, Luxor temple and the Valley of the Kings.", ["karnak-hypostyle", "The hypostyle hall at Karnak"]),
      stop("A dahabiya on the Nile", 3, "A sailing boat between Luxor and Aswan.", ["luxor-balloons-memnon", "Balloons over the west bank at Luxor"]),
      stop("Aswan", 1, "Philae and the granite islands of the cataract."),
    ],
    [
      day("Arrival & Luxor temple", "Arrive in Luxor and see the temple lit at night.", [m(undefined, "Arrival", "Private transfer"), m("Evening", "Luxor temple", "The avenue of sphinxes lit at night")], ["luxor-temple-pylon", "The pylon of Luxor temple"]),
      day("Karnak & the West Bank", "Karnak in the morning, the Valley of the Kings in the afternoon.", [m("Morning", "Karnak", "The great hypostyle hall"), m("Afternoon", "Valley of the Kings & Hatshepsut's temple")], ["karnak-hypostyle", "Karnak"]),
      day("Board the dahabiya", "Sail south, with Esna's temple on the way.", [m("Morning", "Board at Esna"), m("Afternoon", "Esna temple"), m("Evening", "Moored on a quiet bank")]),
      day("Edfu", "The temple of Horus at Edfu.", [m("Morning", "Edfu", "The best-preserved temple in Egypt"), m("Afternoon", "Sailing south")]),
      day("Kom Ombo & Gebel el-Silsila", "The double temple and the ancient quarries.", [m("Morning", "Gebel el-Silsila"), m("Afternoon", "Kom Ombo", "A temple to two gods")]),
      day("Aswan & a felucca", "Arrive in Aswan, Philae and a felucca at sunset.", [m("Morning", "Philae temple"), m("Sunset", "Felucca on the Nile")]),
      day("Farewell", "Onward from Aswan.", [m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),
  tour(
    "abu-simbel-at-sunrise",
    "Egypt from end to end: Cairo and the pyramids, the temples of Luxor, Aswan on the cataract, and Ramesses II's great temples at Abu Simbel, seen at sunrise after a night on the shore of Lake Nasser.",
    [
      stop("Cairo", 3, "The pyramids and the Grand Egyptian Museum.", ["giza-sunset", "The pyramids of Giza"]),
      stop("Luxor", 2, "Karnak and the Valley of the Kings.", ["karnak-hypostyle", "Karnak"]),
      stop("Aswan", 2, "Philae and the Nile at the cataract."),
      stop("Abu Simbel", 1, "Ramesses II's temples above Lake Nasser.", ["abu-simbel-ramesses-colossi", "The colossi of Ramesses II at Abu Simbel"]),
    ],
    [
      day("Arrival in Cairo", "Arrive and walk to Khan el-Khalili.", [m(undefined, "Arrival", "Private transfer"), m("Evening", "Khan el-Khalili")]),
      day("Giza", "The pyramids at opening and Saqqara.", [m("Early morning", "The pyramids & the Sphinx"), m("Afternoon", "Saqqara")], ["giza-sunset", "Giza"]),
      day("The Grand Egyptian Museum", "A day with the treasures of the pharaohs.", [m("Day", "Grand Egyptian Museum")], ["gem-obelisk", "The Grand Egyptian Museum"]),
      day("To Luxor", "Fly to Luxor and see Karnak.", [m("Morning", "Fly to Luxor"), m("Afternoon", "Karnak"), m("Evening", "Luxor temple at night")], ["luxor-temple-pylon", "Luxor temple"]),
      day("The West Bank", "The Valley of the Kings and Hatshepsut's temple.", [m("Dawn", "Balloon over the West Bank, if you wish"), m("Morning", "Valley of the Kings"), m("Afternoon", "Hatshepsut's temple")], ["luxor-balloons-memnon", "Balloons over the West Bank"]),
      day("To Aswan", "South to Aswan by road, with Edfu and Kom Ombo on the way.", [m("Day", "Edfu & Kom Ombo"), m("Evening", "Aswan")]),
      day("Philae & a felucca", "The island temple of Philae and a felucca at sunset.", [m("Morning", "Philae"), m("Sunset", "Felucca on the Nile")]),
      day("To Abu Simbel", "To Abu Simbel and a night by Lake Nasser.", [m("Afternoon", "Drive or fly to Abu Simbel"), m("Evening", "The sound and light show, where it runs")], ["abu-simbel-statues-sky", "The statues of Abu Simbel"]),
      day("Abu Simbel at sunrise & farewell", "The temples at sunrise, then onward.", [m("Sunrise", "The Great Temple of Ramesses II", "The first light on the colossi"), m(undefined, "Departure", "Fly onward via Aswan or Cairo")], ["abu-simbel-great-temple-palm", "The Great Temple at Abu Simbel"]),
    ],
  ),

  /* ---------------- Morocco ---------------- */
  tour(
    "inside-the-medina-of-fes",
    "Fes el-Bali, the largest car-free medina in the world: its madrasas, the Chouara tannery, the Qarawiyyin and the riads behind plain doors, with a guide who grew up in its lanes.",
    [stop("Fes", 3, "The old medina of Fes el-Bali.", ["fes-panorama", "The medina of Fes from above"])],
    [
      day("Arrival & the Merenid tombs", "Arrive at your riad and watch the sun set over the medina.", [m(undefined, "Arrival", "Private transfer from Fes airport"), m("Sunset", "The Merenid tombs", "The whole medina below you")]),
      day(
        "The heart of the medina",
        "Through Bab Bou Jeloud to the madrasas, the Qarawiyyin and the tannery.",
        [m("Morning", "Bou Inania Madrasa", "Carved cedar, stucco and zellige"), m("Midday", "Al-Qarawiyyin & Al-Attarine", "The ancient university, seen from its doors"), m("Afternoon", "Chouara Tannery", "The dye pits from a terrace above")],
        ["fes-tannery", "The Chouara tannery in Fes"],
      ),
      day("Zellige & cooking in a riad", "A zellige workshop in the potters' quarter, then a cooking lesson.", [m("Morning", "A zellige workshop", "Tiles cut and set by hand"), m("Afternoon", "Cooking in a riad", "Tagine, pastilla and the spice market")], ["bab-bou-jeloud", "Bab Bou Jeloud, the blue gate of Fes"]),
      day("Farewell", "Onward from Fes.", [m(undefined, "Departure", "Private transfer")]),
    ],
  ),
  tour(
    "imperial-cities",
    "Morocco's four imperial cities: Fes, Meknes with Roman Volubilis nearby, the capital Rabat, and Marrakech with the square of Jemaa el-Fnaa.",
    [
      stop("Fes", 3, "The medina, and day trips to Meknes and Volubilis.", ["fes-panorama", "The medina of Fes"]),
      stop("Rabat", 1, "The capital on the Atlantic."),
      stop("Marrakech", 3, "The red city below the Atlas."),
    ],
    [
      day("Arrival in Fes", "Arrive and watch the sunset from the Merenid tombs.", [m(undefined, "Arrival", "Private transfer"), m("Sunset", "The Merenid tombs")]),
      day("The medina of Fes", "The madrasas, the Qarawiyyin and the tannery.", [m("Morning", "Bou Inania Madrasa"), m("Afternoon", "Chouara Tannery")], ["fes-tannery", "The tannery in Fes"]),
      day("Volubilis & Meknes", "The Roman city of Volubilis and Moulay Ismail's Meknes.", [m("Morning", "Volubilis", "Mosaics and the triumphal arch"), m("Afternoon", "Meknes", "Bab Mansour and the royal granaries")]),
      day("To Rabat", "To the capital: the Kasbah of the Udayas and the Hassan Tower.", [m("Day", "Drive to Rabat"), m("Afternoon", "Kasbah of the Udayas & the Hassan Tower")]),
      day("To Marrakech", "South to Marrakech and Jemaa el-Fnaa at dusk.", [m("Day", "Train or drive to Marrakech"), m("Evening", "Jemaa el-Fnaa", "Storytellers, musicians and food stalls")]),
      day("Marrakech", "The Bahia Palace, the Ben Youssef madrasa and the souks.", [m("Morning", "Bahia Palace"), m("Afternoon", "Ben Youssef & the souks")]),
      day("Majorelle & a slow afternoon", "The Majorelle garden, then a hammam.", [m("Morning", "Jardin Majorelle"), m("Afternoon", "A hammam")]),
      day("Farewell", "Onward from Marrakech.", [m(undefined, "Departure", "Private transfer")]),
    ],
  ),
  tour(
    "over-the-atlas-to-the-sahara",
    "From Marrakech over the High Atlas to the kasbahs of the south, the Todra Gorge and a night in a camp among the dunes of Erg Chebbi, ending in Fes.",
    [
      stop("Marrakech", 1, "The red city."),
      stop("Aït Benhaddou", 1, "A fortified village of earth below the Atlas.", ["ait-benhaddou-reflection", "Aït Benhaddou reflected in the river"]),
      stop("Todra Gorge", 1, "A canyon of red rock."),
      stop("Erg Chebbi", 1, "A camp among the dunes of Merzouga.", ["sahara-camp-night", "A desert camp at night in the Sahara"]),
      stop("Midelt", 1, "A night in the Middle Atlas."),
      stop("Fes", 1, "The old medina.", ["fes-panorama", "Fes"]),
    ],
    [
      day("Arrival in Marrakech", "Arrive and walk to Jemaa el-Fnaa.", [m(undefined, "Arrival", "Private transfer"), m("Evening", "Jemaa el-Fnaa")]),
      day("Over the Tizi n'Tichka", "Over the High Atlas pass to Aït Benhaddou.", [m("Day", "Tizi n'Tichka pass"), m("Afternoon", "Aït Benhaddou")], ["ait-benhaddou-reflection", "Aït Benhaddou"]),
      day("The road of kasbahs", "Through Ouarzazate and the Dades valley to the Todra Gorge.", [m("Day", "The Dades valley"), m("Afternoon", "Todra Gorge")]),
      day("To the dunes", "To Merzouga, and by camel into Erg Chebbi for the night.", [m("Afternoon", "Camel into the dunes"), m("Night", "Desert camp", "Dinner, drums and stars")], ["merzouga-caravan-sunset", "A camel caravan in the dunes at sunset"]),
      day("Sunrise & the Middle Atlas", "Sunrise on the dunes, then north to Midelt.", [m("Sunrise", "On the dunes"), m("Day", "Drive to Midelt")]),
      day("To Fes", "Through cedar forests to Fes.", [m("Day", "The Middle Atlas cedars"), m("Evening", "Arrive in Fes")]),
      day("Farewell", "Onward from Fes.", [m(undefined, "Departure", "Private transfer")]),
    ],
  ),

  /* ---------------- Peru ---------------- */
  tour(
    "machu-picchu-unhurried",
    "Machu Picchu without the rush: the Sacred Valley first, at a gentler altitude, then two visits to the citadel, and Cusco's Inca walls and colonial churches to finish.",
    [
      stop("Sacred Valley", 2, "Pisac and Ollantaytambo, lower than Cusco.", ["machu-picchu-terraces", "Inca terraces"]),
      stop("Aguas Calientes", 1, "The town below Machu Picchu.", ["machu-picchu-huayna", "Machu Picchu and Huayna Picchu"]),
      stop("Cusco", 2, "The Inca capital.", ["cusco-rooftops-flags", "The rooftops of Cusco"]),
    ],
    [
      day("Arrival in the Sacred Valley", "Fly into Cusco and go straight down to the valley to rest.", [m(undefined, "Arrival", "Private transfer from Cusco airport"), m("Afternoon", "Rest", "A gentle start at altitude")]),
      day("Pisac & Ollantaytambo", "The terraces of Pisac and the fortress of Ollantaytambo.", [m("Morning", "Pisac", "Terraces and the market"), m("Afternoon", "Ollantaytambo", "An Inca town still lived in")]),
      day("To Machu Picchu", "The train along the Urubamba and a first afternoon visit.", [m("Morning", "Train to Aguas Calientes"), m("Afternoon", "Machu Picchu, first visit")], ["machu-picchu-cloud", "Machu Picchu in cloud"]),
      day("Machu Picchu at dawn & to Cusco", "A second visit at opening, then back to Cusco.", [m("Dawn", "Machu Picchu, second visit"), m("Afternoon", "Train back to Cusco")], ["machu-picchu-huayna", "Machu Picchu"]),
      day("Cusco", "Qorikancha, the cathedral and Sacsayhuamán.", [m("Morning", "Qorikancha", "The Inca sun temple under a Dominican church"), m("Afternoon", "Sacsayhuamán")], ["cusco-cathedral-facade", "The cathedral of Cusco"]),
      day("Farewell", "Onward from Cusco.", [m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),
  tour(
    "inti-raymi",
    "Inti Raymi, the Inca festival of the sun, staged each 24 June at Qorikancha, the Plaza de Armas and the great walls of Sacsayhuamán, with time in the Sacred Valley first to adjust to the altitude.",
    [
      stop("Sacred Valley", 2, "A gentle start at altitude.", ["machu-picchu-terraces", "Inca terraces"]),
      stop("Cusco", 3, "The Inca capital, at the festival of the sun.", ["cusco-pachacuti-statue", "The statue of Pachacuti in Cusco"]),
    ],
    [
      day("Arrival in the Sacred Valley", "Fly into Cusco and rest in the valley.", [m(undefined, "Arrival", "Private transfer"), m("Afternoon", "Rest")]),
      day("Pisac & Ollantaytambo", "The Inca sites of the valley.", [m("Morning", "Pisac"), m("Afternoon", "Ollantaytambo")]),
      day("Cusco in festival week", "Up to Cusco as the city fills for the festival.", [m("Morning", "Drive to Cusco"), m("Afternoon", "Qorikancha & the cathedral")], ["cusco-cathedral-facade", "Cusco cathedral"]),
      day("Inti Raymi", "The ceremony at Qorikancha, the Plaza de Armas and Sacsayhuamán.", [m("Morning", "Qorikancha & the Plaza de Armas"), m("Afternoon", "Sacsayhuamán", "The main ceremony, from seats we arrange")], ["cusco-rooftops-flags", "Flags over Cusco"]),
      day("A slow day in Cusco", "San Blas, the markets and rest.", [m("Morning", "San Blas"), m("Afternoon", "San Pedro market")]),
      day("Farewell", "Onward from Cusco.", [m(undefined, "Departure", "Private transfer")]),
    ],
  ),
  tour(
    "weavers-of-the-andes",
    "The Quechua weaving villages of the Sacred Valley: a day with the weavers of Chinchero, the circular terraces of Moray, the salt pans of Maras and the valley's markets.",
    [
      stop("Sacred Valley", 3, "Weaving villages, terraces and markets.", ["machu-picchu-terraces", "Inca terraces"]),
      stop("Cusco", 1, "The Inca capital.", ["cusco-rooftops-flags", "Cusco"]),
    ],
    [
      day("Arrival in the Sacred Valley", "Fly into Cusco and rest in the valley.", [m(undefined, "Arrival", "Private transfer"), m("Afternoon", "Rest")]),
      day("Chinchero weavers", "A day with a weaving cooperative in Chinchero.", [m("Morning", "Chinchero", "Spinning, natural dyes and the backstrap loom"), m("Afternoon", "Pachamanca", "A meal cooked in the earth")]),
      day("Moray & Maras", "The terraces of Moray and the salt pans of Maras.", [m("Morning", "Moray", "Circular Inca terraces"), m("Afternoon", "Maras salt pans")]),
      day("Pisac market & to Cusco", "The market at Pisac, then Cusco.", [m("Morning", "Pisac market"), m("Afternoon", "Drive to Cusco")]),
      day("Farewell", "Onward from Cusco.", [m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),

  /* ---------------- Greece ---------------- */
  tour(
    "classical-greece",
    "The great sites of ancient Greece: the Acropolis of Athens, Mycenae and the theatre of Epidaurus, the birthplace of the games at Olympia and the oracle of Delphi on its mountainside.",
    [
      stop("Athens", 2, "The Acropolis and its museum.", ["parthenon-blue-sky", "The Parthenon"]),
      stop("Nafplio", 1, "A Venetian harbour town, near Mycenae and Epidaurus."),
      stop("Olympia", 1, "The sanctuary of Zeus and the first Olympic stadium."),
      stop("Delphi", 1, "The oracle, high on Mount Parnassus."),
      stop("Athens", 1, "A last night in Athens."),
    ],
    [
      day("Arrival in Athens", "Arrive and walk the Plaka at dusk.", [m(undefined, "Arrival", "Private transfer"), m("Evening", "A taverna evening in the Plaka")], ["acropolis-night-aerial", "The Acropolis at night"]),
      day("The Acropolis", "The Acropolis at opening and its museum.", [m("Early morning", "The Acropolis at opening"), m("Afternoon", "Acropolis Museum")], ["erechtheion-caryatids", "The Caryatids of the Erechtheion"]),
      day("Mycenae & Epidaurus", "The citadel of Agamemnon and the great theatre.", [m("Morning", "Mycenae", "The Lion Gate"), m("Afternoon", "Epidaurus", "The theatre and its acoustics")]),
      day("To Olympia", "Across the Peloponnese to Olympia.", [m("Day", "Drive to Olympia"), m("Afternoon", "Ancient Olympia", "The stadium and the temple of Zeus")]),
      day("To Delphi", "Over the Rio bridge to Delphi.", [m("Day", "Drive to Delphi"), m("Sunset", "The valley below Delphi")]),
      day("Delphi & back to Athens", "The sanctuary of Apollo, then Athens.", [m("Morning", "Delphi", "The temple of Apollo, the theatre and the museum"), m("Afternoon", "Back to Athens")]),
      day("Farewell", "Onward from Athens.", [m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),
  tour(
    "monasteries-of-meteora",
    "The monasteries of Meteora, built by Byzantine monks on the tops of sandstone pillars: the Great Meteoron, Varlaam and Roussanou, and sunset over the rocks. Each monastery closes on its own day of the week, so the days are set around them.",
    [stop("Kalambaka", 3, "The town at the foot of the Meteora rocks.", ["meteora-roussanou", "Roussanou monastery at Meteora"])],
    [
      day("Arrival & sunset over the rocks", "Arrive by train from Athens and watch the sun set over Meteora.", [m(undefined, "Arrival", "Met at Kalambaka station"), m("Sunset", "Sunset over the rocks")], ["meteora-valley-kastraki", "The Meteora rocks above Kastraki"]),
      day("The Great Meteoron & Varlaam", "The two largest monasteries.", [m("Morning", "Great Meteoron"), m("Afternoon", "Varlaam")], ["meteora-varlaam", "Varlaam monastery"]),
      day("Roussanou & the old paths", "Roussanou and St Stephen, and the monks' footpaths between the rocks.", [m("Morning", "Roussanou & St Stephen"), m("Afternoon", "A walk on the old paths")], ["meteora-monastery-rock-haze", "A monastery on its rock in the haze"]),
      day("Farewell", "Back to Athens.", [m(undefined, "Departure", "Train or private transfer to Athens")]),
    ],
  ),
  tour(
    "athens-in-depth",
    "Athens beyond a single day: the Acropolis at opening, the Ancient Agora where Socrates walked, the Acropolis Museum, the National Archaeological Museum and sunset at Cape Sounion.",
    [stop("Athens", 3, "The ancient city and the modern one around it.", ["acropolis-sunset", "The Acropolis at sunset"])],
    [
      day("Arrival & the Plaka", "Arrive and walk the Plaka and Anafiotika.", [m(undefined, "Arrival", "Private transfer"), m("Evening", "A taverna evening")], ["acropolis-night-aerial", "The Acropolis at night"]),
      day("The Acropolis & the Agora", "The Acropolis at opening, then the Agora.", [m("Early morning", "The Acropolis"), m("Afternoon", "Ancient Agora", "The Stoa of Attalos and the temple of Hephaestus")], ["parthenon-blue-sky", "The Parthenon"]),
      day("The museums & Cape Sounion", "The Acropolis Museum, the National Archaeological Museum and sunset at Sounion.", [m("Morning", "Acropolis Museum"), m("Midday", "National Archaeological Museum"), m("Sunset", "Temple of Poseidon, Cape Sounion")]),
      day("Farewell", "Onward from Athens.", [m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),

  /* ---------------- Italy ---------------- */
  tour(
    "rome-in-depth",
    "Rome without the queues: the Colosseum and the Forum with an archaeologist, the Vatican Museums and the Sistine Chapel early, the Pantheon and the piazzas, and an evening of pasta in Trastevere.",
    [stop("Rome", 4, "Ancient Rome, papal Rome and the city of piazzas.", ["colosseum-aerial", "The Colosseum from above"])],
    [
      day("Arrival & the piazzas", "Arrive and walk to the Pantheon, Piazza Navona and the Trevi Fountain.", [m(undefined, "Arrival", "Private transfer"), m("Evening", "Pantheon, Navona & Trevi")]),
      day("The Colosseum & the Forum", "Ancient Rome with an archaeologist.", [m("Morning", "The Colosseum"), m("Afternoon", "The Roman Forum & the Palatine")], ["roman-forum-view", "The Roman Forum"]),
      day("The Vatican", "The Vatican Museums and the Sistine Chapel early, then St Peter's.", [m("Early morning", "Vatican Museums & the Sistine Chapel"), m("Afternoon", "St Peter's Basilica")], ["vatican-spiral-staircase", "The spiral staircase of the Vatican Museums"]),
      day("Borghese & Trastevere", "The Borghese Gallery, then an evening in Trastevere.", [m("Morning", "Borghese Gallery", "Bernini and Caravaggio"), m("Evening", "Pasta in Trastevere")], ["vatican-st-peters-dome-sunset", "The dome of St Peter's at sunset"]),
      day("Farewell", "Onward from Rome.", [m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),
  tour(
    "renaissance-florence",
    "Florence, cradle of the Renaissance: the Duomo and Brunelleschi's dome, the Uffizi, Michelangelo's David and the workshops of the Oltrarno, where artisans still work in leather, gold and paper.",
    [stop("Florence", 3, "The Renaissance city on the Arno.")],
    [
      day("Arrival & San Miniato at sunset", "Arrive and climb to San Miniato for the sunset over the city.", [m(undefined, "Arrival", "Private transfer"), m("Sunset", "San Miniato al Monte")]),
      day("The Duomo & the Uffizi", "The cathedral, the Baptistery and the Uffizi.", [m("Morning", "The Duomo & Brunelleschi's dome"), m("Afternoon", "The Uffizi", "Botticelli, Leonardo and Michelangelo")]),
      day("David & the Oltrarno", "The Accademia, then the artisans across the river.", [m("Morning", "The Accademia", "Michelangelo's David"), m("Afternoon", "Oltrarno artisans"), m("Evening", "A fresco workshop, if you wish")]),
      day("Farewell", "Onward from Florence.", [m(undefined, "Departure", "Private transfer")]),
    ],
  ),
  tour(
    "rome-to-assisi",
    "Rome, the Umbrian hill town of St Francis and Florence: the Colosseum and the Vatican, Giotto's frescoes in the Basilica of St Francis, and the Renaissance city on the Arno.",
    [
      stop("Rome", 3, "Ancient and papal Rome.", ["colosseum-night", "The Colosseum at night"]),
      stop("Assisi", 1, "The hill town of St Francis."),
      stop("Florence", 2, "The Renaissance city."),
    ],
    [
      day("Arrival in Rome", "Arrive and walk the piazzas at dusk.", [m(undefined, "Arrival", "Private transfer"), m("Evening", "Pantheon & Navona")]),
      day("Ancient Rome", "The Colosseum and the Forum.", [m("Morning", "The Colosseum"), m("Afternoon", "The Forum & the Palatine")], ["colosseum-interior", "Inside the Colosseum"]),
      day("The Vatican", "The Vatican Museums, the Sistine Chapel and St Peter's.", [m("Early morning", "Vatican Museums & the Sistine Chapel"), m("Afternoon", "St Peter's")], ["vatican-st-peters-square-aerial", "St Peter's Square from above"]),
      day("To Assisi", "By train to Assisi and the Basilica of St Francis.", [m("Morning", "Train to Assisi"), m("Afternoon", "Basilica of St Francis", "Giotto's frescoes of the saint's life"), m("Evening", "Santa Chiara")]),
      day("To Florence", "A last morning in Assisi, then Florence.", [m("Morning", "Eremo delle Carceri", "The hermitage in the woods"), m("Afternoon", "To Florence")]),
      day("Florence", "The Duomo, the Uffizi and David.", [m("Morning", "The Duomo & the Uffizi"), m("Afternoon", "The Accademia")]),
      day("Farewell", "Onward from Florence.", [m(undefined, "Departure", "Private transfer")]),
    ],
  ),
];
