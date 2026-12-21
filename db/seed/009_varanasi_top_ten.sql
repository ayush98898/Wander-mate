-- The Varanasi top ten, part two: eight more hotels (December 2026).
--
-- None of these hotels has signed yet. Each listing is built from what is
-- published about it (OTA listings on Booking.com, Hotels.com, Expedia,
-- Trip.com, Travelocity and others, Fodor's, and the brands' own pages as
-- shown in search results), read on 21 Dec 2026 and written in our own words.
--
-- For every hotel, still to get once it signs (see DECISIONS.md):
--   * terms (15% commission assumed), legal name and GSTIN (left NULL)
--   * booking email and WhatsApp (left NULL so the preview never messages a hotel)
--   * real rates and allotment: rates are PLACEHOLDERS near each hotel's online
--     price, allotment is 2 rooms of each type a night
--   * room names, sizes and counts where the sources disagree, and map pins
--   * PHOTOS: 010_hotel_photos.sql replaces the placeholder photos below with
--     each hotel's listing photos; permission to use them is still to get
--   * each signature moment (the ones below are suggestions)
--
-- Seed files load only on preview databases, never in production
-- (scripts/stays-db.mjs). In production each hotel is entered in Admin.

BEGIN;

-- Suryauday Haveli
INSERT INTO properties (city_id, slug, name, type, tagline, description, best_for, room_to_ask_for, trip_purposes, address, area,
  lat, lng, star_category, legal_name, gstin, state_code, contract_model, commission_bps, invoice_flow, contract_notes,
  check_in_time, check_out_time, house_rules, accessibility_notes, amenities, walking_times, media,
  hotel_email, hotel_whatsapp, status, sample_data, sort, faqs)
SELECT c.id, 'suryauday-haveli', 'Suryauday Haveli', 'haveli',
  'A small riverfront haveli at Shivala Ghat, where the day starts on the water',
  'A haveli of fourteen rooms on Shivala Ghat, in the quieter southern stretch of the river, run by the Amritara group. Mornings belong to the Ganga: the ghat steps are at the door, and a rowing boat to Dashashwamedh takes about a quarter of an hour. Rooms are intimate rather than grand, with old Banaras detail and the river close by.',
  ARRAY['Couples who want to wake up on the river','Travellers who prefer a small house to a big hotel','Slow mornings on the ghats, away from the busiest stretch'],
  'Ask for the Shivala Suite, the largest room in the house.',
  ARRAY['spiritual','honeymoon'],
  'B-4/25, Shivala Ghat, Nepali Kothi, Varanasi, Uttar Pradesh 221001', 'Shivala Ghat',
  NULL, NULL, NULL, NULL, NULL, '09', 'commission', 1500, 'hotel',
  'Not signed yet. Commission 15% plus GST assumed. Terms, legal name, GSTIN, rates, allotment and photos to be confirmed by the hotel.',
  '14:00', '12:00',
  ARRAY['Government photo ID for every guest at check-in','Pets are not allowed'],
  ARRAY['A heritage house with steps; ask about the room before booking if stairs are hard','The last stretch to the ghat is on foot'],
  ARRAY['On Shivala Ghat','Air conditioning','Tea and coffee maker in every room','Free Wi-Fi','Airport transfer on request','Daily housekeeping'],
  '[{"place": "Shivala Ghat", "minutes": 1, "mode": "walk"}, {"place": "Assi Ghat", "minutes": 15, "mode": "walk"}, {"place": "Dashashwamedh Ghat", "minutes": 15, "mode": "boat"}, {"place": "Kashi Vishwanath Temple", "minutes": 25, "mode": "car"}, {"place": "Varanasi airport", "minutes": 60, "mode": "car"}]',
  '[{"type": "image", "src": "/images/sunrise-boats.jpg", "alt": "Rowing boats on the Ganga at sunrise"}, {"type": "image", "src": "/images/ghat-temple.jpg", "alt": "A temple above the ghat steps"}, {"type": "image", "src": "/images/diya.jpg", "alt": "A diya floating on the river"}]',
  NULL, NULL, 'active', false, 6,
  '[{"q": "Is the hotel on the river?", "a": "Yes. It stands on Shivala Ghat; the steps down to the Ganga are at the door."}, {"q": "Can a car reach the door?", "a": "Cars stop a short walk away, as on most ghats. We arrange help with luggage when you book a transfer with us."}, {"q": "How many rooms are there?", "a": "Fourteen, so it stays quiet and personal."}]'
FROM cities c WHERE c.slug = 'varanasi'
ON CONFLICT DO NOTHING;

