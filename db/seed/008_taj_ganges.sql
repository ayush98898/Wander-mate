-- Taj Ganges, Varanasi (added December 2026).
--
-- Facts come from what is published about the hotel: the Taj website (as shown in
-- search results; the site refuses automated reads) and its Booking.com,
-- Hotels.com, Expedia, Travelocity, Orbitz and Agoda listings, read on 21 Dec 2026.
-- Descriptions are written in our own words.
--
-- Not settled, so still to get from the hotel (see DECISIONS.md):
--   * whether the partnership is signed, and on which terms (15% commission assumed)
--   * legal name and GSTIN (left NULL; commission invoices show "[not set]")
--   * booking email and WhatsApp (left NULL so the preview never messages the hotel)
--   * its rates and allotment: the rates below are PLACEHOLDERS near its online
--     price, and the allotment is 2 rooms of each type a night
--   * room count (sources give 120 rooms and 10 suites, 130 and 230), room sizes
--     other than the Executive Suite, and the exact map pin
--   * PHOTOS: the hotel's own photos could not be downloaded, so the gallery uses
--     WanderMate's own Varanasi photos and the rooms have none until the hotel
--     sends its pictures
--   * its signature moment (the one below is a suggestion)
--
-- Seed files load only on preview databases, never in production
-- (scripts/stays-db.mjs). In production the hotel is entered in Admin.

BEGIN;

INSERT INTO properties (city_id, slug, name, type, tagline, description, best_for, room_to_ask_for, trip_purposes, address, area,
  lat, lng, star_category, legal_name, gstin, state_code, contract_model, commission_bps, invoice_flow, contract_notes,
  check_in_time, check_out_time, house_rules, accessibility_notes, amenities, walking_times, media,
  hotel_email, hotel_whatsapp, status, sample_data, sort, faqs)
SELECT c.id, 'taj-ganges', 'Taj Ganges', 'hotel',
  'A five-star Taj hotel in quiet gardens at Nadesar, away from the crowds of the old city',
  'Taj Ganges stands in landscaped grounds at Nadesar, in the calm cantonment side of Varanasi, close to the railway station and a short drive from the ghats. There is an outdoor pool, a spa, a fitness centre with yoga, and three places to eat and drink: Varuna for Indian food, Chowk for all-day international dining and The Prinsep Bar. Come back to it after a morning on the river, and let the gardens do the rest.',
  ARRAY['Families with elders who want space, a lift and a pool', 'Couples who want a quiet five-star base after long days on the ghats', 'Early trains and flights: the station is minutes away'],
  'Ask for a room on the garden side, away from the road, for the quietest nights.',
  ARRAY['family_elders','honeymoon'],
  'Nadesar Palace Grounds, Nadesar, Varanasi, Uttar Pradesh 221002', 'Nadesar',
  NULL, NULL, 5, NULL, NULL, '09', 'commission', 1500, 'hotel',
  'Commission 15% plus GST assumed (partner terms, Dec 2026). Partnership, legal name, GSTIN, rates, allotment and photos to be confirmed by the hotel.',
  '14:00', '12:00',
  ARRAY['Government photo ID for every guest at check-in', 'Early check-in and late check-out on request, if rooms allow'],
  ARRAY['Lift to all floors', 'Cars reach the porch', 'Ask the hotel about an accessible room before you book'],
  ARRAY['Outdoor swimming pool', 'Spa', 'Fitness centre and yoga', 'Varuna, Indian restaurant', 'Chowk, all-day dining', 'The Prinsep Bar', 'Landscaped gardens', 'Free parking', 'Free Wi-Fi', 'Air conditioning'],
  '[{"place":"Varanasi Junction station","minutes":5,"mode":"car"},{"place":"Dashashwamedh Ghat","minutes":20,"mode":"car"},{"place":"Kashi Vishwanath Temple","minutes":25,"mode":"car"},{"place":"Sarnath","minutes":25,"mode":"car"},{"place":"Varanasi airport","minutes":45,"mode":"car"}]',
  '[{"type":"image","src":"/images/river-clouds.jpg","alt":"The Ganga at Varanasi under a clouded sky"},{"type":"image","src":"/images/ghats-evening.jpg","alt":"The ghats of Varanasi in the evening"},{"type":"image","src":"/images/golden-boats.jpg","alt":"Boats on the Ganga in golden light"}]',
  NULL, NULL, 'active', false, 5,
  '[{"q":"How far is the river?","a":"Dashashwamedh Ghat is about 4.5 km away, around 20 minutes by car depending on traffic. Our Experience and Signature tiers include the transfers and a private boat."},{"q":"Is there a pool?","a":"Yes, an outdoor pool in the gardens, with a spa and a fitness centre."},{"q":"What are the check-in and check-out times?","a":"Check-in from 2 pm and check-out by noon. Early check-in and late check-out can be requested, subject to availability."}]'
FROM cities c WHERE c.slug = 'varanasi'
ON CONFLICT DO NOTHING;

