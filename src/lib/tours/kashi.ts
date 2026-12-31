import { day, m, stop, tour } from "@/lib/tours/types";

/** The Varanasi journeys that had no day-by-day page of their own. */
export const kashiTours = [
  tour(
    "kashi-classic",
    "The essential Kashi, kept simple and good value: a clean stay near the ghats, the evening Aarti and a boat on the river, and a guided walk through the lanes of the old city with someone who grew up in them.",
    [stop("Varanasi", 2, "The ghats, the lanes and the river.", ["kashi-golden-hour-ghats", "The ghats of Varanasi at golden hour"])],
    [
      day(
        "Arrival & the evening Aarti",
        "Arrive, settle in near the ghats and walk down to the river for the Aarti.",
        [
          m(undefined, "Arrival", "Transfer from the airport or railway station to a clean, well-located stay"),
          m("Evening", "The Ganga Aarti", "The ceremony at Dashashwamedh, with your guide finding you a good place on the steps"),
        ],
        ["dashashwamedh-evening", "The evening Aarti at Dashashwamedh Ghat"],
      ),
      day(
        "The river at sunrise & the old city",
        "A boat along the ghats at first light, then the lanes of the old city on foot.",
        [
          m("Sunrise", "A boat on the Ganga", "From Dashashwamedh past Manikarnika as the city wakes"),
          m("Morning", "Old-city walk", "Vishwanath Gali, the temples and the chai stalls of the lanes"),
          m("Afternoon", "Free, or Sarnath", "Where the Buddha gave his first teaching, a short drive away"),
        ],
        ["kashi-boatman-sunrise", "A boatman on the Ganga at sunrise"],
      ),
      day("Farewell", "A last walk on the ghats, then onward.", [m("Morning", "Assi Ghat at first light"), m(undefined, "Departure", "Transfer to the airport or station")], ["varanasi-lane", "A lane in the old city"]),
    ],
  ),
  tour(
    "kashi-luxury",
    "Kashi in complete privacy, where luxury means access and quiet: your own boat on the river while the crowds stay on shore, VIP darshan and private rituals, a Satvik feast on a rooftop above the Aarti, and a personal chauffeur and photographer throughout.",
    [stop("Varanasi", 3, "The finest stays in Kashi, from riverside palaces to five-star rooms.", ["kashi-ghat-palaces", "Palaces along the ghats of Varanasi"])],
    [
      day(
        "Arrival & a rooftop above the Aarti",
        "Your chauffeur meets you, and the evening is spent on a private rooftop as the Aarti is performed below.",
        [
          m(undefined, "Arrival", "Met by your personal chauffeur at the airport or station"),
          m("Evening", "A private Satvik feast", "On a rooftop above the Ganga Aarti, served course by course"),
        ],
        ["aarti-priests-arches-varanasi", "Aarti priests framed by arches in Varanasi"],
      ),
      day(
        "Your own boat at sunrise & VIP darshan",
        "A private boat along the ghats at first light, then Sugam Darshan at Kashi Vishwanath and a private ritual.",
        [
          m("Sunrise", "A private sunrise boat", "Panchaganga to Harishchandra as the city wakes, with no one else on board"),
          m("Morning", "VIP Sugam Darshan", "At Kashi Vishwanath, with a temple guide"),
          m("Afternoon", "A private ritual", "A Rudrabhishek or another puja of your choosing, with a priest"),
        ],
        ["kashi-mist-boat", "A boat in the mist on the Ganga"],
      ),
      day(
        "The silk weavers & a portrait session",
        "The weavers of Madanpura, then a session with your photographer on the ghats in the golden hour.",
        [
          m("Morning", "The Silk Walk", "Madanpura's weavers, fifteen to twenty generations at the loom"),
          m("Golden hour", "A personal photographer", "Portraits on the ghats as the light turns gold"),
        ],
        ["kashi-traveller-boat", "A traveller in a boat on the Ganga"],
      ),
      day("Farewell", "A last quiet hour on the river.", [m("Morning", "Breakfast by the river"), m(undefined, "Departure", "Your chauffeur to the airport or station")]),
    ],
  ),
  tour(
    "spiritual-triangle",
    "Three of India's holiest cities in one seamless journey: the ghats and Kashi Vishwanath in Varanasi, the Triveni Sangam at Prayagraj and the banks of the Saryu at Ayodhya, with one guide across all three and every transfer and darshan arranged.",
    [
      stop("Varanasi", 2, "Kashi Vishwanath and the ghats of the Ganga.", ["kashi-golden-hour-ghats", "The ghats of Varanasi"]),
      stop("Prayagraj", 1, "Where the Ganga, the Yamuna and the unseen Saraswati meet.", ["sangam-boats-aerial", "Boats at the Triveni Sangam, Prayagraj"]),
      stop("Ayodhya", 1, "The city of Ram on the banks of the Saryu."),
    ],
    [
      day("Arrival & the Ganga Aarti", "Arrive in Varanasi and see the evening Aarti from the water.", [m(undefined, "Arrival", "Private transfer"), m("Evening", "The Ganga Aarti by boat")], ["dashashwamedh-evening", "The evening Aarti"]),
      day(
        "Kashi Vishwanath & the old city",
        "The river at sunrise, darshan at Kashi Vishwanath and the lanes around it.",
        [m("Sunrise", "A boat along the ghats"), m("Morning", "Kashi Vishwanath", "Darshan with your guide"), m("Afternoon", "Sankat Mochan & Durga Kund")],
        ["kashi-vishwanath-spire", "The spire of Kashi Vishwanath"],
      ),
      day(
        "To Prayagraj & the Sangam",
        "A drive to Prayagraj and a boat out to the meeting of the rivers.",
        [m("Morning", "Drive to Prayagraj"), m("Afternoon", "The Triveni Sangam by boat", "A holy dip, if you wish"), m("Evening", "Bade Hanuman temple")],
        ["sangam-gulls", "Gulls over the Sangam at Prayagraj"],
      ),
      day(
        "To Ayodhya & the Saryu",
        "On to Ayodhya for darshan and the evening aarti on the Saryu.",
        [m("Morning", "Drive to Ayodhya"), m("Afternoon", "Ram Janmabhoomi & Hanuman Garhi"), m("Evening", "The Saryu aarti")],
      ),
      day("Farewell", "A last darshan, then onward.", [m("Morning", "Kanak Bhawan"), m(undefined, "Departure", "Private transfer to Ayodhya airport, or back to Varanasi")]),
    ],
  ),
  tour(
    "kashi-ayodhya",
    "The city of Shiva and the city of Ram: the temples and ghats of Kashi with the Ganga Aarti, then Ayodhya for darshan and the evening aarti on the Saryu, with private transfers and curated stays in both.",
    [
      stop("Varanasi", 2, "Kashi Vishwanath and the ghats.", ["kashi-golden-hour-ghats", "The ghats of Varanasi"]),
      stop("Ayodhya", 1, "The city of Ram on the Saryu."),
    ],
    [
      day("Arrival & the Ganga Aarti", "Arrive and see the Aarti at Dashashwamedh.", [m(undefined, "Arrival", "Private transfer"), m("Evening", "The Ganga Aarti")], ["aarti-torches-dashashwamedh", "Aarti torches at Dashashwamedh"]),
      day(
        "Sunrise & Kashi Vishwanath",
        "A boat at sunrise, darshan at Kashi Vishwanath and the temples of the south of the city.",
        [m("Sunrise", "A boat along the ghats"), m("Morning", "Kashi Vishwanath"), m("Afternoon", "Sankat Mochan & Durga Kund")],
        ["kashi-boatman-sunrise", "A boatman at sunrise"],
      ),
      day("To Ayodhya", "A drive to Ayodhya, darshan and the Saryu aarti.", [m("Morning", "Drive to Ayodhya"), m("Afternoon", "Ram Janmabhoomi & Hanuman Garhi"), m("Evening", "The Saryu aarti")]),
      day("Farewell", "A last darshan, then onward.", [m("Morning", "Kanak Bhawan"), m(undefined, "Departure", "Private transfer to Ayodhya airport, or back to Varanasi")]),
    ],
  ),
];