-- Guleria Kothi
INSERT INTO properties (city_id, slug, name, type, tagline, description, best_for, room_to_ask_for, trip_purposes, address, area,
  lat, lng, star_category, legal_name, gstin, state_code, contract_model, commission_bps, invoice_flow, contract_notes,
  check_in_time, check_out_time, house_rules, accessibility_notes, amenities, walking_times, media,
  hotel_email, hotel_whatsapp, status, sample_data, sort, faqs)
SELECT c.id, 'guleria-kothi', 'Guleria Kothi', 'ghat_view',
  'A heritage house on Mehta Ghat in the old city, with a rooftop over the river',
  'Guleria Kothi stands on Mehta Ghat in Patni Tola, deep in the old city between Manikarnika and Kashi Vishwanath. Its fifteen rooms look either over the Ganga or into a quiet inner courtyard, and the rooftop restaurant has one of the widest river views in this part of Varanasi. This is a house for people who want to be in the thick of the old city.',
  ARRAY['Travellers who want the old city and the temples on foot','Photographers: the rooftop looks down the river','Anyone who prefers character to polish'],
  'Ask for a Deluxe River View room for the Ganga from your window.',
  ARRAY['spiritual','festival'],
  'CK 1/14, Patni Tola, Mehta Ghat, Varanasi, Uttar Pradesh 221001', 'Mehta Ghat',
  NULL, NULL, NULL, NULL, NULL, '09', 'commission', 1500, 'hotel',
  'Not signed yet. Commission 15% plus GST assumed. Terms, legal name, GSTIN, rates, allotment and photos to be confirmed by the hotel.',
  '14:00', '12:00',
  ARRAY['Government photo ID for every guest at check-in'],
  ARRAY['Old-city lanes: cars stop a walk away, and there are steps','Not suited to guests who cannot manage stairs'],
  ARRAY['On Mehta Ghat','Rooftop restaurant and terrace','Library','Air conditioning','Minibar','Free Wi-Fi','Bathrobes'],
  '[{"place": "Manikarnika Ghat", "minutes": 5, "mode": "walk"}, {"place": "Kashi Vishwanath Temple", "minutes": 10, "mode": "walk"}, {"place": "Dashashwamedh Ghat", "minutes": 15, "mode": "walk"}, {"place": "Varanasi Junction station", "minutes": 30, "mode": "car"}, {"place": "Varanasi airport", "minutes": 60, "mode": "car"}]',
  '[{"type": "image", "src": "/images/ghats-panorama.jpg", "alt": "The ghats of Varanasi along the river"}, {"type": "image", "src": "/images/boats-above.jpg", "alt": "Boats on the Ganga seen from above"}, {"type": "image", "src": "/images/aarti-night.jpg", "alt": "The evening aarti on the ghats"}]',
  NULL, NULL, 'active', false, 7,
  '[{"q": "Is there parking?", "a": "No. The house is in the old-city lanes; cars stop a short walk away. Book a transfer with us and we meet you with help for your bags."}, {"q": "Can I walk to Kashi Vishwanath?", "a": "Yes, about 10 minutes through the lanes."}, {"q": "Do all rooms face the river?", "a": "No. Some look over the river and some over the courtyard; choose a River View room if the view matters."}]'
FROM cities c WHERE c.slug = 'varanasi'
ON CONFLICT DO NOTHING;

-- Hotel Ganges View
INSERT INTO properties (city_id, slug, name, type, tagline, description, best_for, room_to_ask_for, trip_purposes, address, area,
  lat, lng, star_category, legal_name, gstin, state_code, contract_model, commission_bps, invoice_flow, contract_notes,
  check_in_time, check_out_time, house_rules, accessibility_notes, amenities, walking_times, media,
  hotel_email, hotel_whatsapp, status, sample_data, sort, faqs)
