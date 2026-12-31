import type { TourDetail } from "@/lib/tours/detail";

/** The detailed layer for the Varanasi journeys. */
export const kashiDetail: Record<string, TourDetail> = {
  "kashi-classic": {
    travel: { 1: "Varanasi airport to the old city · about 1 hour", 3: "To the airport or Varanasi Junction" },
    add: {
      Arrival: ["The last stretch to many ghat-side stays is on foot through the lanes; your bags are carried for you"],
      "The Ganga Aarti": ["Seven priests perform the aarti together each evening at sunset, with brass lamps, conch shells and incense", "It lasts about 45 minutes; arrive early for a place on the steps"],
      "A boat on the Ganga": ["A shared or private wooden boat, rowed past the 84 ghats", "Manikarnika, the cremation ghat, from the water; photographs there are not appropriate"],
      "Old-city walk": ["The lanes around Kashi Vishwanath, with your guide's stories of the shrines hidden in them", "Malaiyo in winter, kachori and lassi along the way"],
      "Free, or Sarnath": ["Sarnath is about 10 km away; the site museum is closed on Fridays"],
      "Assi Ghat at first light": ["Subah-e-Banaras: music, Vedic chanting and yoga at dawn"],
    },
  },
  "kashi-luxury": {
    travel: { 1: "Varanasi airport to the old city · about 1 hour, with your chauffeur", 4: "To the airport or station with your chauffeur" },
    add: {
      Arrival: ["A riverside palace or five-star stay, chosen with you", "Your travel host, chauffeur and photographer introduced on arrival"],
      "A private Satvik feast": ["Pure vegetarian food in the temple tradition, without onion or garlic", "The Aarti below you from the rooftop, without the crowd"],
      "A private sunrise boat": ["Your own boat, with blankets in winter and chai on board"],
      "VIP Sugam Darshan": ["The temple's own fast-track darshan, arranged for you", "Phones and bags stay with your host; dress modestly"],
      "A private ritual": ["A Rudrabhishek, a Ganga puja or a ritual for your family, explained by the priest as it happens"],
      "The Silk Walk": ["The handlooms of Madanpura, with time to commission a sari or stole woven for you"],
      "A personal photographer": ["Edited photographs from your days in Kashi, sent after you leave"],
      "Breakfast by the river": ["A last slow breakfast with the river below"],
    },
  },
  "spiritual-triangle": {
    travel: { 1: "Varanasi airport to the old city · about 1 hour", 3: "Varanasi to Prayagraj · about 3 hours", 4: "Prayagraj to Ayodhya · about 4 hours", 5: "To Ayodhya airport, or back to Varanasi · about 4 hours" },
    add: {
      Arrival: ["Your guide for all three cities meets you here"],
      "The Ganga Aarti by boat": ["The evening ceremony at Dashashwamedh from the water, and diyas set on the river"],
      "A boat along the ghats": ["The ghats at sunrise, from Assi to Manikarnika"],
      "Kashi Vishwanath": ["The Jyotirlinga of Shiva, darshan with your guide", "Phones, bags and leather stay in lockers outside"],
      "Sankat Mochan & Durga Kund": ["The Hanuman temple founded by Tulsidas, and the red Durga temple beside its tank"],
      "Drive to Prayagraj": ["West along the Ganga"],
      "The Triveni Sangam by boat": ["Where the Ganga, the Yamuna and the unseen Saraswati meet; the two rivers' colours run side by side", "Home of the Kumbh and the Magh Mela each winter"],
      "Bade Hanuman temple": ["The reclining Hanuman by the Sangam, partly below ground"],
      "Drive to Ayodhya": ["North to the city of Ram"],
      "Ram Janmabhoomi & Hanuman Garhi": ["The new Ram Mandir at the place honoured as Ram's birthplace, opened in 2024", "Phones and bags are not allowed inside; lockers are arranged", "Hanuman Garhi, a fort-like temple reached by 76 steps"],
      "The Saryu aarti": ["The evening aarti on the Saryu at Ram ki Paidi"],
      "Kanak Bhawan": ["A temple said to have been given to Sita by Kaikeyi"],
    },
  },
  "kashi-ayodhya": {
    travel: { 1: "Varanasi airport to the old city · about 1 hour", 3: "Varanasi to Ayodhya · about 4 hours", 4: "To Ayodhya airport, or back to Varanasi · about 4 hours" },
    add: {
      Arrival: ["Check in close to the ghats"],
      "The Ganga Aarti": ["Seven priests, brass lamps and conch shells at sunset, about 45 minutes"],
      "A boat along the ghats": ["The ghats at sunrise, from Assi to Manikarnika"],
      "Kashi Vishwanath": ["Darshan at the Jyotirlinga; phones and bags stay in lockers"],
      "Sankat Mochan & Durga Kund": ["Tulsidas's Hanuman temple and the red Durga temple"],
      "Drive to Ayodhya": ["North to the Saryu"],
      "Ram Janmabhoomi & Hanuman Garhi": ["The Ram Mandir, opened in 2024; phones and bags are not allowed inside", "Hanuman Garhi and its 76 steps"],
      "The Saryu aarti": ["At Ram ki Paidi at sunset"],
      "Kanak Bhawan": ["The golden palace temple of Ram and Sita"],
    },
  },
};
