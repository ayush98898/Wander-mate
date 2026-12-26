import { day, m, stop, tour } from "@/lib/tours/types";

export const rajputanaTours = [
  tour(
    "rajputana-in-private",
    "Three great cities of Rajasthan at an unhurried pace: the lakes of Udaipur, the blue city below Mehrangarh and the pink city of Jaipur, joined by the hill fort of Kumbhalgarh and the marble temple at Ranakpur. A private historian brings each fort and palace to life.",
    [
      stop("Udaipur", 3, "The city of lakes: palaces on the water, painted havelis and evenings on Lake Pichola.", ["udaipur-lake-palace", "The Lake Palace on Lake Pichola"]),
      stop("Kumbhalgarh & Ranakpur", 1, "A hill fort with one of the longest walls in the world, and a marble Jain temple in the forest."),
      stop("Jodhpur", 2, "The blue city, spread below the cliff-top fort of Mehrangarh.", ["jodhpur-blue-city-aerial", "The blue houses of Jodhpur below Mehrangarh"]),
      stop("Jaipur", 2, "The pink city of bazaars and palaces, with Amber Fort in the hills above.", ["jaipur-hawa-mahal-facade", "The pink facade of the Hawa Mahal"]),
    ],
    [
      day(
        "Arrival in Udaipur & sunset on Lake Pichola",
        "Arrive and settle into your heritage hotel. In the evening, a private boat on Lake Pichola as the palaces turn gold.",
        [
          m(undefined, "Arrival & check-in", "Private transfer from the airport or station to your heritage hotel", "A welcome and a short briefing with your travel host"),
          m("Afternoon", "Rest & settle in", "Time to unwind after the journey"),
          m("Sunset", "A private boat on Lake Pichola", "The City Palace, Jag Mandir and the Lake Palace from the water", "The ghats and havelis lit up as the light fades"),
        ],
        ["udaipur-pichola-waterfront-dusk", "The Udaipur waterfront on Lake Pichola at dusk"],
      ),
      day(
        "The City Palace & the old city",
        "A morning in the City Palace with your historian, then the lanes of the old city, a painters' workshop and folk dance at Bagore ki Haveli.",
        [
          m("Morning", "City Palace with a private historian", "Courtyards, mirrored halls and balconies over the lake", "The story of the Mewar dynasty, told room by room"),
          m("Midday", "Jagdish Temple & the old-city lanes", "A carved 17th-century temple a short walk from the palace", "Lunch at a rooftop above the lake"),
          m("Afternoon", "A miniature painting studio", "Watch artists work with fine brushes and natural pigments"),
          m("Evening", "Folk dance at Bagore ki Haveli", "Rajasthani music and dance in an 18th-century haveli by the water"),
        ],
        ["udaipur-city-palace-aerial", "The City Palace of Udaipur above Lake Pichola"],
      ),
      day(
        "Gardens, temples & a slow afternoon",
        "The garden of the maidens and the ancient temples of Eklingji and Nagda outside the city, with the afternoon left free.",
        [
          m("Morning", "Saheliyon ki Bari", "Fountains, lotus pools and marble pavilions laid out for the royal ladies"),
          m("Late morning", "Eklingji & Nagda", "The family temple of the Mewar rulers, and the carved Sas-Bahu temples by a quiet lake"),
          m("Afternoon", "Free time", "A spa, a swim or the bazaars around the clock tower"),
        ],
        ["udaipur-jag-mandir", "Jag Mandir palace on its island in Lake Pichola"],
      ),
      day(
        "Over the Aravallis to Kumbhalgarh",
        "A scenic drive into the hills to Kumbhalgarh, a fort ringed by a vast wall, with the evening on the ramparts.",
        [
          m("Morning", "Drive through the Aravalli hills", "Private car and driver, with stops in village country along the way"),
          m("Afternoon", "Kumbhalgarh Fort", "Walk a stretch of the wall that winds for miles over the hills", "The palace at the top, with views towards the Thar"),
          m("Evening", "Sunset on the ramparts", "The fort's light-and-sound show, where it runs"),
        ],
      ),
      day(
        "Ranakpur's marble temple & on to Jodhpur",
        "The great Jain temple at Ranakpur in the morning light, then the drive to Jodhpur and an evening in the bazaar.",
        [
          m("Morning", "The Jain temple at Ranakpur", "A forest of carved marble pillars, said to number 1,444, no two alike"),
          m("Afternoon", "Drive to Jodhpur", "Check in at a heritage hotel below the fort"),
          m("Evening", "Sardar Market & the clock tower", "Spices, textiles and lassi in the old bazaar"),
        ],
        ["jodhpur-clock-tower", "The clock tower in Jodhpur's Sardar Market"],
      ),
      day(
        "Mehrangarh & the blue city",
        "Mehrangarh with your historian, the marble cenotaph of Jaswant Thada and a walk down through the blue lanes to the stepwell.",
        [
          m("Morning", "Mehrangarh Fort", "Palaces, armouries and painted rooms high on the cliff", "The fort's museum with its palanquins and miniatures"),
          m("Midday", "Jaswant Thada", "A white marble memorial above a small lake"),
          m("Afternoon", "The blue city on foot", "Down through the indigo lanes of Brahmpuri", "Toorji ka Jhalra, a restored 18th-century stepwell"),
        ],
        ["jodhpur-mehrangarh-arches", "Carved arches inside Mehrangarh Fort"],
      ),
      day(
        "Across Rajasthan to Jaipur",
        "A day of travel across the plains to Jaipur, by road or a short flight, with the evening at leisure.",
        [
          m("Morning", "Travel to Jaipur", "By private car, or a short flight if you prefer"),
          m("Evening", "The Albert Hall lit up", "An evening drive past the museum and the lit facades of the pink city"),
        ],
        ["jaipur-albert-hall", "The Albert Hall Museum in Jaipur, lit at night"],
      ),
      day(
        "Amber Fort & the pink city",
        "Amber Fort early, before the crowds, then the stepwell, the City Palace, the observatory and the Hawa Mahal.",
        [
          m("Early morning", "Amber Fort with your historian", "The Mirror Palace and the courtyards of the Kachwaha kings", "Views over Maota Lake and the hills"),
          m("Late morning", "Panna Meena ka Kund & Jal Mahal", "A geometric stepwell, then the water palace on Man Sagar lake"),
          m("Afternoon", "City Palace & Jantar Mantar", "The royal residence and the stone astronomical instruments beside it"),
          m("Evening", "Hawa Mahal & the bazaars", "The palace of winds and the jewellers' and textile streets around it"),
        ],
        ["amber-fort-from-maota", "Amber Fort above Maota Lake"],
      ),
      day(
        "Jaipur at first light & farewell",
        "A last morning in the pink city, then your private transfer onward.",
        [
          m("Morning", "A quiet hour in the old city", "The bazaars waking up, and chai at a corner stall"),
          m(undefined, "Departure", "Private transfer to the airport or station"),
        ],
        ["jaipur-city-palace-blue-room", "The blue room of the City Palace in Jaipur"],
      ),
    ],
  ),
];