SELECT c.id, 'hotel-ganges-view', 'Hotel Ganges View', 'haveli',
  'The family home that became a guesthouse on Assi Ghat, full of antiques and music',
  'Hotel Ganges View was the residence of the family who built Assi Ghat and its temple, and has welcomed guests since 1990. It has twelve rooms over two floors, small and full of character, opening onto shared verandas and terraces that look straight onto the river. Classical Indian concerts are often held in the house.',
  ARRAY['Travellers who love old houses and antiques','Music lovers: concerts are often held here','Being on Assi Ghat for the morning Subah-e-Banaras'],
  'Ask for a room on the upper floor, closest to the river terrace.',
  ARRAY['spiritual','festival'],
  'B1/163, Assi Ghat, Varanasi, Uttar Pradesh 221005', 'Assi Ghat',
  NULL, NULL, NULL, NULL, NULL, '09', 'commission', 1500, 'hotel',
  'Not signed yet. Commission 15% plus GST assumed. Terms, legal name, GSTIN, rates, allotment and photos to be confirmed by the hotel.',
  '12:00', '11:00',
  ARRAY['Government photo ID for every guest at check-in','A family house: please keep noise low in the evenings'],
  ARRAY['A heritage house with stairs; ask before booking if stairs are hard','Cars stop at Assi, a short walk away'],
  ARRAY['On Assi Ghat','River-view verandas and terrace','Antique-filled interiors','Classical music evenings','Free Wi-Fi','Air conditioning'],
  '[{"place": "Assi Ghat", "minutes": 1, "mode": "walk"}, {"place": "Tulsi Ghat", "minutes": 5, "mode": "walk"}, {"place": "Dashashwamedh Ghat", "minutes": 20, "mode": "boat"}, {"place": "Kashi Vishwanath Temple", "minutes": 25, "mode": "car"}, {"place": "Varanasi airport", "minutes": 50, "mode": "car"}]',
  '[{"type": "image", "src": "/images/stairs-sunset.jpg", "alt": "Ghat steps at sunset"}, {"type": "image", "src": "/images/ghats-lamps.jpg", "alt": "Lamps along the ghats at dusk"}, {"type": "image", "src": "/images/fog-boats.jpg", "alt": "Boats on the Ganga in morning mist"}]',
  NULL, NULL, 'active', false, 8,
  '[{"q": "Are the rooms large?", "a": "No. The rooms are small and characterful; the river terraces and verandas are where you spend your time."}, {"q": "Is there music?", "a": "Classical concerts are often held in the house. Ask us what is on during your stay."}, {"q": "How far is the evening aarti at Dashashwamedh?", "a": "About 20 minutes by boat. Our Experience tier includes a private boat for it."}]'
FROM cities c WHERE c.slug = 'varanasi'
ON CONFLICT DO NOTHING;

-- Hotel Surya, Kaiser Palace
INSERT INTO properties (city_id, slug, name, type, tagline, description, best_for, room_to_ask_for, trip_purposes, address, area,
  lat, lng, star_category, legal_name, gstin, state_code, contract_model, commission_bps, invoice_flow, contract_notes,
  check_in_time, check_out_time, house_rules, accessibility_notes, amenities, walking_times, media,
  hotel_email, hotel_whatsapp, status, sample_data, sort, faqs)
SELECT c.id, 'hotel-surya-kaiser-palace', 'Hotel Surya, Kaiser Palace', 'palace',
  'A palace from 1818 in the quiet cantonment, with gardens, a pool and a heritage wing',
  'Hotel Surya grew around Kaiser Palace, built in 1818 and once the residence of a Nepali king, in the calm old British cantonment. The heritage wing keeps the palace''s architecture and balconies over the gardens; newer wings are simpler and modern. There is an outdoor pool, a spa and Canton Royale, the restaurant, with tables outside when the weather allows.',
  ARRAY['Families who want gardens, a pool and room to breathe','Travellers who like a sense of history','An easy base near the station'],
  'Ask for a Heritage Wing room with a balcony over the palace gardens.',
  ARRAY['family_elders'],
  'S-20/51 A-5, The Mall Road, Varanasi Cantonment, Varanasi, Uttar Pradesh 221002', 'Cantonment',
  NULL, NULL, NULL, NULL, NULL, '09', 'commission', 1500, 'hotel',
  'Not signed yet. Commission 15% plus GST assumed. Terms, legal name, GSTIN, rates, allotment and photos to be confirmed by the hotel.',
  '14:00', '12:00',
  ARRAY['Government photo ID for every guest at check-in','Pool open 9 am to 6 pm'],
  ARRAY['Cars reach the door','Garden-level rooms available; ask when booking'],
  ARRAY['Palace gardens','Outdoor pool','Spa','Canton Royale restaurant','Bar','Free parking','Air conditioning','Free Wi-Fi'],
  '[{"place": "Varanasi Junction station", "minutes": 5, "mode": "car"}, {"place": "Dashashwamedh Ghat", "minutes": 20, "mode": "car"}, {"place": "Sarnath", "minutes": 25, "mode": "car"}, {"place": "Varanasi airport", "minutes": 40, "mode": "car"}]',
  '[{"type": "image", "src": "/images/temple-tree.jpg", "alt": "A temple shaded by an old tree"}, {"type": "image", "src": "/images/priest-river.jpg", "alt": "A priest by the river"}, {"type": "image", "src": "/images/ghats-mono.jpg", "alt": "The ghats of Varanasi in black and white"}]',
  NULL, NULL, 'active', false, 9,
  '[{"q": "Is every room in the old palace?", "a": "No. The heritage wing is in the palace; the newer wings are modern. Choose a Heritage Wing room for the palace experience."}, {"q": "Is there a pool?", "a": "Yes, an outdoor pool in the gardens, open 9 am to 6 pm."}, {"q": "How far are the ghats?", "a": "About 20 minutes by car. Our Experience tier includes the transfers and a private boat."}]'
