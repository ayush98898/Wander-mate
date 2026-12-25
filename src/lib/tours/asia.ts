import { day, m, stop, tour } from "@/lib/tours/types";

export const asiaTours = [
  /* ---------------- Nepal ---------------- */
  tour(
    "kathmandu-valley-heritage",
    "The three royal cities of the Kathmandu valley and its great shrines: the Durbar Squares of Kathmandu, Patan and Bhaktapur, the cremation ghats of Pashupatinath and the white dome of Boudhanath.",
    [stop("Kathmandu valley", 4, "Three royal cities, Hindu and Buddhist shrines side by side.", ["patan-durbar-square", "Patan Durbar Square"])],
    [
      day("Arrival & Swayambhunath", "Arrive and climb to the hilltop stupa at sunset.", [m(undefined, "Arrival", "Private transfer from Kathmandu airport"), m("Sunset", "Swayambhunath", "The stupa above the valley, watched by monkeys and prayer flags")]),
      day(
        "Kathmandu Durbar Square & Pashupatinath",
        "The old royal square, then the evening aarti on the Bagmati at Pashupatinath.",
        [m("Morning", "Kathmandu Durbar Square", "Pagoda temples and the house of the living goddess, the Kumari"), m("Evening", "Aarti on the Bagmati", "The ceremony at Pashupatinath, seen from across the river")],
        ["pashupatinath-bagmati", "Pashupatinath on the Bagmati river"],
      ),
      day(
        "Boudhanath & Patan",
        "The great stupa at Boudhanath in the morning, then Patan and a Newari feast.",
        [m("Morning", "Boudhanath", "Walk the kora with pilgrims around the stupa"), m("Afternoon", "Patan Durbar Square", "Temples and the Patan Museum"), m("Evening", "A Newari feast in Patan")],
        ["boudhanath-stupa", "The Boudhanath stupa"],
      ),
      day(
        "Bhaktapur",
        "A day in the best-kept of the royal cities.",
        [m("Morning", "Bhaktapur Durbar Square", "The Golden Gate and the 55-window palace"), m("Afternoon", "Potters' Square", "Bhaktapur's potters at the wheel"), m("Evening", "Nyatapola", "The five-storey temple at dusk")],
        ["bhaktapur-durbar-square-pagoda", "A pagoda in Bhaktapur Durbar Square"],
      ),
      day("Farewell", "Onward from Kathmandu.", [m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),
  tour(
    "kashi-to-kathmandu",
    "From the city of Shiva to his great shrine in Nepal: Kashi Vishwanath and the Ganga, Lumbini where the Buddha was born, and Pashupatinath in the Kathmandu valley.",
    [
      stop("Varanasi", 2, "The ghats of Kashi and Kashi Vishwanath.", ["kashi-golden-hour-ghats", "The ghats of Varanasi"]),
      stop("Lumbini", 1, "The birthplace of the Buddha."),
      stop("Kathmandu valley", 3, "Pashupatinath, Boudhanath and the royal cities.", ["boudhanath-aerial", "Boudhanath from above"]),
    ],
    [
      day("Arrival & the Ganga Aarti", "Arrive in Varanasi and see the Aarti from a boat.", [m(undefined, "Arrival", "Private transfer"), m("Evening", "The Ganga Aarti by boat")], ["dashashwamedh-evening", "The Aarti at Dashashwamedh"]),
      day("Sunrise & Kashi Vishwanath", "The river at sunrise and darshan at Kashi Vishwanath.", [m("Sunrise", "A boat on the Ganga"), m("Morning", "Kashi Vishwanath"), m("Afternoon", "Sarnath")], ["kashi-vishwanath-spire", "The spire of Kashi Vishwanath"]),
      day("Across the border to Lumbini", "A long drive north, across the border into Nepal.", [m("Day", "Drive to Lumbini", "Via the border at Sunauli"), m("Evening", "The Maya Devi temple")]),
      day("Lumbini & on to Kathmandu", "The sacred garden, then a short flight to Kathmandu.", [m("Morning", "The sacred garden", "The Ashoka pillar and the monasteries of many nations"), m("Afternoon", "Fly to Kathmandu")]),
      day("Pashupatinath", "The great Shiva temple and the evening aarti on the Bagmati.", [m("Morning", "Kathmandu Durbar Square"), m("Evening", "Aarti at Pashupatinath")], ["pashupatinath-bagmati", "Pashupatinath on the Bagmati"]),
      day("Boudhanath & Bhaktapur", "The great stupa and the royal city of Bhaktapur.", [m("Morning", "Boudhanath"), m("Afternoon", "Bhaktapur")], ["bhaktapur-durbar-square-palace", "The palace in Bhaktapur Durbar Square"]),
      day("Farewell", "Onward from Kathmandu.", [m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),
  tour(
    "footsteps-of-the-buddha",
    "Three of the great places of the Buddha's life: Sarnath, where he first taught, Kushinagar, where he passed away, and Lumbini, where he was born.",
    [
      stop("Varanasi", 2, "Sarnath and the ghats of Kashi.", ["dhamek-stupa", "The Dhamek Stupa at Sarnath"]),
      stop("Kushinagar", 1, "Where the Buddha passed into parinirvana."),
      stop("Lumbini", 2, "The birthplace of the Buddha."),
    ],
    [
      day("Arrival & the Ganga Aarti", "Arrive in Varanasi and see the evening Aarti.", [m(undefined, "Arrival", "Private transfer"), m("Evening", "The Ganga Aarti")]),
      day("Sarnath", "The deer park where the Buddha gave his first sermon.", [m("Sunrise", "A boat on the Ganga"), m("Afternoon", "Sarnath", "The Dhamek Stupa, the Ashoka pillar and the museum")], ["sarnath-ashoka-pillar", "The Ashoka pillar at Sarnath"]),
      day("To Kushinagar", "A drive to Kushinagar and the reclining Buddha.", [m("Day", "Drive to Kushinagar"), m("Evening", "Mahaparinirvana temple", "The great reclining Buddha")]),
      day("Ramabhar & on to Lumbini", "The cremation stupa, then across the border to Lumbini.", [m("Morning", "Ramabhar Stupa"), m("Afternoon", "Drive to Lumbini")]),
      day("Lumbini", "The Maya Devi temple and the monasteries of many nations.", [m("Morning", "Maya Devi temple & the Ashoka pillar"), m("Afternoon", "The monastic zone")]),
      day("Farewell", "Onward from Lumbini.", [m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),

  /* ---------------- Sri Lanka ---------------- */
  tour(
    "ramayana-trail",
    "The places Sri Lankan tradition links to the Ramayana: Munneswaram on the coast, the Seetha Amman temple and the gardens of Hakgala in the hill country, and Ravana's falls and cave near Ella.",
    [
      stop("The west coast", 1, "Munneswaram, one of the island's oldest Shiva temples."),
      stop("Kandy", 2, "The hill capital and the Temple of the Tooth.", ["kandy-lake-aerial", "Kandy and its lake from above"]),
      stop("Nuwara Eliya", 2, "Tea country, the Seetha Amman temple and Hakgala."),
      stop("Ella", 1, "Ravana Falls and Ravana's cave."),
    ],
    [
      day("Arrival & Munneswaram", "Arrive in Colombo and drive up the coast to Munneswaram.", [m(undefined, "Arrival", "Private transfer from the airport"), m("Afternoon", "Munneswaram temple")]),
      day("To Kandy", "Up into the hills to Kandy, and the evening puja at the Temple of the Tooth.", [m("Day", "Drive to Kandy"), m("Evening", "Puja at the Temple of the Tooth")], ["temple-of-the-tooth-moat", "The Temple of the Tooth and its moat"]),
      day("Kandy", "The lake, the botanic gardens and the town.", [m("Morning", "Kandy lake walk"), m("Afternoon", "Peradeniya botanic gardens")], ["kandy-lake-pillar", "Kandy lake"]),
      day("Into tea country", "Through the tea estates to Nuwara Eliya.", [m("Day", "Drive to Nuwara Eliya", "Tea estates and waterfalls on the way"), m("Afternoon", "A morning with a tea planter, or tea tasting")]),
      day("Seetha Amman & Hakgala", "The temple of Sita and the gardens linked with Ashoka Vatika.", [m("Morning", "Seetha Amman temple"), m("Afternoon", "Hakgala botanic gardens")]),
      day("To Ella & Ravana Falls", "Down to Ella, by road or the hill-country train.", [m("Morning", "To Ella", "The scenic train, where it runs"), m("Afternoon", "Ravana Falls & Ravana's cave")]),
      day("Farewell", "Back to Colombo for your flight.", [m(undefined, "Departure", "Private transfer to Colombo airport")]),
    ],
  ),
  tour(
    "cultural-triangle",
    "The ancient heart of Sri Lanka: the sacred city of Anuradhapura, the rock fortress of Sigiriya at dawn, the cave temples of Dambulla and the medieval capital of Polonnaruwa, ending in Kandy.",
    [
      stop("Anuradhapura", 1, "The first great capital and its giant stupas."),
      stop("Sigiriya", 3, "The rock fortress, and base for Dambulla and Polonnaruwa.", ["sigiriya-drone", "Sigiriya rock from above"]),
      stop("Kandy", 1, "The hill capital and the Temple of the Tooth.", ["temple-of-the-tooth-moat", "The Temple of the Tooth"]),
    ],
    [
      day("Arrival & Anuradhapura", "Arrive and drive north to Anuradhapura.", [m(undefined, "Arrival", "Private transfer from the airport"), m("Evening", "The sacred Bodhi tree", "Sri Maha Bodhi at evening puja")]),
      day("Anuradhapura & on to Sigiriya", "The great stupas by bicycle or car, then on to Sigiriya.", [m("Morning", "Ruwanwelisaya & Jetavanaramaya", "Some of the largest stupas in the world"), m("Afternoon", "Drive to Sigiriya")]),
      day("Sigiriya at dawn & Dambulla", "Climb the rock fortress early, then the painted caves of Dambulla.", [m("Dawn", "Sigiriya", "The frescoes, the lion's paws and the summit"), m("Afternoon", "Dambulla cave temples")], ["sigiriya-aerial", "Sigiriya rock"]),
      day("Polonnaruwa", "The medieval capital and its carved Buddhas.", [m("Morning", "Polonnaruwa", "The Gal Vihara and the royal palace"), m("Sunset", "Pidurangala", "The rock facing Sigiriya")], ["sigiriya-pidurangala", "Sigiriya from Pidurangala"]),
      day("To Kandy", "A drive to Kandy and the evening puja.", [m("Day", "Drive to Kandy"), m("Evening", "Puja at the Temple of the Tooth")]),
      day("Farewell", "Back to Colombo for your flight.", [m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),
  tour(
    "esala-perahera",
    "The Esala Perahera in Kandy, held each July or August: nights of torch-lit procession, with dancers, drummers and caparisoned elephants carrying the casket of the Sacred Tooth Relic.",
    [stop("Kandy", 3, "The hill capital, in the season of the Perahera.", ["kandy-lake-aerial", "Kandy and its lake"])],
    [
      day("Arrival in Kandy", "Arrive and see the evening puja at the Temple of the Tooth.", [m(undefined, "Arrival", "Private transfer from Colombo"), m("Evening", "Puja at the Temple of the Tooth")], ["temple-of-the-tooth-moat", "The Temple of the Tooth"]),
      day("The Perahera by night", "A lake walk by day, and the procession from seats we arrange.", [m("Morning", "Kandy lake walk"), m("Night", "The Esala Perahera", "Dancers, drummers, fire and elephants")], ["kandy-lake-pillar", "Kandy lake"]),
      day("A second night", "The botanic gardens by day and the procession again at night.", [m("Morning", "Peradeniya botanic gardens"), m("Night", "The Perahera")]),
      day("Farewell", "Back to Colombo.", [m(undefined, "Departure", "Private transfer to Colombo")]),
    ],
  ),

  /* ---------------- Bhutan ---------------- */
  tour(
    "dzongs-and-valleys",
    "Bhutan's three great valleys: the capital Thimphu, over the Dochula pass to the riverside dzong of Punakha, and the Paro valley, with the climb to Tiger's Nest to finish.",
    [
      stop("Thimphu", 2, "The capital, its dzong and the great Buddha above it.", ["bhutan-buddha-dordenma", "The Buddha Dordenma above Thimphu"]),
      stop("Punakha", 1, "The old capital, where two rivers meet below the dzong.", ["bhutan-temple-mountains", "A temple among the mountains of Bhutan"]),
      stop("Paro", 2, "The valley of Tiger's Nest.", ["tigers-nest-cliff-valley", "Tiger's Nest on its cliff above the Paro valley"]),
    ],
    [
      day("Arrival in Paro & to Thimphu", "Fly into Paro and drive up the valley to Thimphu.", [m(undefined, "Arrival", "Met at Paro airport by your guide"), m("Evening", "Tashichho Dzong", "The flag-lowering ceremony at dusk")]),
      day("Thimphu", "The Buddha Dordenma, the folk heritage museum and an archery match.", [m("Morning", "Buddha Dordenma"), m("Afternoon", "Archery with locals", "The national sport")], ["bhutan-buddha-dordenma", "The Buddha Dordenma"]),
      day("Over Dochula to Punakha", "Over the pass of 108 chortens to Punakha Dzong.", [m("Morning", "Dochula pass", "Himalayan views on a clear day"), m("Afternoon", "Punakha Dzong", "The great fortress where two rivers meet")]),
      day("To Paro", "Back over the pass to Paro, and a hot stone bath.", [m("Morning", "Chimi Lhakhang", "A short walk through rice fields"), m("Evening", "A hot stone bath")]),
      day("Tiger's Nest", "The climb to Taktsang, the monastery on the cliff.", [m("Day", "Tiger's Nest", "A steep climb of several hours, at your pace")], ["tigers-nest-prayer-flags", "Prayer flags below Tiger's Nest"]),
      day("Farewell", "Fly out from Paro.", [m(undefined, "Departure", "Transfer to Paro airport")]),
    ],
  ),
  tour(
    "tshechu-festival",
    "A tshechu, Bhutan's great festival of masked dances, held in a dzong courtyard as it has been for centuries. This sample follows the Paro Tshechu in spring, with Thimphu before it.",
    [
      stop("Thimphu", 2, "The capital, before the festival.", ["bhutan-buddha-dordenma", "The Buddha Dordenma"]),
      stop("Paro", 3, "The Paro Tshechu at Rinpung Dzong.", ["paro-white-prayer-flags", "White prayer flags in the Paro valley"]),
    ],
    [
      day("Arrival & to Thimphu", "Fly into Paro and drive to Thimphu.", [m(undefined, "Arrival", "Met by your guide"), m("Evening", "Tashichho Dzong at dusk")]),
      day("Thimphu", "The capital's sights and an archery match.", [m("Morning", "Buddha Dordenma"), m("Afternoon", "Archery with locals")]),
      day("To Paro & the first festival day", "Back to Paro and the first day of dances at Rinpung Dzong.", [m("Morning", "Drive to Paro"), m("Afternoon", "Cham dances", "Masked dancers in the dzong courtyard")]),
      day("Festival day", "A full day at the festival, among families in their finest clothes.", [m("Day", "The Tshechu", "Dances, blessings and the clowns, the atsaras")]),
      day("The thongdrel & Tiger's Nest", "The great thangka unveiled at dawn, then Tiger's Nest.", [m("Dawn", "The thongdrel", "A giant thangka shown for a few hours on the last day"), m("Day", "Tiger's Nest")], ["tigers-nest-cliff-valley", "Tiger's Nest"]),
      day("Farewell", "Fly out from Paro.", [m(undefined, "Departure", "Transfer to Paro airport")]),
    ],
  ),
  tour(
    "bhutan-in-stillness",
    "Bhutan slowly and privately: walks in the Paro valley, a night in a farmhouse with a Bhutanese family, a hot stone bath, Thimphu and the climb to Tiger's Nest.",
    [
      stop("Paro", 2, "The valley of Tiger's Nest.", ["tigers-nest-cliff-valley", "Tiger's Nest"]),
      stop("A Paro farmhouse", 1, "A night with a farming family."),
      stop("Thimphu", 1, "The capital.", ["bhutan-buddha-dordenma", "The Buddha Dordenma"]),
    ],
    [
      day("Arrival in Paro", "Fly into Paro and walk in the valley.", [m(undefined, "Arrival", "Met by your guide"), m("Afternoon", "Rinpung Dzong & the old bridge")], ["paro-white-prayer-flags", "Prayer flags in the Paro valley"]),
      day("Tiger's Nest", "The climb to Taktsang at your own pace.", [m("Day", "Tiger's Nest"), m("Evening", "A hot stone bath")], ["tigers-nest-prayer-flags", "Prayer flags below Tiger's Nest"]),
      day("A farmhouse night", "A day with a farming family, cooking together and staying the night.", [m("Afternoon", "Farm life", "The fields, the kitchen and butter tea"), m("Evening", "Supper with the family")]),
      day("Thimphu", "Up the valley to the capital.", [m("Morning", "Drive to Thimphu"), m("Afternoon", "Buddha Dordenma & the weaving centre")]),
      day("Farewell", "Back to Paro for your flight.", [m(undefined, "Departure", "Transfer to Paro airport")]),
    ],
  ),

  /* ---------------- Cambodia ---------------- */
  tour(
    "angkor-in-depth",
    "The temples of Angkor with an expert guide, timed for their quietest hours: Angkor Wat at sunrise, the stone faces of the Bayon, the roots of Ta Prohm and the pink sandstone carving of Banteay Srei.",
    [stop("Siem Reap", 4, "The town at the gate of Angkor.", ["angkor-wat", "Angkor Wat"])],
    [
      day("Arrival & the evening", "Arrive and settle in, with an evening of apsara dance.", [m(undefined, "Arrival", "Private transfer from Siem Reap airport"), m("Evening", "Apsara dance")]),
      day(
        "Angkor Wat at sunrise",
        "Sunrise over Angkor Wat, the temple with your guide, then the Bayon in the afternoon light.",
        [m("Sunrise", "Angkor Wat", "The towers against the dawn sky"), m("Morning", "The galleries", "The Churning of the Ocean of Milk, in carved stone"), m("Afternoon", "Angkor Thom & the Bayon", "The smiling stone faces")],
        ["bayon-stone-faces", "Stone faces at the Bayon"],
      ),
      day("Ta Prohm & Banteay Srei", "Ta Prohm early, before the crowds, then the carved temple of Banteay Srei.", [m("Early morning", "Ta Prohm", "Temples held in the roots of great trees"), m("Late morning", "Banteay Srei", "Fine carving in pink sandstone")], ["ta-prohm-tree", "Tree roots over the stones of Ta Prohm"]),
      day("Preah Khan & a slow afternoon", "Preah Khan and Neak Pean, and the afternoon free.", [m("Morning", "Preah Khan & Neak Pean"), m("Afternoon", "Free", "The old market, or a spa")], ["angkor-tree-roots-gallery", "Tree roots in a gallery at Angkor"]),
      day("Farewell", "Onward from Siem Reap.", [m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),
  tour(
    "beyond-angkor",
    "The jungle temples beyond the main circuit: Beng Mealea, swallowed by the forest, the pyramid of Koh Ker and Kbal Spean, the river of a thousand lingas.",
    [stop("Siem Reap", 3, "Base for the temples further out.", ["angkor-tree-roots-gallery", "Tree roots at Angkor"])],
    [
      day("Arrival & Angkor Wat at sunset", "Arrive and see Angkor Wat in the late light.", [m(undefined, "Arrival", "Private transfer"), m("Sunset", "Angkor Wat")], ["angkor-wat", "Angkor Wat"]),
      day("Kbal Spean & Banteay Srei", "A forest walk to the carved riverbed, then Banteay Srei.", [m("Morning", "Kbal Spean", "Lingas and gods carved into the riverbed"), m("Afternoon", "Banteay Srei")]),
      day("Beng Mealea & Koh Ker", "A long day to the far temples.", [m("Morning", "Beng Mealea", "A temple tumbled and overgrown"), m("Afternoon", "Koh Ker", "The seven-tiered pyramid of Prasat Thom")]),
      day("Farewell", "Onward from Siem Reap.", [m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),
  tour(
    "angkor-and-phnom-penh",
    "Angkor's great temples, then the capital on the Mekong: the Royal Palace and Silver Pagoda, and the finest collection of Khmer sculpture at the National Museum.",
    [
      stop("Siem Reap", 4, "The temples of Angkor.", ["angkor-wat", "Angkor Wat"]),
      stop("Phnom Penh", 2, "The capital on the Mekong."),
    ],
    [
      day("Arrival in Siem Reap", "Arrive and see an evening of apsara dance.", [m(undefined, "Arrival", "Private transfer"), m("Evening", "Apsara dance")]),
      day("Angkor Wat at sunrise", "Sunrise at Angkor Wat, then the Bayon.", [m("Sunrise", "Angkor Wat"), m("Afternoon", "The Bayon")], ["bayon-temple", "The Bayon"]),
      day("Ta Prohm & Banteay Srei", "The tree temple and the pink sandstone temple.", [m("Early morning", "Ta Prohm"), m("Late morning", "Banteay Srei")], ["ta-prohm-tree", "Ta Prohm"]),
      day("A slow day", "Preah Khan, then the afternoon free.", [m("Morning", "Preah Khan"), m("Afternoon", "Free")]),
      day("To Phnom Penh", "A short flight to the capital, and the riverside at dusk.", [m("Morning", "Fly to Phnom Penh"), m("Evening", "Sisowath Quay", "The riverfront as the city comes out")]),
      day("Royal Palace & National Museum", "The palace, the Silver Pagoda and the museum of Khmer art.", [m("Morning", "Royal Palace & Silver Pagoda"), m("Afternoon", "National Museum", "Sculpture from Angkor and earlier")]),
      day("Farewell", "Onward from Phnom Penh.", [m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),

  /* ---------------- Java & Bali ---------------- */
  tour(
    "borobudur-and-prambanan",
    "Java's great monuments from the royal city of Yogyakarta: Borobudur, the largest Buddhist monument in the world, at dawn, the Hindu temples of Prambanan and the palace of the sultans.",
    [stop("Yogyakarta", 4, "The royal city, between Borobudur and Prambanan.", ["borobudur-panorama", "Borobudur at dawn"])],
    [
      day("Arrival & the kraton", "Arrive and walk to the sultan's palace.", [m(undefined, "Arrival", "Private transfer from Yogyakarta airport"), m("Afternoon", "Yogyakarta Kraton", "The sultan's palace and its gamelan")]),
      day("Borobudur at dawn", "Sunrise over the great stupa, then the villages around it.", [m("Dawn", "Borobudur", "The terraces and stupas as the mist lifts"), m("Afternoon", "Mendut & Pawon", "Two smaller temples on the same line")], ["borobudur-stupas", "Stupas on the terraces of Borobudur"]),
      day("Prambanan & the Ramayana Ballet", "The Hindu temples by day and the Ramayana danced before them at night.", [m("Afternoon", "Prambanan", "Tall temples to Shiva, Vishnu and Brahma"), m("Evening", "Ramayana Ballet", "Performed in the open air, in the dry season")], ["prambanan-temples", "The temples of Prambanan"]),
      day("Batik in Yogyakarta", "A batik workshop and the old city.", [m("Morning", "Batik workshop", "Wax, dye and the patterns of the courts"), m("Afternoon", "Taman Sari water castle")]),
      day("Farewell", "Onward from Yogyakarta.", [m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),
  tour(
    "bali-temples-and-terraces",
    "Bali away from the beaches: the holy springs of Tirta Empul, the mother temple of Besakih, the lake temple of Ulun Danu Beratan and the rice terraces of Jatiluwih.",
    [stop("Ubud", 5, "Bali's cultural heart, among rice fields and temples.", ["bali-jatiluwih-terraces", "The rice terraces of Jatiluwih"])],
    [
      day("Arrival in Ubud", "Arrive and walk through the rice fields.", [m(undefined, "Arrival", "Private transfer from Denpasar airport"), m("Evening", "A Legong dance in Ubud")]),
      day("Tirta Empul", "A blessing at the holy springs, then Gunung Kawi.", [m("Morning", "Tirta Empul", "Melukat, the purification in the spring pools"), m("Afternoon", "Gunung Kawi", "Royal shrines carved into the rock")], ["bali-tirta-empul-melukat", "Purification at Tirta Empul"]),
      day("Besakih", "The mother temple on the slopes of Mount Agung.", [m("Morning", "Besakih"), m("Afternoon", "Sidemen valley")]),
      day("Jatiluwih & Ulun Danu Beratan", "The rice terraces and the temple on the lake.", [m("Morning", "Jatiluwih rice terraces"), m("Afternoon", "Ulun Danu Beratan")], ["bali-ulun-danu-beratan", "Ulun Danu Beratan on its lake"]),
      day("A slow day in Ubud", "A cooking class, or nothing at all.", [m("Morning", "Balinese cooking"), m("Afternoon", "Free")]),
      day("Farewell", "Onward from Bali.", [m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),
  tour(
    "java-to-bali",
    "Two islands, one thread: the Buddhist and Hindu monuments of Java, then Bali, where that Hindu heritage still lives in every village temple and water ceremony.",
    [
      stop("Yogyakarta", 3, "Borobudur, Prambanan and the royal city.", ["borobudur-panorama", "Borobudur"]),
      stop("Ubud", 3, "Bali's cultural heart.", ["bali-jatiluwih-terraces", "Rice terraces in Bali"]),
      stop("East Bali", 2, "Besakih and the quiet Sidemen valley."),
    ],
    [
      day("Arrival in Yogyakarta", "Arrive and see the kraton.", [m(undefined, "Arrival", "Private transfer"), m("Afternoon", "Yogyakarta Kraton")]),
      day("Borobudur at dawn", "Sunrise at Borobudur.", [m("Dawn", "Borobudur"), m("Afternoon", "Mendut & Pawon")], ["borobudur-stupas", "Borobudur's stupas"]),
      day("Prambanan & the Ramayana Ballet", "Prambanan and the Ramayana by night.", [m("Afternoon", "Prambanan"), m("Evening", "Ramayana Ballet")], ["prambanan-temples", "Prambanan"]),
      day("To Bali", "A short flight to Bali and on to Ubud.", [m("Morning", "Fly to Bali"), m("Evening", "A Legong dance")]),
      day("Tirta Empul", "The holy springs and Gunung Kawi.", [m("Morning", "Tirta Empul"), m("Afternoon", "Gunung Kawi")], ["bali-tirta-empul-melukat", "Tirta Empul"]),
      day("Jatiluwih & Ulun Danu", "The rice terraces and the lake temple.", [m("Morning", "Jatiluwih"), m("Afternoon", "Ulun Danu Beratan")], ["bali-ulun-danu-beratan", "Ulun Danu Beratan"]),
      day("To east Bali & Besakih", "To the mother temple and the Sidemen valley.", [m("Morning", "Besakih"), m("Afternoon", "Sidemen")]),
      day("Sidemen", "A slow day of walks and weaving in the valley.", [m("Morning", "Valley walk"), m("Afternoon", "Songket weavers")]),
      day("Farewell", "Back to the airport.", [m(undefined, "Departure", "Private transfer to Denpasar")]),
    ],
  ),

  /* ---------------- Kyoto ---------------- */
  tour(
    "temples-of-kyoto",
    "Kyoto's temples at the right hours: the gates of Fushimi Inari before the crowds, the Zen gardens of Ryoan-ji, the lanes of Gion at dusk and a day in Nara with its Great Buddha.",
    [stop("Kyoto", 5, "The old capital of Japan.", ["kyoto-kiyomizu-autumn", "Kiyomizu-dera in autumn"])],
    [
      day("Arrival & Gion at dusk", "Arrive and walk the old streets of Gion as the lanterns come on.", [m(undefined, "Arrival", "Private transfer from Kansai airport"), m("Evening", "Gion & Yasaka shrine")], ["kyoto-yasaka-night-lanterns", "Lanterns at Yasaka shrine"]),
      day("Fushimi Inari & Kiyomizu", "The torii gates at first light, then Kiyomizu-dera.", [m("Early morning", "Fushimi Inari", "Thousands of vermilion gates up the hill"), m("Afternoon", "Kiyomizu-dera", "And the lanes of Higashiyama")], ["kyoto-fushimi-inari-romon", "The gate at Fushimi Inari"]),
      day("Zen gardens", "Ryoan-ji, Kinkaku-ji and a tea ceremony.", [m("Morning", "Ryoan-ji", "The rock garden"), m("Midday", "Kinkaku-ji", "The golden pavilion"), m("Afternoon", "Tea ceremony")], ["kyoto-temple-gate-autumn", "A temple gate in autumn"]),
      day("Nara", "The Great Buddha of Todai-ji and the deer park.", [m("Day", "Todai-ji", "The Great Buddha in its wooden hall"), m("Afternoon", "Kasuga Taisha", "The shrine of lanterns")]),
      day("Arashiyama", "The bamboo grove early, then a riverside temple.", [m("Early morning", "The bamboo grove"), m("Morning", "Tenryu-ji"), m("Evening", "Free")]),
      day("Farewell", "Onward from Kyoto.", [m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),
  tour(
    "a-night-on-koyasan",
    "Kyoto, then a night among the monks of Mount Koya: a temple stay with Buddhist vegetarian food, the lantern-lit cemetery of Okunoin and morning prayers before dawn.",
    [
      stop("Kyoto", 3, "The old capital.", ["fushimi-inari", "The gates of Fushimi Inari"]),
      stop("Koyasan", 1, "A mountain of temples and the monks who live in them."),
    ],
    [
      day("Arrival & Gion", "Arrive and walk Gion at dusk.", [m(undefined, "Arrival", "Private transfer"), m("Evening", "Gion")], ["kyoto-yasaka-night-lanterns", "Yasaka shrine at night"]),
      day("Fushimi Inari & Kiyomizu", "The gates at dawn and Kiyomizu-dera.", [m("Early morning", "Fushimi Inari"), m("Afternoon", "Kiyomizu-dera")], ["kyoto-fushimi-torii-umbrellas", "Torii gates at Fushimi Inari"]),
      day("Zen Kyoto", "Ryoan-ji, Kinkaku-ji and zazen.", [m("Dawn", "Zazen at a Zen temple"), m("Day", "Ryoan-ji & Kinkaku-ji")]),
      day("Up to Koyasan", "By train and cable car to the mountain, and a night in a temple.", [m("Morning", "Train to Koyasan"), m("Evening", "Shukubo dinner", "Shojin ryori, Buddhist vegetarian food"), m("Night", "Okunoin by lantern light")]),
      day("Morning prayers & farewell", "The monks' morning service, then down the mountain.", [m("Dawn", "Morning prayers"), m(undefined, "Departure", "Train to Osaka or Kansai airport")]),
    ],
  ),
  tour(
    "the-craft-of-kyoto",
    "Kyoto through its crafts: a private tea ceremony, the looms of Nishijin, the potters of Kiyomizu and the food stalls of Nishiki, the city's kitchen.",
    [stop("Kyoto", 4, "A city of makers.", ["kyoto-temple-gate-autumn", "A temple gate in Kyoto"])],
    [
      day("Arrival & Gion", "Arrive and walk the old streets at dusk.", [m(undefined, "Arrival", "Private transfer"), m("Evening", "Gion")], ["kyoto-yasaka-snow-lanterns", "Lanterns at Yasaka shrine"]),
      day("Tea ceremony & Higashiyama", "A private tea ceremony, then the potters' lanes below Kiyomizu.", [m("Morning", "Tea ceremony", "With a tea master"), m("Afternoon", "Kiyomizu-yaki potters")], ["kyoto-kiyomizu-autumn", "Kiyomizu-dera"]),
      day("Nishijin weaving", "The silk looms of Nishijin.", [m("Morning", "Nishijin weaving", "Kimono silk on jacquard looms"), m("Afternoon", "Kinkaku-ji")]),
      day("Nishiki market", "The kitchen of Kyoto, then a cooking lesson.", [m("Morning", "Nishiki market"), m("Afternoon", "A cooking lesson")]),
      day("Farewell", "Fushimi Inari at dawn, then onward.", [m("Early morning", "Fushimi Inari"), m(undefined, "Departure", "Private transfer")], ["fushimi-inari", "Fushimi Inari"]),
    ],
  ),

  /* ---------------- Thailand ---------------- */
  tour(
    "ancient-capitals",
    "The old capitals of Siam: Bangkok's Grand Palace and its Ramakien murals, the ruins of Ayutthaya on the river and the first capital of Sukhothai, ending in Chiang Mai.",
    [
      stop("Bangkok", 2, "The Grand Palace, Wat Pho and Wat Arun.", ["wat-phra-kaew-roof", "The roofs of Wat Phra Kaew"]),
      stop("Ayutthaya", 1, "The ruined capital on its river island."),
      stop("Sukhothai", 2, "The first capital of Siam."),
      stop("Chiang Mai", 1, "The Lanna capital of the north.", ["chiang-mai-doi-suthep-chedi", "The golden chedi at Doi Suthep"]),
    ],
    [
      day("Arrival in Bangkok", "Arrive and see Wat Arun from the river at sunset.", [m(undefined, "Arrival", "Private transfer"), m("Sunset", "Wat Arun from the river")], ["wat-arun-sunset", "Wat Arun at sunset"]),
      day("The Grand Palace", "The palace, the Emerald Buddha and the Ramakien murals, then Wat Pho.", [m("Morning", "Grand Palace & Wat Phra Kaew", "The Ramakien murals along the galleries"), m("Afternoon", "Wat Pho", "The reclining Buddha"), m("Evening", "Khon masked dance")], ["chakri-maha-prasat", "The Chakri Maha Prasat in the Grand Palace"]),
      day("Ayutthaya", "The ruined capital on its river island.", [m("Day", "Ayutthaya", "Wat Mahathat, Wat Chaiwatthanaram and the Buddha head in the tree roots")]),
      day("To Sukhothai", "North to Sukhothai, and the old city at sunset.", [m("Day", "Drive to Sukhothai"), m("Sunset", "Wat Mahathat, Sukhothai")]),
      day("Sukhothai by bicycle", "The historical park at an easy pace.", [m("Early morning", "The dawn alms round"), m("Morning", "Sukhothai historical park", "By bicycle, among lotus ponds and Buddhas")]),
      day("To Chiang Mai", "To the northern capital.", [m("Day", "Drive to Chiang Mai"), m("Evening", "The old city")], ["chiang-mai-wat-chiang-man", "Wat Chiang Man in Chiang Mai"]),
      day("Farewell", "Onward from Chiang Mai.", [m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),
  tour(
    "temples-of-chiang-mai",
    "The Lanna temples of Chiang Mai: Doi Suthep at dawn, the great ruined chedi of Wat Chedi Luang, a monk chat and the dawn alms round.",
    [stop("Chiang Mai", 4, "The old Lanna capital of the north.", ["chiang-mai-doi-suthep-chedi", "The golden chedi of Doi Suthep"])],
    [
      day("Arrival & the old city", "Arrive and walk inside the old walls.", [m(undefined, "Arrival", "Private transfer"), m("Evening", "Wat Phra Singh")]),
      day("Doi Suthep at dawn", "Up the naga stairs to the golden chedi at dawn.", [m("Dawn", "Wat Phra That Doi Suthep", "The city below in the morning mist"), m("Afternoon", "Wat Umong", "A forest temple with tunnels")], ["chiang-mai-doi-suthep-naga-stairs", "The naga stairs at Doi Suthep"]),
      day("Wat Chedi Luang & a monk chat", "The great chedi, and a conversation with a monk.", [m("Morning", "Wat Chedi Luang"), m("Afternoon", "A monk chat", "Ask about the life of a monk")], ["chiang-mai-chedi-luang-monks", "Monks at Wat Chedi Luang"]),
      day("The alms round & a slow day", "The dawn alms round, then the afternoon free.", [m("Dawn", "The dawn alms round"), m("Afternoon", "Free", "Crafts villages or a cooking class")]),
      day("Farewell", "Onward from Chiang Mai.", [m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),
  tour(
    "yi-peng-and-loy-krathong",
    "Chiang Mai in November, at the full moon of Yi Peng and Loy Krathong: sky lanterns over the city, floating lights on the Ping river and the old Lanna temples lit with candles.",
    [stop("Chiang Mai", 5, "The northern capital at its festival of lights.", ["yi-peng-lanterns", "Yi Peng sky lanterns"])],
    [
      day("Arrival & the old city", "Arrive as the city is dressed for the festival.", [m(undefined, "Arrival", "Private transfer"), m("Evening", "Lanterns along the old walls")]),
      day("Doi Suthep at dawn", "The golden chedi at dawn and the temples of the old city.", [m("Dawn", "Doi Suthep"), m("Afternoon", "Wat Chedi Luang")], ["chiang-mai-doi-suthep-chedi", "Doi Suthep"]),
      day("Yi Peng", "Temples lit with candles, and sky lanterns at night.", [m("Evening", "Candle-lit temples"), m("Night", "Yi Peng lanterns", "A lantern release we arrange for you")], ["chiang-mai-sky-lantern", "A sky lantern over Chiang Mai"]),
      day("Loy Krathong", "Make a krathong and float it on the Ping river.", [m("Afternoon", "Make a krathong", "Banana leaf, flowers and a candle"), m("Night", "On the Ping river")]),
      day("A slow day", "The alms round at dawn and a free afternoon.", [m("Dawn", "The dawn alms round"), m("Afternoon", "Free")]),
      day("Farewell", "Onward from Chiang Mai.", [m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),

  /* ---------------- Uzbekistan ---------------- */
  tour(
    "silk-road-cities",
    "Three Silk Road cities by fast train and road: the Registan and the blue tombs of Samarkand, the old city of Bukhara and the walled inner town of Khiva.",
    [
      stop("Tashkent", 1, "The capital, at the start."),
      stop("Samarkand", 2, "The Registan, Shah-i-Zinda and Gur-e-Amir.", ["registan-night", "The Registan at night"]),
      stop("Bukhara", 2, "A living old city of madrasas and trading domes.", ["bukhara-poi-kalyan-panorama", "The Poi Kalyan complex in Bukhara"]),
      stop("Khiva", 2, "The walled inner town of Itchan Kala."),
    ],
    [
      day("Arrival in Tashkent", "Arrive and see the old town and its madrasas.", [m(undefined, "Arrival", "Private transfer"), m("Afternoon", "Khast Imam", "Home of one of the oldest Qurans")]),
      day("To Samarkand & the Registan", "The fast train to Samarkand and the Registan at dusk.", [m("Morning", "Train to Samarkand"), m("Evening", "The Registan", "Three madrasas around a square, lit at night")], ["registan-night", "The Registan"]),
      day("Shah-i-Zinda & Gur-e-Amir", "The street of tombs and Timur's mausoleum.", [m("Morning", "Shah-i-Zinda", "Blue-tiled tombs along a single lane"), m("Afternoon", "Gur-e-Amir & Bibi Khanym"), m("Evening", "Plov in a family home")], ["shah-i-zinda-tiles", "Tilework at Shah-i-Zinda"]),
      day("To Bukhara", "The train to Bukhara and the old city at dusk.", [m("Morning", "Train to Bukhara"), m("Evening", "Lyab-i-Hauz", "Tea by the old pool")]),
      day("Bukhara", "The Kalyan minaret, the Ark and the trading domes.", [m("Morning", "Poi Kalyan", "The minaret and mosque"), m("Afternoon", "The Ark & the trading domes"), m("Evening", "Suzani embroidery")], ["bukhara-kalyan-minaret", "The Kalyan minaret"]),
      day("Across the desert to Khiva", "A long drive across the Kyzylkum desert.", [m("Day", "Drive to Khiva", "Along the Amu Darya")]),
      day("Itchan Kala", "The walled inner town on foot.", [m("Morning", "Itchan Kala", "Minarets, palaces and the Kalta Minor"), m("Sunset", "On the walls")]),
      day("Farewell", "Fly from Urgench to Tashkent for your journey home.", [m(undefined, "Departure", "Transfer to Urgench airport")]),
    ],
  ),
  tour(
    "timurs-samarkand",
    "Samarkand, the city Timur made his capital: the Registan, the street of tombs at Shah-i-Zinda and the ribbed dome of Gur-e-Amir, where he lies.",
    [stop("Samarkand", 3, "Timur's capital on the Silk Road.", ["registan-night", "The Registan at night"])],
    [
      day("Arrival & the Registan", "Arrive and see the Registan lit at night.", [m(undefined, "Arrival", "By train from Tashkent, met at the station"), m("Evening", "The Registan")]),
      day("Shah-i-Zinda & Gur-e-Amir", "The street of tombs and Timur's mausoleum.", [m("Morning", "Shah-i-Zinda"), m("Afternoon", "Gur-e-Amir")], ["shah-i-zinda-street", "The lane of tombs at Shah-i-Zinda"]),
      day("Bibi Khanym & Ulugh Beg", "The great mosque, the bazaar and the observatory.", [m("Morning", "Bibi Khanym & Siab bazaar"), m("Afternoon", "Ulugh Beg's observatory"), m("Evening", "Plov in a family home")]),
      day("Farewell", "Back to Tashkent.", [m(undefined, "Departure", "Train to Tashkent")]),
    ],
  ),
  tour(
    "roots-of-the-mughals",
    "The world Babur came from: the Fergana valley where he was born, its silk and ceramics, and Timur's Samarkand, the city he longed for all his life before founding the Mughal empire in India.",
    [
      stop("Tashkent", 1, "The capital."),
      stop("Fergana valley", 3, "Babur's homeland, with Kokand, Margilan, Rishtan and Andijan."),
      stop("Tashkent", 1, "Back through the capital."),
      stop("Samarkand", 3, "Timur's capital.", ["registan-night", "The Registan at night"]),
    ],
    [
      day("Arrival in Tashkent", "Arrive and see the old town.", [m(undefined, "Arrival", "Private transfer"), m("Afternoon", "Khast Imam")]),
      day("Over the mountains to Fergana", "By train over the Kamchik pass to the Fergana valley, and Kokand.", [m("Morning", "Train to the Fergana valley"), m("Afternoon", "Kokand", "The palace of Khudayar Khan")]),
      day("Margilan silk & Rishtan ceramics", "The silk workshops of Margilan and the potters of Rishtan.", [m("Morning", "Margilan", "Ikat silk woven by hand"), m("Afternoon", "Rishtan ceramics", "Blue-glazed pottery from local clay")]),
      day("Andijan, Babur's birthplace", "The town where Babur was born, and his memorial.", [m("Day", "Andijan", "The Babur museum and the old city")]),
      day("Back to Tashkent", "Return over the mountains to the capital.", [m("Day", "Train to Tashkent")]),
      day("To Samarkand", "The fast train to Samarkand and the Registan at night.", [m("Morning", "Train to Samarkand"), m("Evening", "The Registan")], ["registan-night", "The Registan"]),
      day("Shah-i-Zinda & Gur-e-Amir", "The street of tombs and Timur's mausoleum.", [m("Morning", "Shah-i-Zinda"), m("Afternoon", "Gur-e-Amir")], ["shah-i-zinda-tiles", "Tilework at Shah-i-Zinda"]),
      day("Ulugh Beg & the bazaar", "The observatory, Bibi Khanym and a family plov.", [m("Morning", "Ulugh Beg's observatory"), m("Evening", "Plov in a family home")]),
      day("Farewell", "Back to Tashkent for your flight.", [m(undefined, "Departure", "Train to Tashkent")]),
    ],
  ),
];
