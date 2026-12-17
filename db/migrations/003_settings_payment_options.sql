-- Curated Stays, revised brief (17 Dec 2026), part 1:
--   * settings that WanderMate changes in the admin panel, not in code
--   * the guest's payment choice: in full, 30% now and the rest online before
--     arrival, or 30% now and the rest on arrival
--   * festival dates (pay in full, non-refundable, one free date change)
--   * a standard cancellation policy kept in settings: a rate plan with no
--     policy of its own uses it

-- Settings: one row per group (payment, cancellation, contacts, ...). The code
-- holds the defaults; a row here overrides them. Every change is audited.
CREATE TABLE settings (
  key         text PRIMARY KEY,
  value       jsonb NOT NULL,
  updated_at  timestamptz NOT NULL DEFAULT now(),
  updated_by  uuid REFERENCES admin_users(id) ON DELETE SET NULL
);
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- Festival dates. A stay with any night inside one is a festival booking.
CREATE TABLE festival_dates (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id      uuid NOT NULL REFERENCES cities(id),
  name         text NOT NULL,
  starts_on    date NOT NULL,
  ends_on      date NOT NULL,
  sample_data  boolean NOT NULL DEFAULT false,
  created_at   timestamptz NOT NULL DEFAULT now(),
  CHECK (ends_on >= starts_on)
);
CREATE INDEX festival_dates_city ON festival_dates (city_id, starts_on, ends_on);
ALTER TABLE festival_dates ENABLE ROW LEVEL SECURITY;

-- A rate plan with no policy uses the standard policy from settings.
ALTER TABLE rate_plans ALTER COLUMN cancellation_policy_id DROP NOT NULL;
ALTER TABLE cancellation_policies ADD COLUMN free_date_changes smallint NOT NULL DEFAULT 0;

ALTER TABLE bookings
  ADD COLUMN payment_option text NOT NULL DEFAULT 'full'
    CHECK (payment_option IN ('full','advance_online','advance_on_arrival')),
  ADD COLUMN festival boolean NOT NULL DEFAULT false,
  ADD COLUMN free_date_changes smallint NOT NULL DEFAULT 0,
  ADD COLUMN date_changes_used smallint NOT NULL DEFAULT 0;

-- Bookings made before this migration took an advance whenever a balance date was set.
UPDATE bookings SET payment_option = 'advance_online' WHERE balance_due_date IS NOT NULL;