FROM cities c WHERE c.slug = 'varanasi'
ON CONFLICT DO NOTHING;

-- Palace on Ganges
INSERT INTO properties (city_id, slug, name, type, tagline, description, best_for, room_to_ask_for, trip_purposes, address, area,
  lat, lng, star_category, legal_name, gstin, state_code, contract_model, commission_bps, invoice_flow, contract_notes,
  check_in_time, check_out_time, house_rules, accessibility_notes, amenities, walking_times, media,
  hotel_email, hotel_whatsapp, status, sample_data, sort, faqs)
SELECT c.id, 'palace-on-ganges', 'Palace on Ganges', 'boutique',
  'A century-old house on Assi Ghat, each room dressed for a different part of India',
  'Palace on Ganges is a century-old house a minute from Assi Ghat. Its rooms are each themed on a different Indian state, with antique furniture to match, and the rooftop looks over the river and the southern ghats. Breakfast is served every morning, and the restaurant is in the house.',
  ARRAY['Travellers who enjoy rooms with a story','Being a minute from Assi Ghat','A rooftop for sunset over the river'],
  'Ask for a river-facing room when you book: not every room has a view of the Ganga.',
  ARRAY['spiritual','festival'],
  'B-1/158, Assi Ghat, Varanasi, Uttar Pradesh 221005', 'Assi Ghat',
  NULL, NULL, NULL, NULL, NULL, '09', 'commission', 1500, 'hotel',
  'Not signed yet. Commission 15% plus GST assumed. Terms, legal name, GSTIN, rates, allotment and photos to be confirmed by the hotel.',
  '14:00', '12:00',
  ARRAY['Government photo ID for every guest at check-in','Pets are not allowed'],
  ARRAY['Heritage house with stairs','Cars stop at Assi, about a minute''s walk'],
  ARRAY['By Assi Ghat','Rooftop with river views','Restaurant','Breakfast included','Air conditioning','Free Wi-Fi'],
  '[{"place": "Assi Ghat", "minutes": 1, "mode": "walk"}, {"place": "Tulsi Ghat", "minutes": 3, "mode": "walk"}, {"place": "Dashashwamedh Ghat", "minutes": 20, "mode": "boat"}, {"place": "Kashi Vishwanath Temple", "minutes": 25, "mode": "car"}, {"place": "Varanasi airport", "minutes": 50, "mode": "car"}]',
  '[{"type": "image", "src": "/images/hero-ghats.jpg", "alt": "The ghats of Varanasi along the Ganga"}, {"type": "image", "src": "/images/bathing-boats.jpg", "alt": "Pilgrims bathing beside moored boats"}, {"type": "image", "src": "/images/aarti-priest.jpg", "alt": "A priest performing the aarti"}]',
  NULL, NULL, 'active', false, 10,
  '[{"q": "Does every room look at the river?", "a": "No. Some rooms face the river and some do not; ask us for a river-facing room."}, {"q": "Is breakfast included?", "a": "Yes, every morning from 8:30 to 10:30."}, {"q": "How far is Assi Ghat?", "a": "About a minute on foot."}]'
FROM cities c WHERE c.slug = 'varanasi'
ON CONFLICT DO NOTHING;

-- Taj Nadesar Palace
INSERT INTO properties (city_id, slug, name, type, tagline, description, best_for, room_to_ask_for, trip_purposes, address, area,
  lat, lng, star_category, legal_name, gstin, state_code, contract_model, commission_bps, invoice_flow, contract_notes,
  check_in_time, check_out_time, house_rules, accessibility_notes, amenities, walking_times, media,
  hotel_email, hotel_whatsapp, status, sample_data, sort, faqs)
