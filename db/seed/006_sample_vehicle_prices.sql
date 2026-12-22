-- Sample prices that follow the size of the party (17 Dec 2026).
--
-- Boats and cars are hired whole, so they are priced per vehicle and each
-- party gets the cheapest set that seats everyone. Rates researched in
-- December 2026 from Varanasi operators' published fares (net cost below is
-- what a boatman or cab company charges; price is WanderMate's selling price
-- before GST, with porters, a fixed pick-up point and a WhatsApp contact):
--
--   Airport or station transfer, one way: sedan about ₹900 (3 guests with
--   luggage), Innova Crysta ₹1,600–2,000 (6), 12-seat Tempo Traveller
--   ₹2,200–3,000 (12).
--   Private boat, about 1.5 hours: rowing boat ₹1,200–3,000 (about 4),
--   motor boat ₹3,500–4,000 (about 10), bajra ₹8,000–12,000 (20 or more).
--
-- Every row is marked sample. [Decide] real costs, prices and how many of
-- each size the suppliers can give a day, in Admin → Tiers and Admin → Add-ons.

BEGIN;

-- Tier parts priced per vehicle.
UPDATE tier_components SET price_unit = 'vehicle', capacity_per_day = NULL
 WHERE slug IN ('arrival-transfer','departure-transfer','aarti-boat','sunrise-boat') AND sample_data;

INSERT INTO price_options (component_id, name, seats, price, net_cost, per_day, sort)
SELECT tc.id, v.name, v.seats, v.price, v.net, v.per_day, v.sort
  FROM tier_components tc
  JOIN (VALUES
    ('arrival-transfer',   'Sedan (Dzire or similar)',     3,  150000,  100000, 10, 1),
    ('arrival-transfer',   'Innova Crysta',                6,  270000,  190000,  5, 2),
    ('arrival-transfer',   'Tempo Traveller',  12,  420000,  300000,  2, 3),
    ('departure-transfer', 'Sedan (Dzire or similar)',     3,  150000,  100000, 10, 1),
    ('departure-transfer', 'Innova Crysta',                6,  270000,  190000,  5, 2),
    ('departure-transfer', 'Tempo Traveller',  12,  420000,  300000,  2, 3),
    ('aarti-boat',         'Private rowing boat',          4,  300000,  200000,  6, 1),
    ('aarti-boat',         'Private motor boat',          10,  580000,  400000,  3, 2),
    ('aarti-boat',         'Bajra (large boat)',          24, 1400000, 1000000,  1, 3),
    ('sunrise-boat',       'Private rowing boat',          4,  180000,  120000,  8, 1),
    ('sunrise-boat',       'Private motor boat',          10,  400000,  280000,  3, 2),
    ('sunrise-boat',       'Bajra (large boat)',          24, 1100000,  800000,  1, 3)
  ) AS v(slug, name, seats, price, net, per_day, sort) ON v.slug = tc.slug
 WHERE tc.sample_data
ON CONFLICT DO NOTHING;

-- One welcome amenity in each room, not one per booking.
UPDATE tier_components SET price_unit = 'room', description = 'Banarasi sweets and a handwritten note in each of your rooms.'
 WHERE slug = 'welcome-amenity' AND sample_data;

-- Dinner for the whole party, priced per guest rather than per couple
-- (a party of 5 was paying for 6).
UPDATE tier_components SET price_unit = 'person', price = 225000, net_cost = 150000, capacity_per_day = 16,
       description = 'A table set apart for your party, with a Banarasi menu.'
 WHERE slug = 'private-dinner' AND sample_data;

-- Add-ons priced per vehicle. Slot places now count boats or cars.
UPDATE experiences SET price_unit = 'vehicle'
 WHERE slug IN ('airport-transfer','sunrise-boat-ride') AND sample_data;

INSERT INTO price_options (experience_id, name, seats, price, net_cost, sort)
SELECT e.id, v.name, v.seats, v.price, v.net, v.sort
  FROM experiences e
  JOIN (VALUES
    ('airport-transfer',  'Sedan (Dzire or similar)',    3, 150000, 100000, 1),
    ('airport-transfer',  'Innova Crysta',               6, 270000, 190000, 2),
    ('airport-transfer',  'Tempo Traveller', 12, 420000, 300000, 3),
    ('sunrise-boat-ride', 'Private rowing boat',         4, 250000, 150000, 1),
    ('sunrise-boat-ride', 'Private motor boat',         10, 480000, 300000, 2)
  ) AS v(slug, name, seats, price, net, sort) ON v.slug = e.slug
 WHERE e.sample_data
ON CONFLICT DO NOTHING;

COMMIT;
