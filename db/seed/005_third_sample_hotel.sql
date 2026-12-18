-- A third sample Varanasi hotel (revised brief, 17 Dec 2026: "seed data for
-- 3 sample Varanasi hotels, tiers and add-ons"). A ghat-view stay on the
-- southern-central ghats, so every stay type filter has something to show
-- and the shortlist can compare three. Not a real hotel; marked sample.

BEGIN;

INSERT INTO properties (city_id, slug, name, type, tagline, description, best_for, room_to_ask_for, trip_purposes, address, area,
  lat, lng, star_category, legal_name, gstin, state_code, contract_model, commission_bps, invoice_flow,
  check_in_time, check_out_time, house_rules, accessibility_notes, amenities, walking_times, media,
  hotel_email, status, sample_data, sort, faqs)
SELECT c.id, 'kedar-ghat-house-sample', 'Kedar Ghat House (sample)', 'ghat_view',
  'Eight river rooms above Kedar Ghat, with a terrace for the festival lamps',
  'Sample listing used to test Curated Stays. A small ghat-view house above Kedar Ghat: every room faces the Ganga, and the terrace looks along the ghats for Dev Deepawali.',
  ARRAY['Couples', 'Dev Deepawali and festival evenings', 'Slow mornings on the river'],
  'Ask for a room on the second floor: the terrace is one flight up and the view clears the boats.',
  ARRAY['honeymoon','festival','spiritual'],
  'Sample address, Kedar Ghat, Varanasi 221001', 'Kedar Ghat', 25.297800, 83.009300, 4,
  'Sample Ghat Stays LLP', '09CCCCC0000C1Z5', '09', 'merchant', NULL, 'wandermate',
  '14:00', '10:30',
  ARRAY['Government photo ID for every guest at check-in', 'Terrace closes at 11 pm', 'No loud music'],
  ARRAY['About 40 steps up from the ghat; staff carry luggage', 'Cars stop 200 m away at Sonarpura; the lane is on foot', 'No lift'],
  ARRAY['River-view terrace', 'Wi-Fi', 'Air conditioning', 'Breakfast on the terrace', 'Boat desk'],
  '[{"place":"Kedar Ghat","minutes":1,"mode":"walk"},{"place":"Dashashwamedh Ghat (evening aarti)","minutes":15,"mode":"walk"},{"place":"Assi Ghat","minutes":12,"mode":"boat"}]',
  '[{"type":"image","src":"/images/boats-above.jpg","alt":"Boats on the Ganga seen from above the ghats"},{"type":"image","src":"/images/fog-boats.jpg","alt":"Boats in winter fog below the house"},{"type":"image","src":"/images/priest-river.jpg","alt":"A priest at the river at dawn"}]',
  'stay@example.com', 'active', true, 3,
  '[{"q":"Can we watch Dev Deepawali from the terrace?","a":"Yes. Festival dates are sold in full and non-refundable, with one free date change."}]'
FROM cities c WHERE c.slug = 'varanasi'
ON CONFLICT DO NOTHING;

INSERT INTO room_types (property_id, slug, name, description, base_occupancy, max_adults, max_children, max_occupancy, bed_type, size_sqm, view, amenities, media, sort)
SELECT p.id, v.slug, v.name, v.description, 2, v.max_adults, v.max_children, v.max_occupancy, v.bed, v.size, v.view, v.amenities, v.media::jsonb, v.sort
FROM properties p
JOIN (VALUES
  ('ghat-view-room', 'Ghat View Room', 'A whitewashed room with a window seat over the river.', 2, 1, 3, 'Queen', 22, 'River', ARRAY['Air conditioning','Window seat','Tea tray'], '[{"type":"image","src":"/images/sunrise-boat-tall.jpg","alt":"Sunrise from the window seat"}]', 1),
  ('terrace-suite', 'Terrace Suite', 'The top-floor suite with its own stretch of the terrace.', 3, 1, 4, 'King and a day bed', 38, 'River', ARRAY['Private terrace','Air conditioning','Bathtub'], '[{"type":"image","src":"/images/ghats-lamps.jpg","alt":"Lamps along the ghats from the terrace"}]', 2)
) AS v(slug, name, description, max_adults, max_children, max_occupancy, bed, size, view, amenities, media, sort) ON true
WHERE p.slug = 'kedar-ghat-house-sample'
ON CONFLICT DO NOTHING;

-- Like the other sample hotels since seed 002: the standard cancellation policy
-- from Settings (no policy of their own) and the advance allowed.
INSERT INTO rate_plans (room_type_id, name, meal_plan, cancellation_policy_id, payment_rule, advance_bps, markup_type, markup_value, sort)
SELECT rt.id, v.name, v.meal, NULL, 'advance', 3000, 'percent', 2000, v.sort
  FROM room_types rt
  JOIN properties p ON p.id = rt.property_id AND p.slug = 'kedar-ghat-house-sample'
  CROSS JOIN (VALUES ('Room only', 'room_only', 1), ('Bed and breakfast', 'breakfast', 2)) AS v(name, meal, sort);

-- Inventory: two Ghat View Rooms a night and the one suite; the suite is on request on Saturdays.
INSERT INTO daily_inventory (room_type_id, stay_date, allotment, mode)
SELECT rt.id, d::date, CASE rt.slug WHEN 'terrace-suite' THEN 1 ELSE 2 END,
       CASE WHEN rt.slug = 'terrace-suite' AND extract(isodow FROM d) = 6 THEN 'on_request' ELSE 'auto' END
  FROM room_types rt JOIN properties p ON p.id = rt.property_id AND p.slug = 'kedar-ghat-house-sample',
       generate_series(current_date, current_date + 400, interval '1 day') d
ON CONFLICT DO NOTHING;

-- Rates: ₹6,800 (5% GST slab) and ₹14,500 (18%) taxable a night; breakfast ₹1,000 more.
INSERT INTO daily_rates (rate_plan_id, stay_date, net_rate, selling_price, manual, extra_adult, extra_child)
SELECT rp.id, d::date, round(base.price * 0.8)::bigint,
       base.price + CASE WHEN rp.meal_plan = 'breakfast' THEN 100000 ELSE 0 END, true, 160000, 80000
  FROM rate_plans rp
  JOIN room_types rt ON rt.id = rp.room_type_id
  JOIN (VALUES ('ghat-view-room', 680000), ('terrace-suite', 1450000)) AS base(slug, price) ON base.slug = rt.slug
  JOIN properties p ON p.id = rt.property_id AND p.slug = 'kedar-ghat-house-sample'
 CROSS JOIN generate_series(current_date, current_date + 400, interval '1 day') d
ON CONFLICT DO NOTHING;

-- Its three tiers, built from the same sample components as the other hotels.
INSERT INTO tiers (property_id, level, name, tagline)
SELECT p.id, v.level, v.name, v.tagline
  FROM properties p,
  (VALUES
    ('stay', 'Stay', 'For travellers who like to find their own way, with us a message away.'),
    ('experience', 'Stay & Experience', 'Add transfers both ways and a private boat for the evening aarti.'),
    ('signature', 'Stay Signature', 'Add a guided Vishwanath darshan and a private dinner on the terrace.')
  ) AS v(level, name, tagline)
 WHERE p.slug = 'kedar-ghat-house-sample'
ON CONFLICT DO NOTHING;

INSERT INTO tier_items (tier_id, component_id, quantity, day_offset, sort)
SELECT t.id, tc.id, 1, v.day_offset, v.sort
  FROM tiers t
  JOIN properties p ON p.id = t.property_id AND p.slug = 'kedar-ghat-house-sample'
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

INSERT INTO signature_moments (property_id, name, description)
SELECT p.id, 'Lamps on the terrace', 'At dusk the staff light a row of diyas along the terrace wall, facing the river.'
  FROM properties p WHERE p.slug = 'kedar-ghat-house-sample'
ON CONFLICT DO NOTHING;

COMMIT;