SELECT c.id, 'taj-nadesar-palace', 'Taj Nadesar Palace', 'palace',
  'A royal palace in a mango orchard, with only a handful of suites',
  'Nadesar Palace was built as a guest palace and later became a home of the Maharajas of Benares. Today it is a Taj hotel with only a few suites, set among mango trees, rose trellises and jasmine. Dinner is served in the palace restaurant, and the gardens make it feel far from the city though the ghats are a short drive away.',
  ARRAY['Honeymoons and milestone trips','Travellers who want privacy and real luxury','A palace stay rather than a hotel'],
  'Ask for a suite that opens onto the gardens.',
  ARRAY['honeymoon','family_elders'],
  'Nadesar Palace Grounds, Nadesar, Varanasi, Uttar Pradesh 221002', 'Nadesar',
  NULL, NULL, 5, NULL, NULL, '09', 'commission', 1500, 'hotel',
  'Not signed yet. Commission 15% plus GST assumed. Terms, legal name, GSTIN, rates, allotment and photos to be confirmed by the hotel.',
  '14:00', '12:00',
  ARRAY['Government photo ID for every guest at check-in'],
  ARRAY['Cars reach the palace porch','Ask the hotel about step-free suites before booking'],
  ARRAY['Palace gardens and mango orchard','Palace restaurant','Butler service','Air conditioning','Free Wi-Fi','Free parking'],
  '[{"place": "Varanasi Junction station", "minutes": 5, "mode": "car"}, {"place": "Dashashwamedh Ghat", "minutes": 20, "mode": "car"}, {"place": "Kashi Vishwanath Temple", "minutes": 25, "mode": "car"}, {"place": "Sarnath", "minutes": 25, "mode": "car"}, {"place": "Varanasi airport", "minutes": 45, "mode": "car"}]',
  '[{"type": "image", "src": "/images/temple-white.jpg", "alt": "A white temple against the sky"}, {"type": "image", "src": "/images/sunrise-boat-tall.jpg", "alt": "A boat on the Ganga at sunrise"}, {"type": "image", "src": "/images/young-priests.jpg", "alt": "Young priests on the ghats"}]',
  NULL, NULL, 'active', false, 11,
  '[{"q": "How many rooms are there?", "a": "Only a handful of suites, which is what keeps it so private."}, {"q": "How far is the river?", "a": "About 20 minutes by car. Our Experience and Signature tiers include the transfers and a private boat."}, {"q": "What are the check-in and check-out times?", "a": "Check-in from 2 pm and check-out by noon."}]'
FROM cities c WHERE c.slug = 'varanasi'
ON CONFLICT DO NOTHING;

-- DoubleTree by Hilton Varanasi
INSERT INTO properties (city_id, slug, name, type, tagline, description, best_for, room_to_ask_for, trip_purposes, address, area,
  lat, lng, star_category, legal_name, gstin, state_code, contract_model, commission_bps, invoice_flow, contract_notes,
  check_in_time, check_out_time, house_rules, accessibility_notes, amenities, walking_times, media,
  hotel_email, hotel_whatsapp, status, sample_data, sort, faqs)
SELECT c.id, 'doubletree-varanasi', 'DoubleTree by Hilton Varanasi', 'hotel',
  'An upscale Hilton hotel at Pandeypur, with a pool, a spa and a rooftop terrace',
  'The first DoubleTree by Hilton in Varanasi, at Pandeypur on the road to Sarnath. It is a modern, full-service hotel: an outdoor pool open all year, a spa and fitness centre, a restaurant, a café, a bar and a rooftop terrace, with free parking. A comfortable, predictable base for families and groups, with Sarnath close by and the ghats a drive away.',
  ARRAY['Families who want a pool and international standards','Groups and weddings: there is a large ballroom','Visiting Sarnath'],
  'Ask for a high floor for the quietest rooms.',
  ARRAY['family_elders'],
  'SA 2/320, Chhota Lalpur, Pandeypur, Varanasi, Uttar Pradesh 221001', 'Pandeypur',
  NULL, NULL, NULL, NULL, NULL, '09', 'commission', 1500, 'hotel',
  'Not signed yet. Commission 15% plus GST assumed. Terms, legal name, GSTIN, rates, allotment and photos to be confirmed by the hotel.',
  '14:00', '12:00',
  ARRAY['Government photo ID for every guest at check-in','Pets are not allowed'],
  ARRAY['Lift to all floors','Cars reach the door, with free parking and valet'],
  ARRAY['Outdoor pool','Spa','Fitness centre','Restaurant','Café','Bar','Rooftop terrace','Ballroom','Free parking','Free Wi-Fi'],
  '[{"place": "Sarnath", "minutes": 15, "mode": "car"}, {"place": "Varanasi Junction station", "minutes": 15, "mode": "car"}, {"place": "Dashashwamedh Ghat", "minutes": 30, "mode": "car"}, {"place": "Kashi Vishwanath Temple", "minutes": 35, "mode": "car"}, {"place": "Varanasi airport", "minutes": 40, "mode": "car"}]',
  '[{"type": "image", "src": "/images/ghats-tall.jpg", "alt": "The ghats of Varanasi rising from the river"}, {"type": "image", "src": "/images/boats-tall.jpg", "alt": "Boats moored on the Ganga"}, {"type": "image", "src": "/images/ghat-rest.jpg", "alt": "A quiet moment on the ghat steps"}]',
  NULL, NULL, 'active', false, 12,
  '[{"q": "Is there a pool?", "a": "Yes, an outdoor pool open all year, with a spa and a fitness centre."}, {"q": "How far are the ghats?", "a": "About 30 minutes by car. Our Experience tier includes the transfers and a private boat for the evening aarti."}, {"q": "Is parking free?", "a": "Yes, free self and valet parking."}]'
