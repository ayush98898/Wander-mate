-- Sample tiers for the sample Varanasi hotels (revised brief, 17 Dec 2026).
-- Every row is marked sample_data. Prices, costs and capacities are
-- placeholders for the team to replace in Admin → Tiers.

INSERT INTO suppliers (city_id, name, kind, contact_name, phone, whatsapp, email, notes, sample_data)
SELECT c.id, v.name, v.kind, v.contact, v.phone, v.phone, v.email, 'Sample supplier: replace before launch.', true
  FROM cities c,
  (VALUES
    ('Dashashwamedh Boatmen (sample)', 'boat', 'Boat desk', '+910000000001', 'boats.sample@example.com'),
    ('Kashi Cabs (sample)', 'transport', 'Dispatch', '+910000000002', 'cabs.sample@example.com'),
    ('Kashi Guides Collective (sample)', 'guide', 'Guide desk', '+910000000003', 'guides.sample@example.com'),
    ('Hotel kitchen (sample)', 'dining', 'Duty manager', '+910000000004', 'kitchen.sample@example.com')
  ) AS v(name, kind, contact, phone, email)
 WHERE c.slug = 'varanasi';

INSERT INTO tier_components (city_id, slug, name, description, kind, price_unit, price, net_cost, gst_bps, capacity_per_day, supplier_id, sample_data, sort)
SELECT c.id, v.slug, v.name, v.description, v.kind, v.unit, v.price, v.net, v.gst, v.capacity,
       (SELECT s.id FROM suppliers s WHERE s.city_id = c.id AND s.name = v.supplier), true, v.sort
  FROM cities c,
  (VALUES
    ('welcome-amenity', 'Welcome amenity', 'Banarasi sweets and a handwritten note in your room.', 'touch', 'booking', 60000, 35000, NULL::int, NULL::int, 'Hotel kitchen (sample)', 1),
    ('sunrise-boat', 'Private sunrise boat ride', 'An hour on the Ganga at first light, from the ghat nearest your hotel.', 'touch', 'booking', 180000, 120000, NULL, 8, 'Dashashwamedh Boatmen (sample)', 2),
    ('arrival-transfer', 'Arrival transfer', 'Pick-up from Varanasi airport or a city railway station.', 'transfer', 'booking', 220000, 160000, NULL, 10, 'Kashi Cabs (sample)', 3),
    ('departure-transfer', 'Departure transfer', 'Drop to Varanasi airport or a city railway station.', 'transfer', 'booking', 220000, 160000, NULL, 10, 'Kashi Cabs (sample)', 4),
    ('aarti-boat', 'Private boat for the evening aarti', 'Watch the Ganga aarti at Dashashwamedh from your own boat.', 'boat', 'booking', 350000, 240000, NULL, 6, 'Dashashwamedh Boatmen (sample)', 5),
    ('vishwanath-darshan', 'Guided Kashi Vishwanath darshan', 'A guide takes you through the queue and the temple lanes.', 'darshan', 'person', 150000, 90000, NULL, 12, 'Kashi Guides Collective (sample)', 6),
    ('private-dinner', 'Private dinner or rooftop breakfast', 'A table for two set apart, with a Banarasi menu.', 'dining', 'couple', 450000, 300000, NULL, 4, 'Hotel kitchen (sample)', 7)
  ) AS v(slug, name, description, kind, unit, price, net, gst, capacity, supplier, sort)
 WHERE c.slug = 'varanasi';

INSERT INTO tiers (property_id, level, name, tagline)
SELECT p.id, v.level, v.name, v.tagline
  FROM properties p JOIN cities c ON c.id = p.city_id,
  (VALUES
    ('stay', 'Stay', 'For travellers who like to find their own way, with us a message away.'),
    ('experience', 'Stay & Experience', 'Add transfers both ways and a private boat for the evening aarti.'),
    ('signature', 'Stay Signature', 'Add a guided Vishwanath darshan and a private dinner or rooftop breakfast.')
  ) AS v(level, name, tagline)
 WHERE c.slug = 'varanasi' AND p.sample_data;

INSERT INTO tier_items (tier_id, component_id, quantity, day_offset, sort)
SELECT t.id, tc.id, 1, v.day_offset, v.sort
  FROM tiers t
  JOIN properties p ON p.id = t.property_id AND p.sample_data
  JOIN (VALUES
    ('stay', 'welcome-amenity', 0, 1),
    ('stay', 'sunrise-boat', 1, 2),
    ('experience', 'arrival-transfer', 0, 3),
    ('experience', 'aarti-boat', 0, 4),
    ('experience', 'departure-transfer', 99, 5),
    ('signature', 'vishwanath-darshan', 1, 6),
    ('signature', 'private-dinner', 1, 7)
  ) AS v(level, slug, day_offset, sort) ON v.level = t.level
  JOIN tier_components tc ON tc.city_id = p.city_id AND tc.slug = v.slug;

INSERT INTO signature_moments (property_id, name, description)
SELECT p.id, v.name, v.description
  FROM properties p
  JOIN (VALUES
    ('riverside-palace-sample', 'Evening chai on the river terrace', 'Masala chai and kachori on the terrace as the lamps are lit on the ghats.'),
    ('assi-haveli-sample', 'Morning raga in the courtyard', 'A short sitar recital in the haveli courtyard after breakfast.')
  ) AS v(slug, name, description) ON v.slug = p.slug;
