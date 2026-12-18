-- Sample add-ons (revised brief, 17 Dec 2026). Every row is marked
-- sample_data. Prices, costs, capacities, cut-offs and terms are placeholders
-- for the team to replace in Admin → Add-ons. GST rates: [Decide with CA].

BEGIN;

-- Suppliers for the new add-ons.
INSERT INTO suppliers (city_id, name, kind, contact_name, phone, whatsapp, email, notes, sample_data)
SELECT c.id, v.name, v.kind, v.contact, v.phone, v.phone, v.email, 'Sample supplier: replace before launch.', true
  FROM cities c,
  (VALUES
    ('Ghat Light Studio (sample)', 'photographer', 'Bookings', '+910000000005', 'photo.sample@example.com'),
    ('Banaras Home Kitchen (sample)', 'chef', 'Chef on duty', '+910000000006', 'chef.sample@example.com')
  ) AS v(name, kind, contact, phone, email)
 WHERE c.slug = 'varanasi';

-- The first add-ons: group, cut-off, terms, supplier, and the tier component each one matches.
UPDATE experiences e SET
  addon_group = v.grp,
  cutoff_hours = v.cutoff,
  during_stay = v.during,
  free_cancel_hours = v.free_cancel,
  supplier_id = (SELECT s.id FROM suppliers s WHERE s.city_id = e.city_id AND s.name = v.supplier),
  same_as_component_id = (SELECT tc.id FROM tier_components tc WHERE tc.city_id = e.city_id AND tc.slug = v.component),
  sample_data = true
FROM (VALUES
  ('airport-transfer',  'essentials', 24, false, 24, 'Kashi Cabs (sample)',              'arrival-transfer'),
  ('guided-darshan',    'essentials', 24, true,  24, 'Kashi Guides Collective (sample)', 'vishwanath-darshan'),
  ('aarti-seating',     'essentials',  3, true,   6, 'Dashashwamedh Boatmen (sample)',   NULL),
  ('sunrise-boat-ride', 'premium',    12, true,  12, 'Dashashwamedh Boatmen (sample)',   'sunrise-boat')
) AS v(slug, grp, cutoff, during, free_cancel, supplier, component)
WHERE e.slug = v.slug;

-- New add-ons: a photographer and a private chef (72 hours' notice), and
-- festival boat seats (sold while seats last, non-refundable).
INSERT INTO experiences (city_id, slug, name, description, provider, duration_minutes, price_unit, price, net_cost, gst_bps, hsn_sac, media, sort,
                         addon_group, cutoff_hours, during_stay, free_cancel_hours, non_refundable, supplier_id, sample_data)
SELECT c.id, v.slug, v.name, v.description, 'WanderMate', v.minutes, v.unit, v.price, v.net, v.gst, v.sac, v.media::jsonb, v.sort,
       v.grp, v.cutoff, false, v.free_cancel, v.nonref, (SELECT s.id FROM suppliers s WHERE s.city_id = c.id AND s.name = v.supplier), true
  FROM cities c
  JOIN (VALUES
    ('ghat-photographer', 'Photographer on the ghats', 'A local photographer walks the ghats with you; edited photos within three days.', 60, 'hour', 300000, 200000, 1800, '998385',
     '[{"type":"image","src":"/images/photographer.jpg","alt":"A photographer on the ghats"}]', 5, 'luxury', 72, 72, false, 'Ghat Light Studio (sample)'),
    ('private-chef', 'Private Banarasi dinner by a home chef', 'A home chef cooks a Banarasi vegetarian dinner for you at your stay.', 150, 'couple', 600000, 400000, 500, '996334',
     '[{"type":"image","src":"/images/diya.jpg","alt":"Lamps at dinner"}]', 6, 'luxury', 72, 72, false, 'Banaras Home Kitchen (sample)'),
    ('festival-boat-seat', 'Festival boat seat', 'A seat on a shared boat for the festival evening on the river.', 120, 'person', 350000, 220000, 1800, '999692',
     '[{"type":"image","src":"/images/ghats-lamps.jpg","alt":"Lamps along the ghats"}]', 7, 'premium', 0, 0, true, 'Dashashwamedh Boatmen (sample)')
  ) AS v(slug, name, description, minutes, unit, price, net, gst, sac, media, sort, grp, cutoff, free_cancel, nonref, supplier) ON true
 WHERE c.slug = 'varanasi'
ON CONFLICT (city_id, slug) DO NOTHING;

-- Slots: the photographer at sunrise and sunset, the chef at 19:30, every day;
-- festival boats only on festival dates.
INSERT INTO experience_slots (experience_id, slot_date, start_time, capacity)
SELECT e.id, d::date, t.start_time, t.capacity
  FROM experiences e
  JOIN (VALUES ('ghat-photographer', '06:00'::time, 1), ('ghat-photographer', '17:00'::time, 1), ('private-chef', '19:30'::time, 2)) AS t(slug, start_time, capacity)
    ON t.slug = e.slug
 CROSS JOIN generate_series(current_date, current_date + 400, interval '1 day') d
ON CONFLICT DO NOTHING;

INSERT INTO experience_slots (experience_id, slot_date, start_time, capacity)
SELECT e.id, d::date, '17:30'::time, 30
  FROM experiences e
  JOIN festival_dates f ON f.city_id = e.city_id
 CROSS JOIN LATERAL generate_series(f.starts_on, f.ends_on, interval '1 day') d
 WHERE e.slug = 'festival-boat-seat'
ON CONFLICT DO NOTHING;

COMMIT;