FROM cities c WHERE c.slug = 'varanasi'
ON CONFLICT DO NOTHING;

-- Radisson Hotel Varanasi
INSERT INTO properties (city_id, slug, name, type, tagline, description, best_for, room_to_ask_for, trip_purposes, address, area,
  lat, lng, star_category, legal_name, gstin, state_code, contract_model, commission_bps, invoice_flow, contract_notes,
  check_in_time, check_out_time, house_rules, accessibility_notes, amenities, walking_times, media,
  hotel_email, hotel_whatsapp, status, sample_data, sort, faqs)
SELECT c.id, 'radisson-varanasi', 'Radisson Hotel Varanasi', 'hotel',
  'A reliable upscale hotel on The Mall in the cantonment, with a pool and a kebab house',
  'Radisson Hotel Varanasi has 116 rooms over nine floors on The Mall in the cantonment. It has an outdoor pool, a spa and fitness centre, eastWEST coffee shop, The Great Kebab Factory, R The Lounge and The Oakwood Bar. JHV Mall is a short walk, and the station is ten minutes away.',
  ARRAY['Families and groups who want a dependable international hotel','Business and leisure on one trip','Food lovers: The Great Kebab Factory is in the house'],
  'Ask for a room on the upper floors, away from the street.',
  ARRAY['family_elders'],
  'The Mall, Varanasi Cantonment, Varanasi, Uttar Pradesh 221002', 'Cantonment',
  NULL, NULL, NULL, NULL, NULL, '09', 'commission', 1500, 'hotel',
  'Not signed yet. Commission 15% plus GST assumed. Terms, legal name, GSTIN, rates, allotment and photos to be confirmed by the hotel.',
  '14:00', '12:00',
  ARRAY['Government photo ID for every guest at check-in'],
  ARRAY['Lift to all floors','Cars reach the door, with parking'],
  ARRAY['Outdoor pool','Spa','Fitness centre','eastWEST coffee shop','The Great Kebab Factory','The Oakwood Bar','Free Wi-Fi','Air conditioning','Parking'],
  '[{"place": "JHV Mall", "minutes": 5, "mode": "walk"}, {"place": "Varanasi Junction station", "minutes": 10, "mode": "car"}, {"place": "Dashashwamedh Ghat", "minutes": 20, "mode": "car"}, {"place": "Kashi Vishwanath Temple", "minutes": 25, "mode": "car"}, {"place": "Varanasi airport", "minutes": 40, "mode": "car"}]',
  '[{"type": "image", "src": "/images/river-haze.jpg", "alt": "The Ganga in a soft morning haze"}, {"type": "image", "src": "/images/photographer.jpg", "alt": "A photographer on the ghats"}, {"type": "image", "src": "/images/ghats-evening.jpg", "alt": "The ghats of Varanasi in the evening"}]',
  NULL, NULL, 'active', false, 13,
  '[{"q": "Is there a pool?", "a": "Yes, an outdoor pool, with a spa and a fitness centre."}, {"q": "How far is the river?", "a": "About 20 minutes by car. Our Experience tier includes the transfers and a private boat."}, {"q": "What are the check-in and check-out times?", "a": "Check-in from 2 pm and check-out by noon."}]'
FROM cities c WHERE c.slug = 'varanasi'
ON CONFLICT DO NOTHING;

