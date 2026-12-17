-- SAMPLE DATA for development and staging. Not real hotels, prices or GST rates.
-- Every property and package here has sample_data = true; the site refuses to take
-- payment for sample rows unless STAYS_ALLOW_SAMPLE=1 (never set it in production).
-- GST rates on experiences are placeholders until WanderMate's CA confirms them.

BEGIN;

INSERT INTO cities (slug, name, state, state_code, active, intro, hero_image, seo_title, seo_description, area_guide, faqs, sort) VALUES
('varanasi', 'Varanasi', 'Uttar Pradesh', '09', true,
 'Hand-picked palaces, havelis and ghat-side rooms in the oldest living city, each one visited and chosen by our Kashi team.',
 '/images/ghats-panorama.jpg',
 'Curated stays in Varanasi: palaces, havelis and ghat-view rooms',
 'Hand-picked premium stays on the ghats of Varanasi, with boat rides, aarti seating and guided darshan. Book online with instant confirmation.',
 '[{"title":"Assi and the southern ghats","body":"Quieter mornings, the Subah-e-Banaras music at dawn and easy car access. Good for elders and first visits."},
   {"title":"Dashashwamedh and the central ghats","body":"Closest to the evening aarti and Kashi Vishwanath. Lanes are narrow; the last stretch is on foot."},
   {"title":"Manikarnika and the northern ghats","body":"The oldest part of the city. Atmospheric and intense, best for travellers who know what to expect."}]',
 '[{"q":"Can cars reach the ghat-side hotels?","a":"Most ghat-side stays are reached on foot through lanes for the last 100 to 400 metres. Each property page lists lane access for cars and autos."},
   {"q":"Are prices shown with taxes?","a":"Yes. Every price on Curated Stays includes GST, and checkout shows the full breakup before you pay."}]',
 1),
('ayodhya', 'Ayodhya', 'Uttar Pradesh', '09', false, 'Coming soon.', NULL, NULL, NULL, '[]', '[]', 2);

INSERT INTO cancellation_policies (name, tiers, non_refundable, summary) VALUES
('Flexible', '[{"days_before":7,"refund_bps":10000},{"days_before":3,"refund_bps":5000}]', false,
 'Free cancellation until 7 days before check-in, 50% refund until 3 days before, then non-refundable.'),
('Festival', '[]', true,
 'Festival dates are non-refundable once booked.');

INSERT INTO properties (city_id, slug, name, type, tagline, description, best_for, room_to_ask_for, trip_purposes, address, area,
  lat, lng, star_category, legal_name, gstin, state_code, contract_model, commission_bps, invoice_flow,
  check_in_time, check_out_time, house_rules, accessibility_notes, amenities, walking_times, media,
  hotel_email, status, sample_data, sort, faqs)
SELECT c.id, 'riverside-palace-sample', 'Riverside Palace (sample)', 'palace',
  'A restored river palace on the central ghats',
  'Sample listing used to test Curated Stays. A nineteenth-century river palace with rooms looking straight onto the Ganga, a rooftop for the evening aarti and a private jetty for sunrise boats.',
  ARRAY['Couples', 'First visit to Kashi', 'Watching the aarti without the crowd'],
  'Ask for a river-facing Heritage Suite on the upper floor: the morning light reaches it first.',
  ARRAY['honeymoon','spiritual','festival'],
  'Sample address, Central Ghats, Varanasi 221001', 'Dashashwamedh', 25.306500, 83.010700, 5,
  'Sample Hotels Pvt Ltd', '09AAAAA0000A1Z5', '09', 'merchant', NULL, 'wandermate',
  '14:00', '11:00',
  ARRAY['Government photo ID for every guest at check-in', 'No outside food on the rooftop', 'Quiet hours from 10 pm'],
  ARRAY['About 60 steps from the ghat to reception; staff carry luggage', 'Cars stop 350 m away; the last stretch is a lane on foot or by cycle-rickshaw', 'No lift'],
  ARRAY['River-view rooftop', 'Private jetty', 'Wi-Fi', 'Air conditioning', 'Vegetarian restaurant'],
  '[{"place":"Dashashwamedh Ghat (evening aarti)","minutes":4,"mode":"walk"},{"place":"Kashi Vishwanath Temple","minutes":9,"mode":"walk"},{"place":"Manikarnika Ghat","minutes":12,"mode":"walk"}]',
  '[{"type":"image","src":"/images/ghats-evening.jpg","alt":"The central ghats at dusk from the river"},{"type":"image","src":"/images/aarti-night.jpg","alt":"The evening aarti seen from a rooftop"},{"type":"image","src":"/images/golden-boats.jpg","alt":"Boats at the private jetty in morning light"}]',
  'reservations@example.com', 'active', true, 1,
  '[{"q":"Is breakfast included?","a":"Only on the Bed and breakfast rate. The price shown always says which rate you are booking."}]'
