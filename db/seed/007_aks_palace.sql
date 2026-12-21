-- AKS Palace, Varanasi: the first real partner hotel (onboarded December 2026).
--
-- Facts come from the hotel's own website (akspalace.com) and its Trip.com and
-- Travelocity listings, read on 21 Dec 2026; the hotel asked us to use what is
-- already published. Descriptions are written in our own words, and the photos
-- are the hotel's own, from its website.
--
-- Not published anywhere, so still to get from the hotel (see DECISIONS.md):
--   * legal name and GSTIN (left NULL; commission invoices show "[not set]")
--   * booking email and WhatsApp (left NULL so the preview never messages the hotel)
--   * its rates and how many rooms of each type it gives us: the rates below are
--     PLACEHOLDERS near its online price (about ₹7,100 to ₹7,700 a night with taxes,
--     December 2026), and the allotment is 2 rooms of each type a night
--   * room sizes, the exact map pin, star category (OTAs say 3, the hotel says 4)
--   * its signature moment (the one below is a suggestion)
--
-- Seed files load only on preview databases, never in production
-- (scripts/stays-db.mjs). In production the hotel is entered in Admin.

BEGIN;

INSERT INTO properties (city_id, slug, name, type, tagline, description, best_for, room_to_ask_for, trip_purposes, address, area,
  lat, lng, star_category, legal_name, gstin, state_code, contract_model, commission_bps, invoice_flow, contract_notes,
  check_in_time, check_out_time, house_rules, accessibility_notes, amenities, walking_times, media,
  hotel_email, hotel_whatsapp, status, sample_data, sort, faqs)
SELECT c.id, 'aks-palace', 'AKS Palace', 'hotel',
  'A new hotel by Durgakund, a short walk from the Durga Temple and Assi Ghat',
  'Opened in 2026 on Ravindrapuri Road, opposite Anand Park. AKS Palace has 68 rooms, a rooftop multi-cuisine restaurant called The Four Level, a café open around the clock and an open terrace café. The Durga Temple is about 180 m away and Assi Ghat about 700 m, with Sankat Mochan and BHU close by. Breakfast is included.',
  ARRAY['Families and groups who want a modern hotel with a lift and parking', 'Pilgrims visiting the Durga and Sankat Mochan temples', 'Walking to Assi Ghat for the morning aarti'],
  'Ask for a Temple View Room: its window looks across Durgakund to the Durga Temple.',
  ARRAY['spiritual','family_elders'],
  'Ravindrapuri Road, opposite Anand Park, Durgakund, Anandbagh, Bhelupur, Varanasi, Uttar Pradesh 221005', 'Durgakund',
  NULL, NULL, NULL, NULL, NULL, '09', 'commission', 1500, 'hotel',
  'Commission 15% plus GST (partner terms, Dec 2026). Legal name, GSTIN, rates and allotment to be confirmed by the hotel.',
  '12:00', '10:00',
  ARRAY['Government photo ID for every guest at check-in', 'Rooms and public areas are non-smoking; there is a smoking area'],
  ARRAY['Lift to all floors', 'Stair-free main entrance', 'Wheelchairs available; ask for an accessible room', 'Cars reach the door, with free parking'],
  ARRAY['Breakfast included', 'Rooftop restaurant, The Four Level', 'Café open 24 hours', 'Open terrace café', 'Free parking', 'Lift', 'Free Wi-Fi', 'Air conditioning', 'Rooftop banquet for 200+ guests'],
  '[{"place":"Durga Temple","minutes":3,"mode":"walk"},{"place":"Assi Ghat","minutes":10,"mode":"walk"},{"place":"Kashi Vishwanath Temple","minutes":25,"mode":"car"},{"place":"Varanasi Junction station","minutes":20,"mode":"car"},{"place":"Varanasi airport","minutes":45,"mode":"car"}]',
  '[{"type":"image","src":"/images/hotels/aks-palace/lobby.jpg","alt":"The AKS Palace lobby and reception under crystal chandeliers"},{"type":"image","src":"/images/hotels/aks-palace/temple-view-room.jpg","alt":"A Temple View Room window looking across Durgakund to the red Durga Temple"},{"type":"image","src":"/images/hotels/aks-palace/executive-room.jpg","alt":"An Executive Room with a carved headboard and bedside lamps"},{"type":"image","src":"/images/hotels/aks-palace/cafe.jpg","alt":"The hotel café with armchairs and a pastry counter"}]',
  NULL, NULL, 'active', false, 4,
  '[{"q":"Is breakfast included?","a":"Yes. Every rate we sell at AKS Palace includes breakfast."},{"q":"How far is the river?","a":"Assi Ghat is about 700 m, around 10 minutes on foot. For Dashashwamedh Ghat and Kashi Vishwanath, take a car or auto, about 25 minutes."},{"q":"Is there parking?","a":"Yes, free parking at the hotel, and cars reach the door."}]'