-- Room types. Their photos are set in 010_hotel_photos.sql.
INSERT INTO room_types (property_id, slug, name, description, base_occupancy, max_adults, max_children, max_occupancy, bed_type, size_sqm, view, amenities, media, sort)
SELECT p.id, v.slug, v.name, v.description, 2, v.adults, v.children, v.occ, v.bed, v.size, v.view, v.amenities, '[]'::jsonb, v.sort
FROM (VALUES
  ('suryauday-haveli', 'heritage-double', 'Heritage Room', 'A snug double room in the old house, with traditional detail and everything you need for a restful night.', 2, 1, 3, 'Double', NULL::numeric, NULL, ARRAY['Air conditioning','Tea and coffee maker','Safe','Free Wi-Fi'], 1),
  ('suryauday-haveli', 'shivala-suite', 'Shivala Suite', 'The most generous room in the haveli, named for the ghat below, with a queen bed and space to sit.', 2, 1, 3, 'Queen', NULL::numeric, NULL, ARRAY['Air conditioning','Tea and coffee maker','Safe','Free Wi-Fi','Sitting area'], 2),
  ('guleria-kothi', 'courtyard-room', 'Courtyard Room', 'A quiet room facing the inner courtyard, away from the sounds of the ghat.', 2, 1, 3, 'Double', NULL::numeric, 'Courtyard', ARRAY['Air conditioning','Minibar','Work desk','TV','Free Wi-Fi'], 1),
  ('guleria-kothi', 'deluxe-river-view', 'Deluxe River View', 'A queen-bed room of about 23 m² looking out over the Ganga.', 2, 1, 3, 'Queen', 23::numeric, 'River', ARRAY['Air conditioning','Minibar','Work desk','TV','Free Wi-Fi','Bathrobes'], 2),
  ('hotel-ganges-view', 'haveli-room', 'Haveli Room', 'A small, beautiful room in the old family house, a few steps from the river terraces.', 2, 1, 3, 'Double', NULL::numeric, NULL, ARRAY['Air conditioning','Private bathroom','Free Wi-Fi'], 1),
  ('hotel-surya-kaiser-palace', 'garden-wing-room', 'Garden Wing Room', 'A clean, modern room in the newer wing, with the gardens a few steps away.', 2, 1, 3, 'Double or twin', NULL::numeric, 'Garden', ARRAY['Air conditioning','LCD TV','Free Wi-Fi'], 1),
  ('hotel-surya-kaiser-palace', 'heritage-wing-room', 'Heritage Wing Room', 'A room in the 1818 palace, with classic architecture and a balcony over the gardens.', 2, 1, 3, 'Double or twin', NULL::numeric, 'Palace gardens', ARRAY['Air conditioning','LCD TV','Free Wi-Fi','Balcony'], 2),
  ('palace-on-ganges', 'themed-heritage-room', 'Heritage Room', 'Each room is themed on a different Indian state, with antique furnishings and its own character.', 2, 1, 3, 'Double', NULL::numeric, NULL, ARRAY['Air conditioning','Antique furnishings','Free Wi-Fi'], 1),
  ('taj-nadesar-palace', 'palace-suite', 'Palace Suite', 'A suite in the palace with period furniture and views over the gardens.', 2, 1, 3, 'King', NULL::numeric, 'Garden', ARRAY['Air conditioning','Butler service','Minibar','Free Wi-Fi'], 1),
  ('doubletree-varanasi', 'guest-room-king', 'Guest Room, King', 'A modern room with a king bed, minibar and safe.', 2, 1, 3, 'King', NULL::numeric, 'City', ARRAY['Air conditioning','Minibar','Safe','TV','Free Wi-Fi'], 1),
  ('doubletree-varanasi', 'guest-room-twin', 'Guest Room, Twin', 'The same modern room with two single beds.', 2, 1, 3, 'Twin', NULL::numeric, 'City', ARRAY['Air conditioning','Minibar','Safe','TV','Free Wi-Fi'], 2),
  ('radisson-varanasi', 'superior-room', 'Superior Room', 'A modern room with a king bed or two twins, a 42-inch TV, minibar and safe.', 2, 1, 3, 'King or twin', NULL::numeric, 'City', ARRAY['Air conditioning','42-inch TV','Minibar','Safe','Free Wi-Fi'], 1)
) AS v(property, slug, name, description, adults, children, occ, bed, size, view, amenities, sort)
JOIN properties p ON p.slug = v.property
ON CONFLICT DO NOTHING;

-- One rate plan per room: breakfast included, the standard cancellation policy
-- from Settings and the 30% advance. Commission model, so no markup.
INSERT INTO rate_plans (room_type_id, name, meal_plan, cancellation_policy_id, payment_rule, advance_bps, markup_type, markup_value, sort)
SELECT rt.id, 'Bed and breakfast', 'breakfast', NULL, 'advance', 3000, 'percent', 0, 1
  FROM room_types rt JOIN properties p ON p.id = rt.property_id
 WHERE p.slug IN ('suryauday-haveli','guleria-kothi','hotel-ganges-view','hotel-surya-kaiser-palace','palace-on-ganges','taj-nadesar-palace','doubletree-varanasi','radisson-varanasi')
   AND NOT EXISTS (SELECT 1 FROM rate_plans x WHERE x.room_type_id = rt.id);

-- PLACEHOLDER allotment: 2 rooms of each type a night, sold instantly.
INSERT INTO daily_inventory (room_type_id, stay_date, allotment, mode)
SELECT rt.id, d::date, 2, 'auto'
  FROM room_types rt JOIN properties p ON p.id = rt.property_id AND p.slug IN ('suryauday-haveli','guleria-kothi','hotel-ganges-view','hotel-surya-kaiser-palace','palace-on-ganges','taj-nadesar-palace','doubletree-varanasi','radisson-varanasi'),
       generate_series(current_date, current_date + 400, interval '1 day') d
ON CONFLICT DO NOTHING;