FROM cities c WHERE c.slug = 'varanasi';

INSERT INTO properties (city_id, slug, name, type, tagline, description, best_for, room_to_ask_for, trip_purposes, address, area,
  lat, lng, star_category, legal_name, gstin, state_code, contract_model, commission_bps, invoice_flow,
  check_in_time, check_out_time, house_rules, accessibility_notes, amenities, walking_times, media,
  hotel_email, status, sample_data, sort)
SELECT c.id, 'assi-haveli-sample', 'Assi Haveli (sample)', 'haveli',
  'A family haveli near Assi Ghat, easy for elders',
  'Sample listing used to test Curated Stays. A courtyard haveli five minutes from Assi Ghat with a lift, ground-floor rooms and car access to the door.',
  ARRAY['Families travelling with elders', 'Longer stays', 'Morning music at Assi Ghat'],
  'Ask for a courtyard room on the ground floor if anyone in your group avoids stairs.',
  ARRAY['family_elders','spiritual'],
  'Sample address, Assi, Varanasi 221005', 'Assi', 25.289000, 83.006400, 4,
  'Sample Haveli LLP', '09BBBBB0000B1Z5', '09', 'commission', 1500, 'hotel',
  '13:00', '11:00',
  ARRAY['Government photo ID for every guest at check-in', 'Vegetarian kitchen only'],
  ARRAY['Cars and autos reach the front door', 'Lift to all floors', 'Two ground-floor rooms with step-free bathrooms'],
  ARRAY['Courtyard', 'Lift', 'Wi-Fi', 'Air conditioning', 'Library'],
  '[{"place":"Assi Ghat","minutes":5,"mode":"walk"},{"place":"Dashashwamedh Ghat","minutes":20,"mode":"auto"},{"place":"Kashi Vishwanath Temple","minutes":25,"mode":"auto"}]',
  '[{"type":"image","src":"/images/ghat-temple.jpg","alt":"A temple above the southern ghats"},{"type":"image","src":"/images/stairs-sunset.jpg","alt":"Ghat steps at sunset"},{"type":"image","src":"/images/temple-tree.jpg","alt":"A shrine under a peepal tree near the haveli"}]',
  'frontdesk@example.com', 'active', true, 2
FROM cities c WHERE c.slug = 'varanasi';

-- Room types
INSERT INTO room_types (property_id, slug, name, description, base_occupancy, max_adults, max_children, max_occupancy, bed_type, size_sqm, view, amenities, media, sort)
SELECT p.id, v.slug, v.name, v.description, 2, v.max_adults, v.max_children, v.max_occupancy, v.bed, v.size, v.view, v.amenities, v.media::jsonb, v.sort
FROM properties p
JOIN (VALUES
  ('riverside-palace-sample', 'heritage-room', 'Heritage Room', 'Lime-plastered walls, carved jharokha, city view.', 3, 1, 3, 'King or twin', 28, 'City', ARRAY['Air conditioning','Tea tray','Rain shower'], '[{"type":"image","src":"/images/ghat-rest.jpg","alt":"A heritage room with a carved window"}]', 1),
  ('riverside-palace-sample', 'heritage-suite', 'Heritage River Suite', 'Corner suite with a balcony over the Ganga.', 3, 2, 4, 'King', 46, 'River', ARRAY['Balcony','Air conditioning','Bathtub','Sitting room'], '[{"type":"image","src":"/images/river-haze.jpg","alt":"The Ganga in morning haze from the suite balcony"}]', 2),
  ('assi-haveli-sample', 'courtyard-room', 'Courtyard Room', 'Ground-floor room opening onto the courtyard, step-free.', 3, 1, 3, 'Queen or twin', 24, 'Courtyard', ARRAY['Air conditioning','Step-free bathroom'], '[{"type":"image","src":"/images/temple-white.jpg","alt":"The haveli courtyard"}]', 1),
  ('assi-haveli-sample', 'family-room', 'Family Room', 'Two connecting rooms for up to four adults and two children.', 4, 2, 6, 'Two queens', 40, 'Lane', ARRAY['Air conditioning','Connecting rooms'], '[{"type":"image","src":"/images/group.jpg","alt":"A family room"}]', 2)
) AS v(property_slug, slug, name, description, max_adults, max_children, max_occupancy, bed, size, view, amenities, media, sort)
  ON v.property_slug = p.slug;

