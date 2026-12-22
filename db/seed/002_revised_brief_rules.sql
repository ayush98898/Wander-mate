-- SAMPLE DATA, revised brief (17 Dec 2026): sample rates use the standard policy
-- from Settings and take a 30% advance; sample festival dates for testing.

BEGIN;

-- Sample rate plans: no policy of their own (the standard one applies), advance allowed
-- (the advance share itself comes from Settings).
UPDATE rate_plans rp SET cancellation_policy_id = NULL, payment_rule = 'advance', advance_bps = 3000
  FROM room_types rt JOIN properties p ON p.id = rt.property_id
 WHERE rt.id = rp.room_type_id AND p.sample_data;

-- Sample festival dates (real dates to be entered in Settings by WanderMate).
INSERT INTO festival_dates (city_id, name, starts_on, ends_on, sample_data)
SELECT c.id, v.name, v.starts_on::date, v.ends_on::date, true
  FROM cities c
  JOIN (VALUES
    ('Dev Deepawali (sample dates)', '2027-11-12', '2027-11-14'),
    ('Holi (sample dates)', '2027-03-20', '2027-03-22')
  ) AS v(name, starts_on, ends_on) ON true
 WHERE c.slug = 'varanasi';

COMMIT;
