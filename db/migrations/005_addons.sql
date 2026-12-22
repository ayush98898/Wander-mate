-- Curated Stays, revised brief (17 Dec 2026), part 3: add-ons.
--
-- Add-ons are the bookable extras (experiences) in three groups: Essentials,
-- Premium and Luxury. Each has a price unit, a capacity per date and slot, a
-- cut-off before its start, its own cancellation terms, GST and a supplier.
-- None is ever pre-selected. After booking, guests can add them (and upgrade
-- their tier) from Manage booking until each cut-off: paid separately with
-- its own invoice, or added to the balance if only the advance was paid.

-- 'group' (one price for the party) becomes 'booking'; couple and hour are new.
ALTER TABLE experiences DROP CONSTRAINT experiences_price_unit_check;
UPDATE experiences SET price_unit = 'booking' WHERE price_unit = 'group';
ALTER TABLE experiences ADD CONSTRAINT experiences_price_unit_check CHECK (price_unit IN ('person','couple','booking','hour'));

ALTER TABLE experiences
  ADD COLUMN addon_group          text NOT NULL DEFAULT 'essentials' CHECK (addon_group IN ('essentials','premium','luxury')),
  -- Hours before the start after which it can no longer be booked; 0 = while places last.
  ADD COLUMN cutoff_hours         int NOT NULL DEFAULT 24 CHECK (cutoff_hours BETWEEN 0 AND 720),
  -- Can be added after check-in, during the stay (same-day items).
  ADD COLUMN during_stay          boolean NOT NULL DEFAULT false,
  -- Its own terms: a full refund if cancelled at least this many hours before it starts.
  ADD COLUMN free_cancel_hours    int NOT NULL DEFAULT 24 CHECK (free_cancel_hours BETWEEN 0 AND 720),
  ADD COLUMN non_refundable       boolean NOT NULL DEFAULT false,
  ADD COLUMN supplier_id          uuid REFERENCES suppliers(id),
  -- Not offered to a booking whose tier already includes this component.
  ADD COLUMN same_as_component_id uuid REFERENCES tier_components(id),
  ADD COLUMN sample_data          boolean NOT NULL DEFAULT false;

-- Anything added after the booking was made: add-ons, tier upgrades, or both.
CREATE TABLE booking_extras (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id      uuid NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  kind            text NOT NULL CHECK (kind IN ('addon','upgrade')),
  -- pay_now: a separate payment and invoice. balance: added to what is still due.
  settlement      text NOT NULL CHECK (settlement IN ('pay_now','balance')),
  status          text NOT NULL DEFAULT 'pending_payment'
                    CHECK (status IN ('pending_payment','paid','added_to_balance','refunded')),
  from_tier_id    uuid REFERENCES tiers(id),
  to_tier_id      uuid REFERENCES tiers(id),
  items           jsonb NOT NULL,   -- the priced items, as quoted
  taxable         bigint NOT NULL,
  tax             bigint NOT NULL,
  total           bigint NOT NULL CHECK (total > 0),
  hold_expires_at timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now(),
  applied_at      timestamptz
);
CREATE INDEX booking_extras_booking ON booking_extras (booking_id);

ALTER TABLE booking_items ADD COLUMN extra_id uuid REFERENCES booking_extras(id);
-- Places an add-on takes in its slot: one per unit, but one in all for hourly
-- add-ons (two hours with the photographer is still one photographer).
ALTER TABLE booking_items ADD COLUMN places int CHECK (places > 0);
ALTER TABLE inventory_holds ADD COLUMN extra_id uuid REFERENCES booking_extras(id);
ALTER TABLE payments ADD COLUMN extra_id uuid REFERENCES booking_extras(id);
ALTER TABLE tax_documents ADD COLUMN extra_id uuid REFERENCES booking_extras(id);

-- One pre-arrival suggestion, about 7 days before arrival, with an opt-out.
ALTER TABLE bookings
  ADD COLUMN addon_tips_opt_out boolean NOT NULL DEFAULT false,
  ADD COLUMN addon_tip_sent_at  timestamptz;

ALTER TABLE booking_extras ENABLE ROW LEVEL SECURITY;