-- Rate plans: room only (pay in full) and bed and breakfast (30% advance)
INSERT INTO rate_plans (room_type_id, name, meal_plan, cancellation_policy_id, payment_rule, advance_bps, markup_type, markup_value, sort)
SELECT rt.id, 'Room only', 'room_only', cp.id, 'full', NULL, 'percent', 2000, 1
FROM room_types rt, cancellation_policies cp WHERE cp.name = 'Flexible';
INSERT INTO rate_plans (room_type_id, name, meal_plan, cancellation_policy_id, payment_rule, advance_bps, markup_type, markup_value, sort)
SELECT rt.id, 'Bed and breakfast', 'breakfast', cp.id, 'advance', 3000, 'percent', 2000, 2
FROM room_types rt, cancellation_policies cp WHERE cp.name = 'Flexible';

-- 400 days of inventory: 2 rooms a night allotted, everything else on request.
INSERT INTO daily_inventory (room_type_id, stay_date, allotment)
SELECT rt.id, d::date, 2
FROM room_types rt, generate_series(current_date, current_date + 400, interval '1 day') d;

-- 400 days of rates. Selling prices are the taxable value per room per night.
-- The Heritage Room sits at ₹7,000 (5% GST) and the River Suite at ₹12,000 (18% GST),
-- which the GST acceptance test relies on. Weekends are ₹500 more.
INSERT INTO daily_rates (rate_plan_id, stay_date, net_rate, selling_price, manual, extra_adult, extra_child)
SELECT rp.id, d::date,
  round(base.price * 0.8)::bigint,
  base.price + CASE WHEN rp.meal_plan = 'breakfast' THEN 120000 ELSE 0 END
             + CASE WHEN extract(isodow FROM d) IN (5,6) AND rt.slug NOT IN ('heritage-room','heritage-suite') THEN 50000 ELSE 0 END,
  true, 180000, 90000
FROM rate_plans rp
JOIN room_types rt ON rt.id = rp.room_type_id
JOIN (VALUES ('heritage-room', 700000), ('heritage-suite', 1200000), ('courtyard-room', 650000), ('family-room', 980000)) AS base(slug, price)
  ON base.slug = rt.slug
CROSS JOIN generate_series(current_date, current_date + 400, interval '1 day') d;

-- Experiences (GST rates are placeholders for the CA to set)
INSERT INTO experiences (city_id, slug, name, description, provider, duration_minutes, price_unit, price, net_cost, gst_bps, hsn_sac, media, sort)
SELECT c.id, v.slug, v.name, v.description, 'WanderMate', v.minutes, v.unit, v.price, v.net, v.gst, v.sac, v.media::jsonb, v.sort
FROM cities c
JOIN (VALUES
  ('sunrise-boat-ride', 'Sunrise boat ride', 'A private rowing boat from Assi to Manikarnika as the city wakes.', 90, 'booking', 250000, 150000, 500, '998555', '[{"type":"image","src":"/images/sunrise-boats.jpg","alt":"Boats at sunrise"}]', 1),
  ('aarti-seating', 'Reserved aarti seating', 'Reserved seats on a boat facing the Dashashwamedh aarti.', 75, 'person', 90000, 50000, 1800, '999692', '[{"type":"image","src":"/images/aarti-priest.jpg","alt":"A priest during the evening aarti"}]', 2),
  ('guided-darshan', 'Guided darshan at Kashi Vishwanath', 'A WanderMate guide for the darshan queue, lockers and the temple corridor.', 120, 'person', 150000, 80000, 1800, '998555', '[{"type":"image","src":"/images/young-priests.jpg","alt":"Young priests at the temple"}]', 3),
  ('airport-transfer', 'Airport transfer', 'Private car from Varanasi airport to the nearest point to your stay, with a porter for the lane.', 75, 'booking', 220000, 160000, 500, '996601', '[{"type":"image","src":"/images/river-clouds.jpg","alt":"The road into Varanasi"}]', 4)
) AS v(slug, name, description, minutes, unit, price, net, gst, sac, media, sort) ON true
WHERE c.slug = 'varanasi';