-- Room types from the hotel's OTA listings. Only the Executive Suite has a
-- published size (43 m²).
INSERT INTO room_types (property_id, slug, name, description, base_occupancy, max_adults, max_children, max_occupancy, bed_type, size_sqm, view, amenities, media, sort)
SELECT p.id, v.slug, v.name, v.description, 2, v.adults, 1, v.occ, v.bed, v.size, v.view, v.amenities, '[]'::jsonb, v.sort
FROM properties p
JOIN (VALUES
  ('superior-room', 'Superior Room',
   'A calm, well-kept room with a king bed or two twins, for a restful base between outings.',
   2, 3, 'King or twin', NULL::numeric, 'City', ARRAY['Air conditioning','TV','Minibar','Tea and coffee maker','Free Wi-Fi'], 1),
  ('deluxe-room', 'Deluxe Room',
   'More room to spread out, looking over the hotel gardens.',
   2, 3, 'King or twin', NULL::numeric, 'Garden', ARRAY['Air conditioning','TV','Minibar','Tea and coffee maker','Free Wi-Fi'], 2),
  ('executive-suite', 'Executive Suite',
   'A one-bedroom suite of 43 m² with a separate sitting area and garden views, for longer stays or a special occasion.',
   3, 4, 'King', 43::numeric, 'Garden', ARRAY['Air conditioning','TV','Minibar','Tea and coffee maker','Free Wi-Fi','Separate sitting area'], 3)
) AS v(slug, name, description, adults, occ, bed, size, view, amenities, sort) ON true
WHERE p.slug = 'taj-ganges'
ON CONFLICT DO NOTHING;

-- One rate plan: breakfast included, the standard cancellation policy from
-- Settings and the 30% advance. Commission model, so no markup.
INSERT INTO rate_plans (room_type_id, name, meal_plan, cancellation_policy_id, payment_rule, advance_bps, markup_type, markup_value, sort)
SELECT rt.id, 'Bed and breakfast', 'breakfast', NULL, 'advance', 3000, 'percent', 0, 1
  FROM room_types rt JOIN properties p ON p.id = rt.property_id AND p.slug = 'taj-ganges';

-- PLACEHOLDER allotment: 2 rooms of each type a night, sold instantly.
INSERT INTO daily_inventory (room_type_id, stay_date, allotment, mode)
SELECT rt.id, d::date, 2, 'auto'
  FROM room_types rt JOIN properties p ON p.id = rt.property_id AND p.slug = 'taj-ganges',
       generate_series(current_date, current_date + 400, interval '1 day') d
ON CONFLICT DO NOTHING;

-- PLACEHOLDER rates (taxable value a night, breakfast included): ₹11,000 for the
-- Superior Room, ₹13,000 for the Deluxe Room and ₹22,000 for the Executive Suite,
-- in line with the hotel's winter prices online. 18% GST applies above ₹7,500.
-- The net rate is the price less the 15% commission. A child sharing is free.
INSERT INTO daily_rates (rate_plan_id, stay_date, net_rate, selling_price, manual, extra_adult, extra_child)
SELECT rp.id, d::date, round(base.price * 0.85)::bigint, base.price, true, 250000, 0
  FROM rate_plans rp
  JOIN room_types rt ON rt.id = rp.room_type_id
  JOIN properties p ON p.id = rt.property_id AND p.slug = 'taj-ganges'
  JOIN (VALUES ('superior-room', 1100000), ('deluxe-room', 1300000), ('executive-suite', 2200000)) AS base(slug, price) ON base.slug = rt.slug
 CROSS JOIN generate_series(current_date, current_date + 400, interval '1 day') d
ON CONFLICT DO NOTHING;

-- Its three tiers, from the city's tier components.
INSERT INTO tiers (property_id, level, name, tagline)
SELECT p.id, v.level, v.name, v.tagline
  FROM properties p,
  (VALUES
    ('stay', 'Stay', 'For travellers who like to find their own way, with us a message away.'),
    ('experience', 'Stay & Experience', 'Add transfers both ways and a private boat for the evening aarti.'),
    ('signature', 'Stay Signature', 'Add a guided Vishwanath darshan and a private dinner.')
  ) AS v(level, name, tagline)
 WHERE p.slug = 'taj-ganges'
ON CONFLICT DO NOTHING;

INSERT INTO tier_items (tier_id, component_id, quantity, day_offset, sort)
SELECT t.id, tc.id, 1, v.day_offset, v.sort
  FROM tiers t
  JOIN properties p ON p.id = t.property_id AND p.slug = 'taj-ganges'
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

-- Suggested signature moment, to agree with the hotel.
INSERT INTO signature_moments (property_id, name, description)
SELECT p.id, 'Breakfast in the garden', 'A table laid in the hotel gardens on your first morning, after the sunrise boat.'
  FROM properties p WHERE p.slug = 'taj-ganges'
ON CONFLICT DO NOTHING;

COMMIT;
