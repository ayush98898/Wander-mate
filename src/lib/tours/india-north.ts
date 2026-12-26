import { day, m, stop, tour } from "@/lib/tours/types";

export const indiaNorthTours = [
  /* ---------------- Braj ---------------- */
  tour(
    "braj-holi-unfiltered",
    "Holi where it began: the stick-wielding Lathmar Holi of Barsana, flowers thrown inside the temples of Vrindavan and the sweets of the season, shared with a small group of independent travellers. Festival days follow the Holi calendar, so the order is set each year.",
    [stop("Vrindavan", 3, "Krishna's childhood town, its temples and lanes alive with song in the Holi season.", ["braj-holi-vrindavan-temple", "Colour and devotees inside a temple in Vrindavan"])],
    [
      day(
        "Arrival in Vrindavan & the evening aarti",
        "Meet the group, settle in and walk to the river for the Yamuna aarti.",
        [
          m(undefined, "Arrival & welcome", "Private transfer from Delhi or Agra to Vrindavan", "Meet your host and fellow travellers"),
          m("Evening", "Aarti on the Yamuna", "Lamps on the water at Keshi Ghat as the bells ring out"),
        ],
        ["braj-holi-singers", "Singers and drummers at a Holi gathering in Braj"],
      ),
      day(
        "Lathmar Holi in Barsana",
        "A day in Barsana, where the women of the village meet the men of Nandgaon with sticks, songs and clouds of colour.",
        [
          m("Morning", "Radha Rani temple on the hill", "Songs and colour in the courtyards above the town"),
          m("Afternoon", "Lathmar Holi in the lanes", "Watch the play of sticks and shields from a safe vantage, with your host"),
          m("Evening", "Back to Vrindavan", "A quiet supper and stories of the day"),
        ],
        ["braj-holi-barsana-colour", "Clouds of colour in the lanes of Barsana"],
      ),
      day(
        "Phoolon wali Holi & a Braj food walk",
        "Holi with flower petals inside a Vrindavan temple, then a walk through the sweets and snacks of the season.",
        [
          m("Morning", "Phoolon wali Holi", "Petals showered over the crowd inside the temple"),
          m("Afternoon", "Braj food walk", "Kachori, pedas, thandai and gujiya from the old shops"),
          m("Evening", "Prem Mandir lit up", "The white marble temple and its gardens at dusk"),
        ],
        ["braj-holi-barsana-courtyard", "A temple courtyard in Barsana during Holi"],
      ),
      day(
        "Farewell",
        "A slow last morning, then onward.",
        [m("Morning", "Mangala aarti, if you wish", "The first aarti of the day at a Vrindavan temple"), m(undefined, "Departure", "Private transfer to Delhi or Agra")],
      ),
    ],
  ),
  tour(
    "vrindavan-family-darshan",
    "A gentle pilgrimage for the whole family, with elders in mind: short walks, a private car to the door and the great temples of Mathura and Vrindavan at the calmest times of day.",
    [
      stop("Vrindavan", 2, "The temples of Banke Bihari, ISKCON and Prem Mandir, and the Yamuna aarti.", ["braj-holi-vrindavan-temple", "A temple in Vrindavan"]),
      stop("Mathura & Govardhan", 0, "Krishna's birthplace and the sacred hill, visited by car from Vrindavan."),
    ],
    [
      day(
        "Arrival & Prem Mandir at dusk",
        "A comfortable drive to Vrindavan, time to rest, then Prem Mandir as its marble lights up.",
        [
          m(undefined, "Arrival", "Private transfer from Delhi or Agra, with stops when needed"),
          m("Evening", "Prem Mandir at dusk", "White marble and slowly changing light, with seating for elders"),
        ],
      ),
      day(
        "Banke Bihari, Mathura & Govardhan",
        "Darshan at Banke Bihari, Krishna Janmabhoomi in Mathura and the Govardhan parikrama by vehicle.",
        [
          m("Morning", "Banke Bihari darshan", "At a quieter hour, with your guide close by"),
          m("Midday", "Krishna Janmabhoomi, Mathura", "The temple at Krishna's birthplace", "Lunch at a simple, trusted vegetarian restaurant"),
          m("Afternoon", "Govardhan parikrama by car", "The circuit of the sacred hill, with stops at its main shrines"),
          m("Evening", "Yamuna aarti at Vishram Ghat", "Lamps on the river in Mathura"),
        ],
      ),
      day(
        "Farewell darshan",
        "A last visit to a favourite temple, then home.",
        [m("Morning", "ISKCON Vrindavan", "Kirtan and the morning darshan"), m(undefined, "Departure", "Private transfer onward")],
      ),
    ],
  ),
  tour(
    "janmashtami-in-braj",
    "Krishna's birthday in the land of his childhood: temples dressed in flowers in Vrindavan, the Yamuna aarti and the midnight celebration in Mathura, arranged so you can be there without the strain of the crowds.",
    [stop("Mathura & Vrindavan", 2, "Krishna's birthplace and childhood home, the heart of Janmashtami.", ["braj-holi-vrindavan-temple", "A temple in Vrindavan"])],
    [
      day(
        "Vrindavan dressed for the festival",
        "Arrive and see the temples of Vrindavan in their festival finery.",
        [
          m(undefined, "Arrival", "Private transfer from Delhi or Agra"),
          m("Afternoon", "Temples of Vrindavan", "Banke Bihari, Radha Raman and ISKCON, decorated for Janmashtami"),
          m("Evening", "Yamuna aarti", "Lamps on the river at Keshi Ghat"),
        ],
      ),
      day(
        "Midnight in Mathura",
        "A rested day, then the celebrations at midnight, the hour of Krishna's birth.",
        [
          m("Morning", "Rest", "A slow morning ahead of a late night"),
          m("Evening", "Mathura's old town", "Tableaux, music and the gathering crowds"),
          m("Midnight", "The birth celebration", "Bells, conches and the first darshan of the newborn Krishna, from a vantage your guide arranges"),
        ],
      ),
      day(
        "Nandotsav & farewell",
        "The morning after, when Braj celebrates the birth with song and sweets.",
        [m("Morning", "Nandotsav", "The joyful morning-after celebrations"), m(undefined, "Departure", "Private transfer onward")],
      ),
    ],
  ),

  /* ---------------- Rishikesh ---------------- */
  tour(
    "ganga-stillness",
    "Days shaped by the river: yoga at sunrise with a teacher of your own, meditation in a cave on a quiet bank and the evening aarti at Parmarth Niketan. Time is left open, so the stillness can do its work.",
    [stop("Rishikesh", 3, "The yoga town on the Ganga, where the river leaves the Himalaya.", ["rishikesh-tera-manzil-ganga", "Temples above the Ganga at Rishikesh"])],
    [
      day(
        "Arrival on the river",
        "Arrive, settle into a riverside retreat and walk to the evening aarti.",
        [
          m(undefined, "Arrival", "Private transfer from Dehradun airport or Haridwar station"),
          m("Evening", "Aarti at Parmarth Niketan", "Fire, song and the river at dusk", "A seat near the front, arranged for you"),
        ],
        ["rishikesh-triveni-aarti", "The evening aarti on the Ganga at Rishikesh"],
      ),
      day(
        "Sunrise yoga & Vashishtha Gufa",
        "A private yoga class at sunrise, then meditation in the cave of the sage Vashishtha upstream.",
        [
          m("Sunrise", "Yoga with your teacher", "A class shaped to your practice, by the river"),
          m("Late morning", "Vashishtha Gufa", "A quiet cave on the bank, and time to sit"),
          m("Afternoon", "Rest", "Ayurvedic treatments or a riverside walk, if you wish"),
        ],
        ["rishikesh-valley-sunset", "The Rishikesh valley at sunset"],
      ),
      day(
        "The bridges & the old ashrams",
        "Yoga again, then the suspension bridges, the old ashrams and the ruins where the Beatles stayed.",
        [
          m("Sunrise", "Yoga & pranayama"),
          m("Morning", "Lakshman Jhula & Ram Jhula", "The bridges and the temples between them"),
          m("Afternoon", "The Beatles Ashram", "The painted ruins of the old meditation centre in the forest"),
        ],
        ["rishikesh-suspension-bridge", "A suspension bridge over the Ganga at Rishikesh"],
      ),
      day(
        "A last morning by the river",
        "A final class and a quiet hour on the ghat.",
        [m("Sunrise", "Final yoga class"), m(undefined, "Departure", "Private transfer onward")],
      ),
    ],
  ),
  tour(
    "haridwar-rishikesh-darshan",
    "Two holy towns on the Ganga: the great evening aarti at Har Ki Pauri in Haridwar, Mansa Devi on the hill above it, and the forest shrine of Neelkanth Mahadev above Rishikesh.",
    [
      stop("Haridwar", 1, "Where the Ganga reaches the plains, and the great aarti at Har Ki Pauri.", ["haridwar-har-ki-pauri", "Har Ki Pauri ghat at Haridwar"]),
      stop("Rishikesh", 1, "Temples, bridges and ashrams on the river below the hills.", ["rishikesh-shiva-statue", "The Shiva statue on the Ganga at Rishikesh"]),
    ],
    [
      day(
        "Haridwar & the aarti at Har Ki Pauri",
        "Arrive in Haridwar, ride the ropeway to Mansa Devi and take your place for the evening aarti.",
        [
          m(undefined, "Arrival", "Private transfer from Dehradun airport or Haridwar station"),
          m("Afternoon", "Mansa Devi by ropeway", "The hilltop temple and views over the river"),
          m("Evening", "Ganga aarti at Har Ki Pauri", "Thousands of lamps set on the water", "Your guide finds you a good place on the steps"),
        ],
        ["haridwar-har-ki-pauri", "The aarti at Har Ki Pauri, Haridwar"],
      ),
      day(
        "Neelkanth Mahadev & Rishikesh",
        "Up through the forest to Neelkanth Mahadev, then the temples and bridges of Rishikesh.",
        [
          m("Morning", "Neelkanth Mahadev", "A drive through the forested hills to the Shiva temple"),
          m("Afternoon", "Rishikesh", "Ram Jhula, Lakshman Jhula and the riverside temples"),
          m("Evening", "Aarti at Triveni Ghat", "The evening ceremony in Rishikesh"),
        ],
        ["rishikesh-triveni-aarti", "The aarti at Triveni Ghat, Rishikesh"],
      ),
      day(
        "Farewell",
        "A dip or a quiet hour at the river, then onward.",
        [m("Morning", "Morning on the ghat"), m(undefined, "Departure", "Private transfer onward")],
      ),
    ],
  ),
  tour(
    "ganga-source-to-kashi",
    "The Ganga's journey, followed downstream: the confluence at Devprayag where the river takes its name, the yoga town of Rishikesh, the great aarti of Haridwar and, to finish, the ghats of Kashi.",
    [
      stop("Devprayag", 1, "Where the Alaknanda and Bhagirathi meet and become the Ganga."),
      stop("Rishikesh", 2, "Yoga, ashrams and the evening aarti on the river.", ["rishikesh-tera-manzil-ganga", "Temples above the Ganga at Rishikesh"]),
      stop("Haridwar", 1, "The great aarti at Har Ki Pauri.", ["haridwar-har-ki-pauri", "Har Ki Pauri ghat at Haridwar"]),
      stop("Varanasi", 3, "The ghats of Kashi, the oldest living city on the river.", ["kashi-golden-hour-ghats", "The ghats of Varanasi at golden hour"]),
    ],
    [
      day(
        "Up the valley to Devprayag",
        "From Dehradun, a drive up the river valley to the confluence at Devprayag.",
        [
          m("Morning", "Arrival & the drive north", "Private car along the river into the hills"),
          m("Afternoon", "The Devprayag confluence", "The green Bhagirathi and the grey Alaknanda meeting below the town", "The old Raghunath temple above the sangam"),
        ],
      ),
      day(
        "Down to Rishikesh",
        "Back down the valley to Rishikesh, and the aarti at Parmarth Niketan.",
        [
          m("Morning", "Drive to Rishikesh", "Stops at viewpoints over the river"),
          m("Evening", "Aarti at Parmarth Niketan", "Fire and song on the riverbank"),
        ],
        ["rishikesh-triveni-aarti", "The evening aarti at Rishikesh"],
      ),
      day(
        "Yoga & the old ashrams",
        "Sunrise yoga, the bridges and ashrams of Rishikesh, and the afternoon free.",
        [
          m("Sunrise", "Yoga with a teacher", "A private class by the river"),
          m("Morning", "Lakshman Jhula & the Beatles Ashram", "The bridges, the temples and the painted ruins in the forest"),
        ],
        ["rishikesh-suspension-bridge", "A suspension bridge over the Ganga at Rishikesh"],
      ),
      day(
        "Haridwar & Har Ki Pauri",
        "On to Haridwar, Mansa Devi by ropeway and the great evening aarti.",
        [
          m("Afternoon", "Mansa Devi", "The hilltop temple by ropeway"),
          m("Evening", "Aarti at Har Ki Pauri", "Lamps set on the water by thousands of hands"),
        ],
        ["haridwar-har-ki-pauri", "The aarti at Har Ki Pauri"],
      ),
      day(
        "To Kashi & the Ganga Aarti",
        "A flight to Varanasi, and the evening Aarti at Dashashwamedh from the water.",
        [
          m("Morning", "Fly to Varanasi", "Private transfers at both ends"),
          m("Evening", "The Ganga Aarti by boat", "The ceremony at Dashashwamedh from a private boat"),
        ],
        ["dashashwamedh-evening", "The evening Aarti at Dashashwamedh Ghat"],
      ),
      day(
        "Sunrise on the ghats",
        "The river at first light, the temples of the old city and the lanes around them.",
        [
          m("Sunrise", "A private boat along the ghats", "Bathers, priests and the city waking up"),
          m("Morning", "Kashi Vishwanath & the old city", "Darshan and a walk through the lanes"),
          m("Afternoon", "Sarnath", "Where the Buddha gave his first teaching"),
        ],
        ["kashi-boatman-sunrise", "A boatman on the Ganga at sunrise in Varanasi"],
      ),
      day(
        "Assi at dawn & the silk weavers",
        "Subah-e-Banaras at Assi Ghat, then the handlooms of the weavers' quarter.",
        [
          m("First light", "Subah-e-Banaras at Assi", "Music, chanting and yoga on the ghat"),
          m("Afternoon", "The silk weavers", "Handlooms at work in the old quarter"),
        ],
        ["morning-ritual-ghat", "A morning ritual on the ghats of Varanasi"],
      ),
      day(
        "Farewell to the river",
        "A last walk on the ghats, then onward.",
        [m("Morning", "A final ghat walk"), m(undefined, "Departure", "Private transfer to the airport or station")],
      ),
    ],
  ),

  /* ---------------- Agra ---------------- */
  tour(
    "taj-at-first-light",
    "The Taj Mahal at its quietest and most beautiful: at sunrise, when the marble turns from grey to rose, and at sunset from the moonlight garden across the river. Agra Fort fills the hours between.",
    [stop("Agra", 2, "The city of the Taj, the Red Fort of Agra and the gardens on the Yamuna.", ["agra-taj-dawn", "The Taj Mahal at dawn"])],
    [
      day(
        "Agra Fort & sunset from Mehtab Bagh",
        "Arrive, see Agra Fort, then watch the sun set behind the Taj from across the Yamuna.",
        [
          m(undefined, "Arrival", "Private transfer from Delhi, or from Agra station"),
          m("Afternoon", "Agra Fort with your guide", "The red sandstone fort of the Mughal emperors", "The marble pavilion where Shah Jahan saw out his last years, looking towards the Taj"),
          m("Sunset", "Mehtab Bagh", "The moonlight garden facing the Taj across the river"),
        ],
        ["agra-fort-jahangiri-mahal", "The Jahangiri Mahal inside Agra Fort"],
      ),
      day(
        "The Taj Mahal at sunrise",
        "The Taj as the gates open, with time to see the marble change colour, then a slow afternoon.",
        [
          m("Sunrise", "The Taj Mahal", "Inside the gates at opening, before the crowds", "The inlay, the calligraphy and the story of Mumtaz Mahal"),
          m("Afternoon", "Itimad-ud-Daulah", "The 'Baby Taj', a jewel box of inlaid marble on the river"),
          m("Evening", "Free", "Dinner with a view of the Taj from a rooftop, if you wish"),
        ],
        ["taj-mahal-sunrise", "The Taj Mahal at sunrise"],
      ),
      day(
        "Farewell",
        "A slow breakfast and your transfer onward.",
        [m(undefined, "Departure", "Private transfer to Delhi or onward")],
      ),
    ],
  ),
  tour(
    "mughal-heartland",
    "Three capitals of one empire, in order: Humayun's Tomb in Delhi, the Taj Mahal and Agra Fort, and Akbar's red city of Fatehpur Sikri, with a historian to tie the story together.",
    [
      stop("Delhi", 2, "Humayun's Tomb, the Red Fort and the old city of Shahjahanabad.", ["humayun-tomb-facade-sky", "Humayun's Tomb in Delhi"]),
      stop("Agra", 2, "The Taj Mahal, Agra Fort and Fatehpur Sikri.", ["agra-taj-gardens", "The Taj Mahal from its gardens"]),
    ],
    [
      day(
        "Arrival in Delhi",
        "Arrive and settle in, with an evening drive through Lutyens' Delhi.",
        [m(undefined, "Arrival", "Private transfer from the airport"), m("Evening", "India Gate lit up", "A drive past the ceremonial avenues of New Delhi")],
        ["delhi-india-gate-night", "India Gate at night"],
      ),
      day(
        "Humayun's Tomb & Shahjahanabad",
        "The tomb that inspired the Taj, then the Red Fort and Jama Masjid in the walled city.",
        [
          m("Morning", "Humayun's Tomb", "The first great garden tomb of the Mughals"),
          m("Afternoon", "Red Fort & Jama Masjid", "Shah Jahan's palace-fortress and the great mosque facing it"),
          m("Evening", "Chandni Chowk", "A rickshaw ride through the old bazaar"),
        ],
        ["humayun-tomb-night-reflection", "Humayun's Tomb reflected at night"],
      ),
      day(
        "To Agra & the fort",
        "The drive to Agra, Agra Fort in the afternoon and sunset across the river from the Taj.",
        [
          m("Morning", "Drive to Agra", "By the expressway"),
          m("Afternoon", "Agra Fort", "Akbar's fort and Shah Jahan's marble palaces"),
          m("Sunset", "Mehtab Bagh", "The Taj from across the Yamuna"),
        ],
        ["agra-fort-walls", "The red walls of Agra Fort"],
      ),
      day(
        "The Taj at sunrise & Fatehpur Sikri",
        "The Taj Mahal as the gates open, then Akbar's abandoned capital of red sandstone.",
        [
          m("Sunrise", "The Taj Mahal", "Inside at opening, before the crowds"),
          m("Afternoon", "Fatehpur Sikri", "The Buland Darwaza, the Diwan-i-Khas and the tomb of Salim Chishti"),
        ],
        ["fatehpur-sikri-diwan-i-khas", "The Diwan-i-Khas at Fatehpur Sikri"],
      ),
      day(
        "Farewell",
        "Back to Delhi for your flight, or onward to Rajasthan.",
        [m(undefined, "Departure", "Private transfer to Delhi airport, or on to Jaipur")],
      ),
    ],
  ),
  tour(
    "marble-and-memory",
    "The Taj Mahal and the craft that made it: a morning with a family of pietra dura inlayers, the jewel-like tomb of Itimad-ud-Daulah and Akbar's resting place at Sikandra.",
    [stop("Agra", 3, "The Taj, its sister tombs and the workshops that keep the Mughal inlay craft alive.", ["agra-itimad-ud-daulah", "The tomb of Itimad-ud-Daulah"])],
    [
      day(
        "Arrival & sunset at Mehtab Bagh",
        "Arrive in Agra and see the Taj first from across the river.",
        [m(undefined, "Arrival", "Private transfer from Delhi or the station"), m("Sunset", "Mehtab Bagh", "The Taj from the moonlight garden")],
      ),
      day(
        "The Taj at sunrise & a pietra dura workshop",
        "The Taj at opening, then a family workshop where marble is still inlaid by hand.",
        [
          m("Sunrise", "The Taj Mahal", "The inlay up close, with your guide"),
          m("Afternoon", "A pietra dura workshop", "Watch stones cut and set by hand, and try a simple piece yourself"),
        ],
        ["taj-mahal-fog", "The Taj Mahal in morning mist"],
      ),
      day(
        "Itimad-ud-Daulah & Sikandra",
        "The 'Baby Taj' on the river and Akbar's tomb in its deer park.",
        [
          m("Morning", "Itimad-ud-Daulah", "The first tomb in India faced entirely in inlaid marble"),
          m("Afternoon", "Akbar's tomb at Sikandra", "Gateways, gardens and the emperor's resting place"),
          m("Evening", "Agra Fort", "The palaces at golden hour"),
        ],
        ["agra-itimad-ud-daulah", "Inlaid marble at Itimad-ud-Daulah"],
      ),
      day("Farewell", "Onward from Agra.", [m(undefined, "Departure", "Private transfer to Delhi or onward")]),
    ],
  ),

  /* ---------------- Delhi ---------------- */
  tour(
    "seven-cities-of-delhi",
    "Delhi is many cities built over one another. Over three days a historian takes you through them in order, from the Qutub Minar to the walled city of Shah Jahan and the boulevards of New Delhi.",
    [stop("Delhi", 3, "Seven capitals, from Mehrauli to Lutyens' New Delhi.", ["delhi-qutub-minar-twilight", "The Qutub Minar at twilight"])],
    [
      day(
        "Mehrauli & the Qutub Minar",
        "The first cities: the Qutub complex and the ruins of Mehrauli.",
        [
          m(undefined, "Arrival", "Private transfer from the airport"),
          m("Afternoon", "The Qutub Minar", "The tower of victory and the iron pillar"),
          m("Sunset", "Mehrauli Archaeological Park", "Tombs and step-wells among the trees"),
        ],
        ["delhi-qutub-minar-twilight", "The Qutub Minar at twilight"],
      ),
      day(
        "Tughlaqabad, Purana Qila & Humayun's Tomb",
        "The fortress cities of the sultans and the first Mughal garden tomb.",
        [
          m("Morning", "Tughlaqabad", "The vast ruined walls of a 14th-century capital"),
          m("Midday", "Purana Qila", "The old fort of Humayun and Sher Shah"),
          m("Afternoon", "Humayun's Tomb", "The tomb that set the pattern for the Taj"),
        ],
        ["humayun-tomb-facade-sky", "Humayun's Tomb in Delhi"],
      ),
      day(
        "Shahjahanabad & New Delhi",
        "The walled city of Shah Jahan, then the imperial avenues of New Delhi.",
        [
          m("Morning", "Red Fort & Jama Masjid", "The palace-fortress and the great mosque"),
          m("Midday", "Chandni Chowk", "Rickshaws, spice markets and a food stop"),
          m("Evening", "New Delhi", "Rashtrapati Bhavan, Rajpath and India Gate lit up"),
        ],
        ["red-fort-lahori-gate", "The Lahori Gate of the Red Fort"],
      ),
      day("Farewell", "Onward from Delhi.", [m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),
  tour(
    "old-delhi-after-dark",
    "The walled city at its liveliest, after the heat of the day: food in the lanes of Chandni Chowk, the Jama Masjid at sunset and qawwali at Nizamuddin, shared with a small group of travellers.",
    [stop("Delhi", 2, "Shahjahanabad, the old walled city, and the shrine of Nizamuddin.", ["jama-masjid-arch", "An arch of the Jama Masjid"])],
    [
      day(
        "Jama Masjid at sunset & a Chandni Chowk food walk",
        "Meet the group, then the great mosque at sunset and dinner on foot through the lanes.",
        [
          m(undefined, "Arrival & welcome", "Meet your host and the group"),
          m("Sunset", "Jama Masjid", "The courtyard and minarets as the light goes"),
          m("Evening", "Chandni Chowk food walk", "Kebabs, parathas, jalebi and kulfi from shops generations old"),
        ],
        ["jama-masjid-eid-sunset", "The Jama Masjid at sunset"],
      ),
      day(
        "Qawwali at Nizamuddin",
        "A free day, then the evening qawwali at the shrine of Nizamuddin Auliya.",
        [
          m("Morning", "Free", "Rest, or explore Lodhi Garden"),
          m("Evening", "Nizamuddin Dargah", "Rose petals, lamps and qawwali in the courtyard", "Thursday evenings are the liveliest"),
        ],
      ),
      day("Farewell", "Onward from Delhi.", [m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),
  tour(
    "sufi-delhi",
    "The Delhi of the Sufi saints and poets: qawwali at Nizamuddin, the shrines and ruins of Mehrauli, and the haveli of the poet Ghalib in the old city.",
    [stop("Delhi", 2, "Dargahs, music and poetry across seven centuries.", ["humayun-tomb-palms", "Humayun's Tomb among palms, close to Nizamuddin"])],
    [
      day(
        "Nizamuddin & an evening of qawwali",
        "The shrine of Nizamuddin Auliya and his poet Amir Khusrau, and qawwali as the lamps are lit.",
        [
          m(undefined, "Arrival", "Private transfer from the airport"),
          m("Afternoon", "Nizamuddin Basti", "The lanes, the step-well and the shrine of Amir Khusrau"),
          m("Evening", "Qawwali at the dargah", "Devotional song in the courtyard"),
        ],
      ),
      day(
        "Mehrauli & Ghalib's haveli",
        "The shrine of Qutbuddin Bakhtiyar Kaki and the ruins of Mehrauli, then the poet Ghalib's house in Ballimaran.",
        [
          m("Morning", "Mehrauli", "The dargah of Bakhtiyar Kaki and the Jamali Kamali mosque"),
          m("Afternoon", "Ghalib ki Haveli", "The poet's home in the lanes of the old city, with a reading of his verse"),
        ],
      ),
      day("Farewell", "Onward from Delhi.", [m(undefined, "Departure", "Private transfer to the airport")]),
    ],
  ),

  /* ---------------- Amritsar ---------------- */
  tour(
    "golden-temple-at-dawn",
    "The Golden Temple through a full day of its life: the Palki Sahib procession before dawn, seva in the great community kitchen and the temple shining on its pool at night.",
    [stop("Amritsar", 2, "The Harmandir Sahib and the old city around it.", ["golden-temple-evening", "The Golden Temple in the evening"])],
    [
      day(
        "Arrival & the temple by night",
        "Arrive, settle in near the old city and see the temple lit on the water.",
        [
          m(undefined, "Arrival", "Private transfer from the airport or station"),
          m("Evening", "The Golden Temple by night", "The gold reflected in the sacred pool"),
          m("Night", "Sukhasan", "The Guru Granth Sahib carried to its resting place for the night"),
        ],
        ["golden-temple-night", "The Golden Temple at night"],
      ),
      day(
        "Palki Sahib, seva & the old city",
        "The dawn procession, an hour of seva in the langar, then Jallianwala Bagh and the lanes.",
        [
          m("Before dawn", "Palki Sahib", "The scripture carried in procession into the temple"),
          m("Morning", "Seva in the langar", "Help prepare the meal served free to tens of thousands each day"),
          m("Afternoon", "Jallianwala Bagh & the old city", "The memorial garden and the bazaars around it"),
          m("Sunset", "Attari–Wagah, if you wish", "The border ceremony at sunset"),
        ],
        ["golden-temple-pool", "The Golden Temple across its pool"],
      ),
      day("Farewell", "A kulcha breakfast and onward.", [m("Morning", "Amritsari kulcha breakfast"), m(undefined, "Departure", "Private transfer onward")]),
    ],
  ),
  tour(
    "punjab-heritage-trail",
    "Amritsar and the Punjab countryside: the Golden Temple, Jallianwala Bagh, the border ceremony at Wagah and two nights on a farm, among the wheat and mustard fields.",
    [
      stop("Amritsar", 2, "The Golden Temple, the old city and the Wagah border.", ["amritsar-golden-temple-dusk", "The Golden Temple at dusk"]),
      stop("A Punjab farm stay", 2, "Village life, fields and home cooking in rural Punjab."),
    ],
    [
      day(
        "Arrival & the Golden Temple by night",
        "Arrive and see the temple as it is lit for the evening.",
        [m(undefined, "Arrival", "Private transfer from the airport"), m("Evening", "The Golden Temple by night", "And the Sukhasan ceremony")],
        ["golden-temple-night", "The Golden Temple at night"],
      ),
      day(
        "Jallianwala Bagh & the Wagah ceremony",
        "The old city and its memorial, then the border ceremony at sunset.",
        [
          m("Morning", "Palki Sahib & the langar", "The dawn procession and the community kitchen"),
          m("Midday", "Jallianwala Bagh & the Partition Museum", "Two chapters of Punjab's 20th century"),
          m("Sunset", "Attari–Wagah", "The flag-lowering ceremony at the border"),
        ],
        ["amritsar-golden-temple-aerial-dusk", "Amritsar's Golden Temple from above at dusk"],
      ),
      day(
        "Into the fields",
        "A drive into the countryside to a family farm.",
        [
          m("Morning", "Drive to the farm", "Through villages and fields"),
          m("Afternoon", "Life on the farm", "The fields, the animals and a tractor ride"),
          m("Evening", "A Punjabi supper", "Makki di roti and sarson da saag, in season, by the hearth"),
        ],
      ),
      day(
        "Village Punjab",
        "A day at village pace: a gurdwara, the kitchen and the fields.",
        [m("Morning", "The village gurdwara"), m("Afternoon", "Cooking with the family", "Learn the dishes of the Punjab kitchen")],
      ),
      day("Farewell", "Back to Amritsar for your journey home.", [m(undefined, "Departure", "Private transfer to Amritsar")]),
    ],
  ),
  tour(
    "amritsari-by-the-plate",
    "Amritsar through its food, with a small group of travellers: kulchas from the tandoor, lassi in steel tumblers, dhabas of the old city and the langar of the Golden Temple, where everyone eats together.",
    [stop("Amritsar", 2, "The kitchens and dhabas of the old city.", ["golden-temple-arch", "An arch at the Golden Temple"])],
    [
      day(
        "Old-city food walk",
        "Meet the group, then an evening walk through the old city's food streets.",
        [
          m(undefined, "Arrival & welcome", "Meet your host and the group"),
          m("Evening", "Old-city food walk", "Fish, tikki, jalebi and phirni from long-running stalls", "The Golden Temple lit at night on the way"),
        ],
        ["golden-temple-night", "The Golden Temple at night"],
      ),
      day(
        "Kulchas, lassi & the langar",
        "Breakfast kulchas, the langar of the Golden Temple and an afternoon among the dhabas.",
        [
          m("Morning", "Amritsari kulcha", "Stuffed bread from the tandoor, with chole and butter"),
          m("Midday", "Langar at the Golden Temple", "Eat with thousands, seated on the floor, and help in the kitchen"),
          m("Afternoon", "Lassi & the dhabas", "A tall glass of lassi and the city's most loved dhabas"),
        ],
      ),
      day("Farewell", "A last breakfast and onward.", [m(undefined, "Departure", "Private transfer onward")]),
    ],
  ),

  /* ---------------- Ladakh ---------------- */
  tour(
    "monasteries-of-the-indus",
    "The great monasteries along the Indus, at the hour of morning prayer: Thiksey, Hemis and the thousand-year-old murals of Alchi, with the first days kept slow so your body can adjust to the altitude.",
    [stop("Leh", 5, "The old capital of Ladakh, and the monasteries along the Indus valley.", ["ladakh-namgyal-tsemo-leh", "Namgyal Tsemo above Leh"])],
    [
      day(
        "Arrival in Leh & rest",
        "Fly into Leh and rest: the first day at altitude is kept free.",
        [m(undefined, "Arrival", "Private transfer from Leh airport"), m("Afternoon", "Rest", "Tea, water and an easy afternoon to acclimatise")],
      ),
      day(
        "Leh at an easy pace",
        "A gentle day in Leh: the palace, the old town and the Shanti Stupa at sunset.",
        [
          m("Morning", "Leh Palace & the old town", "A short walk through the mud-brick lanes"),
          m("Sunset", "Shanti Stupa", "The white stupa above the town"),
        ],
        ["ladakh-shanti-stupa", "The Shanti Stupa above Leh"],
      ),
      day(
        "Morning prayers at Thiksey & Hemis",
        "The morning puja at Thiksey, then Hemis, the largest monastery in Ladakh.",
        [
          m("Early morning", "Thiksey puja", "Horns, drums and chanting as the monks gather"),
          m("Late morning", "Shey Palace", "The old summer palace and its great Buddha"),
          m("Afternoon", "Hemis", "Courtyards, thangkas and the monastery museum"),
        ],
        ["thiksey-monastery-hill", "Thiksey Monastery on its hill"],
      ),
      day(
        "Alchi & the lower Indus",
        "Down the Indus to Alchi and its murals, with Likir and the confluence at Nimmu on the way.",
        [
          m("Morning", "The Indus–Zanskar confluence", "Two rivers of different colours meeting"),
          m("Midday", "Alchi", "Murals and wood carvings nearly a thousand years old"),
          m("Afternoon", "Likir", "A hilltop monastery with a great golden Maitreya"),
        ],
      ),
      day(
        "A Ladakhi kitchen & a free afternoon",
        "Cook with a Ladakhi family, then an afternoon at your own pace.",
        [m("Morning", "A Ladakhi kitchen", "Thukpa, momos and butter tea in a family home"), m("Afternoon", "Free", "The bazaar, a café or rest")],
      ),
      day("Farewell", "An early flight out of Leh.", [m(undefined, "Departure", "Private transfer to Leh airport")]),
    ],
  ),
  tour(
    "hemis-festival",
    "The Hemis festival, when masked monks dance the cham in the monastery courtyard to honour Guru Padmasambhava. The journey allows two days to acclimatise in Leh before the festival begins.",
    [stop("Leh", 5, "Leh and the monastery of Hemis in the Indus valley.", ["thiksey-stupas-flags", "Stupas and prayer flags in Ladakh"])],
    [
      day("Arrival & rest", "Fly into Leh and rest.", [m(undefined, "Arrival", "Private transfer from Leh airport"), m("Afternoon", "Rest & acclimatise")]),
      day(
        "Leh Palace & the old town",
        "An easy day in Leh to let your body adjust.",
        [m("Morning", "Leh Palace", "The nine-storey palace above the town"), m("Sunset", "Shanti Stupa")],
        ["ladakh-namgyal-tsemo-leh", "Namgyal Tsemo above Leh"],
      ),
      day(
        "The Hemis festival, first day",
        "The first day of the cham dances in the courtyard at Hemis.",
        [
          m("Morning", "Drive to Hemis", "Along the Indus valley"),
          m("Late morning", "The cham dances", "Masked monks, drums and long horns in the courtyard", "A good place to watch, arranged by your guide"),
        ],
      ),
      day(
        "The second day, Shey & Thiksey",
        "More dances at Hemis, or the palace at Shey and the monastery at Thiksey.",
        [m("Morning", "Hemis, or Thiksey's morning puja"), m("Afternoon", "Shey Palace", "The old summer palace and its Buddha")],
        ["thiksey-aerial", "Thiksey Monastery from above"],
      ),
      day("A slow day", "Rest, the bazaar, or a Ladakhi kitchen.", [m("Morning", "A Ladakhi kitchen", "Cook with a family"), m("Afternoon", "Free")]),
      day("Farewell", "An early flight out of Leh.", [m(undefined, "Departure", "Private transfer to Leh airport")]),
    ],
  ),
  tour(
    "nubra-and-the-high-passes",
    "Over Khardung La to the sand dunes and monasteries of the Nubra valley, then along the Shyok river to the blue lake of Pangong Tso, with time in Leh at both ends to adjust to the altitude.",
    [
      stop("Leh", 3, "The old capital, at the start and end of the journey.", ["ladakh-namgyal-tsemo-leh", "Namgyal Tsemo above Leh"]),
      stop("Nubra Valley", 2, "Dunes, the double-humped camels of Hunder and Diskit Monastery.", ["ladakh-nubra-valley", "The Nubra valley in Ladakh"]),
      stop("Pangong Tso", 1, "A high lake that changes colour through the day.", ["ladakh-pangong-reflection", "Mountains reflected in Pangong Tso"]),
      stop("Leh", 1, "A last night in Leh before the flight out."),
    ],
    [
      day("Arrival & rest", "Fly into Leh and rest.", [m(undefined, "Arrival", "Private transfer from Leh airport"), m("Afternoon", "Rest & acclimatise")]),
      day(
        "Leh at an easy pace",
        "The palace and old town, and the Shanti Stupa at sunset.",
        [m("Morning", "Leh Palace & the old town"), m("Sunset", "Shanti Stupa")],
        ["ladakh-shanti-stupa", "The Shanti Stupa above Leh"],
      ),
      day(
        "Thiksey & Hemis",
        "The monasteries of the Indus valley, to finish acclimatising.",
        [m("Early morning", "Thiksey puja"), m("Afternoon", "Hemis")],
        ["thiksey-monastery-hill", "Thiksey Monastery"],
      ),
      day(
        "Over Khardung La to Nubra",
        "Over one of the highest roads in the world and down into the Nubra valley.",
        [
          m("Morning", "Khardung La", "A short stop at the top for the view"),
          m("Afternoon", "Diskit Monastery", "The hilltop monastery and its great Maitreya Buddha"),
        ],
        ["ladakh-nubra-valley", "The Nubra valley"],
      ),
      day(
        "The dunes of Hunder",
        "A morning among the dunes and a slow afternoon in the valley.",
        [m("Morning", "Hunder dunes", "The double-humped Bactrian camels on the sand"), m("Afternoon", "A Nubra village walk")],
      ),
      day(
        "Along the Shyok to Pangong Tso",
        "A long, spectacular drive along the Shyok river to the lake.",
        [m("Day", "The Shyok valley road", "With stops along the way"), m("Evening", "Pangong Tso", "The lake as the light changes")],
        ["ladakh-pangong-reflection", "Pangong Tso"],
      ),
      day(
        "Over Chang La to Leh",
        "Sunrise on the lake, then back to Leh over Chang La.",
        [m("Sunrise", "The lake at first light"), m("Afternoon", "Chang La & back to Leh")],
      ),
      day("Farewell", "An early flight out of Leh.", [m(undefined, "Departure", "Private transfer to Leh airport")]),
    ],
  ),
];