-- Daily slots for 400 days
INSERT INTO experience_slots (experience_id, slot_date, start_time, capacity)
SELECT e.id, d::date, t.start_time, t.capacity
FROM experiences e
JOIN (VALUES ('sunrise-boat-ride', '06:00'::time, 4), ('aarti-seating', '18:30'::time, 20),
             ('guided-darshan', '04:30'::time, 6), ('airport-transfer', '12:00'::time, 6)) AS t(slug, start_time, capacity)
  ON t.slug = e.slug
CROSS JOIN generate_series(current_date, current_date + 400, interval '1 day') d;

-- A package: two nights at the palace with the four experiences
INSERT INTO packages (city_id, property_id, slug, name, tagline, description, nights, itinerary, inclusions, exclusions, trip_purposes, media, status, sample_data, sort)
SELECT c.id, p.id, 'kashi-in-three-days-sample', 'Kashi in three days (sample)',
  'Two nights on the river, the aarti from the water and darshan before dawn',
  'Sample package used to test Curated Stays. Two nights in a Heritage Room at Riverside Palace with an airport transfer, reserved aarti seating, a guided darshan and a private sunrise boat.',
  2,
  '[{"day":1,"title":"Arrival and the evening aarti","body":"Transfer from the airport, settle in, then reserved boat seats for the Dashashwamedh aarti."},
    {"day":2,"title":"Darshan and the river at dawn","body":"Guided darshan at Kashi Vishwanath before the crowds, then a private rowing boat at sunrise."},
    {"day":3,"title":"Departure","body":"Breakfast on the rooftop and check-out by 11 am."}]',
  ARRAY['Two nights in a Heritage Room, room only', 'Airport transfer on arrival', 'Reserved aarti seating for each guest', 'Guided darshan for each guest', 'Private sunrise boat'],
  ARRAY['Meals', 'Temple donations', 'Departure transfer', 'Flights and trains'],
  ARRAY['honeymoon','spiritual'],
  '[{"type":"image","src":"/images/aarti-night.jpg","alt":"The evening aarti from the river"}]',
  'active', true, 1
FROM cities c JOIN properties p ON p.city_id = c.id AND p.slug = 'riverside-palace-sample'
WHERE c.slug = 'varanasi';

INSERT INTO package_components (package_id, kind, rate_plan_id, experience_id, day_offset, start_time, per_guest, sort)
SELECT pk.id, 'room', rp.id, NULL, 0, NULL, false, 0
FROM packages pk
JOIN properties p ON p.id = pk.property_id
JOIN room_types rt ON rt.property_id = p.id AND rt.slug = 'heritage-room'
JOIN rate_plans rp ON rp.room_type_id = rt.id AND rp.meal_plan = 'room_only'
WHERE pk.slug = 'kashi-in-three-days-sample';

INSERT INTO package_components (package_id, kind, rate_plan_id, experience_id, day_offset, start_time, per_guest, sort)
SELECT pk.id, 'experience', NULL, e.id, v.day_offset, v.start_time, v.per_guest, v.sort
FROM packages pk
JOIN (VALUES ('airport-transfer', 0, '12:00'::time, false, 1), ('aarti-seating', 0, '18:30'::time, true, 2),
             ('guided-darshan', 1, '04:30'::time, true, 3), ('sunrise-boat-ride', 1, '06:00'::time, false, 4)) AS v(slug, day_offset, start_time, per_guest, sort) ON true
JOIN experiences e ON e.slug = v.slug
WHERE pk.slug = 'kashi-in-three-days-sample';

COMMIT;