FROM cities c WHERE c.slug = 'varanasi'
ON CONFLICT DO NOTHING;

-- Room types from the hotel's website; bed types from its Trip.com listing.
INSERT INTO room_types (property_id, slug, name, description, base_occupancy, max_adults, max_children, max_occupancy, bed_type, size_sqm, view, amenities, media, sort)
SELECT p.id, v.slug, v.name, v.description, 2, 2, 1, 3, v.bed, NULL, v.view, v.amenities, v.media::jsonb, v.sort
FROM properties p
JOIN (VALUES
  ('executive-room', 'Executive Room',
   'A queen-bed room with a headboard carved in the style of Banaras crafts, soft lighting and a seating corner.',
   'Queen', 'City', ARRAY['Air conditioning','Smart TV','Minibar','Rain shower','Free Wi-Fi'],
   '[{"type":"image","src":"/images/hotels/aks-palace/executive-room.jpg","alt":"An Executive Room with a carved headboard and bedside lamps"},{"type":"image","src":"/images/hotels/aks-palace/room-seating.jpg","alt":"The seating corner with a sofa and a small round table"}]', 1),
  ('executive-deluxe', 'Executive Deluxe',
   'Two single beds with room to spare, for friends or family sharing.',
   'Twin', 'City', ARRAY['Air conditioning','Smart TV','Minibar','Rain shower','Free Wi-Fi'],
   '[{"type":"image","src":"/images/hotels/aks-palace/executive-deluxe-twin.jpg","alt":"An Executive Deluxe room with two single beds"}]', 2),
  ('temple-view-room', 'Temple View Room',
   'Wake up to the Durga Temple across Durgakund, with a seating nook by the window for morning tea.',
   'Double', 'Durga Temple and Durgakund', ARRAY['Air conditioning','Smart TV','Minibar','Rain shower','Free Wi-Fi','Window seating nook'],
   '[{"type":"image","src":"/images/hotels/aks-palace/temple-view-room.jpg","alt":"A Temple View Room window looking across Durgakund to the red Durga Temple"}]', 3)
) AS v(slug, name, description, bed, view, amenities, media, sort) ON true
WHERE p.slug = 'aks-palace'
ON CONFLICT DO NOTHING;

-- One rate plan: breakfast included, the standard cancellation policy from
-- Settings and the 30% advance. Commission model: the selling price is the
-- hotel's rate, so no markup.
INSERT INTO rate_plans (room_type_id, name, meal_plan, cancellation_policy_id, payment_rule, advance_bps, markup_type, markup_value, sort)
SELECT rt.id, 'Bed and breakfast', 'breakfast', NULL, 'advance', 3000, 'percent', 0, 1
  FROM room_types rt JOIN properties p ON p.id = rt.property_id AND p.slug = 'aks-palace';

-- PLACEHOLDER allotment: 2 rooms of each type a night, sold instantly.
INSERT INTO daily_inventory (room_type_id, stay_date, allotment, mode)
SELECT rt.id, d::date, 2, 'auto'
  FROM room_types rt JOIN properties p ON p.id = rt.property_id AND p.slug = 'aks-palace',
       generate_series(current_date, current_date + 400, interval '1 day') d
ON CONFLICT DO NOTHING;

-- PLACEHOLDER rates (taxable value a night, breakfast included): ₹7,000 for the
-- Executive Room and Executive Deluxe (5% GST, about ₹7,350 with tax, in line
-- with the hotel's online price) and ₹7,500 for the Temple View Room. The net
-- rate is the price less the 15% commission. A child sharing the bed is free.
INSERT INTO daily_rates (rate_plan_id, stay_date, net_rate, selling_price, manual, extra_adult, extra_child)
SELECT rp.id, d::date, round(base.price * 0.85)::bigint, base.price, true, 150000, 0
  FROM rate_plans rp
  JOIN room_types rt ON rt.id = rp.room_type_id
  JOIN properties p ON p.id = rt.property_id AND p.slug = 'aks-palace'
  JOIN (VALUES ('executive-room', 700000), ('executive-deluxe', 700000), ('temple-view-room', 750000)) AS base(slug, price) ON base.slug = rt.slug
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
 WHERE p.slug = 'aks-palace'
ON CONFLICT DO NOTHING;

INSERT INTO tier_items (tier_id, component_id, quantity, day_offset, sort)
SELECT t.id, tc.id, 1, v.day_offset, v.sort
  FROM tiers t
  JOIN properties p ON p.id = t.property_id AND p.slug = 'aks-palace'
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
SELECT p.id, 'Sunset tea on the terrace', 'A pot of tea on the open terrace café at sunset, looking over Durgakund.'
  FROM properties p WHERE p.slug = 'aks-palace'
ON CONFLICT DO NOTHING;

COMMIT;