-- PLACEHOLDER rates: taxable value a night, breakfast included, near each
-- hotel's online price. The net rate is the price less the 15% commission.
-- An extra adult is 20% of the room price; a child sharing is free.
INSERT INTO daily_rates (rate_plan_id, stay_date, net_rate, selling_price, manual, extra_adult, extra_child)
SELECT rp.id, d::date, round(base.price * 0.85)::bigint, base.price, true, round(base.price * 0.2)::bigint, 0
  FROM rate_plans rp
  JOIN room_types rt ON rt.id = rp.room_type_id
  JOIN properties p ON p.id = rt.property_id
  JOIN (VALUES ('suryauday-haveli', 'heritage-double', 600000), ('suryauday-haveli', 'shivala-suite', 900000), ('guleria-kothi', 'courtyard-room', 500000), ('guleria-kothi', 'deluxe-river-view', 700000), ('hotel-ganges-view', 'haveli-room', 550000), ('hotel-surya-kaiser-palace', 'garden-wing-room', 450000), ('hotel-surya-kaiser-palace', 'heritage-wing-room', 650000), ('palace-on-ganges', 'themed-heritage-room', 500000), ('taj-nadesar-palace', 'palace-suite', 4500000), ('doubletree-varanasi', 'guest-room-king', 700000), ('doubletree-varanasi', 'guest-room-twin', 700000), ('radisson-varanasi', 'superior-room', 650000)) AS base(property, slug, price)
    ON base.property = p.slug AND base.slug = rt.slug
 CROSS JOIN generate_series(current_date, current_date + 400, interval '1 day') d
ON CONFLICT DO NOTHING;

-- The three tiers for each hotel, from the city's tier components.
INSERT INTO tiers (property_id, level, name, tagline)
SELECT p.id, v.level, v.name, v.tagline
  FROM properties p,
  (VALUES
    ('stay', 'Stay', 'For travellers who like to find their own way, with us a message away.'),
    ('experience', 'Stay & Experience', 'Add transfers both ways and a private boat for the evening aarti.'),
    ('signature', 'Stay Signature', 'Add a guided Vishwanath darshan and a private dinner.')
  ) AS v(level, name, tagline)
 WHERE p.slug IN ('suryauday-haveli','guleria-kothi','hotel-ganges-view','hotel-surya-kaiser-palace','palace-on-ganges','taj-nadesar-palace','doubletree-varanasi','radisson-varanasi')
ON CONFLICT DO NOTHING;

INSERT INTO tier_items (tier_id, component_id, quantity, day_offset, sort)
SELECT t.id, tc.id, 1, v.day_offset, v.sort
  FROM tiers t
  JOIN properties p ON p.id = t.property_id AND p.slug IN ('suryauday-haveli','guleria-kothi','hotel-ganges-view','hotel-surya-kaiser-palace','palace-on-ganges','taj-nadesar-palace','doubletree-varanasi','radisson-varanasi')
  JOIN (VALUES
    ('stay', 'welcome-amenity', 0, 1),
    ('stay', 'sunrise-boat', 1, 2),
    ('experience', 'arrival-transfer', 0, 3),
    ('experience', 'aarti-boat', 0, 4),
    ('experience', 'departure-transfer', 99, 5),
    ('signature', 'vishwanath-darshan', 1, 6),
    ('signature', 'private-dinner', 1, 7)
  ) AS v(level, slug, day_offset, sort) ON v.level = t.level
  JOIN tier_components tc ON tc.city_id = p.city_id AND tc.slug = v.slug
ON CONFLICT DO NOTHING;

-- Suggested signature moments, to agree with each hotel.
INSERT INTO signature_moments (property_id, name, description)
SELECT p.id, v.name, v.description
  FROM (VALUES
    ('suryauday-haveli', 'Sunrise from the ghat steps', 'Tea on Shivala Ghat at first light, before the rowing boats set out.'),
    ('guleria-kothi', 'Breakfast on the rooftop', 'Your first breakfast on the rooftop terrace, above the river and the morning boats.'),
    ('hotel-ganges-view', 'An evening of music', 'A seat at one of the house''s classical music evenings, with tea on the terrace first.'),
    ('hotel-surya-kaiser-palace', 'Dinner under the trees', 'A table set outdoors at Canton Royale in the palace gardens, weather permitting.'),
    ('palace-on-ganges', 'Sunset on the roof', 'Chai on the rooftop as the sun goes down over the southern ghats.'),
    ('taj-nadesar-palace', 'Dinner in the garden', 'A private table among the mango trees, lit by lanterns.'),
    ('doubletree-varanasi', 'Sundowner on the roof', 'A drink on the rooftop terrace at sunset on your first evening.'),
    ('radisson-varanasi', 'A kebab feast', 'A dinner table at The Great Kebab Factory on your first night.')
  ) AS v(property, name, description)
  JOIN properties p ON p.slug = v.property
ON CONFLICT DO NOTHING;

COMMIT;
