-- Curated Stays: prices that follow the size of the party.
--
-- Boats and cars are hired whole, not by the seat: a private rowing boat
-- takes about 4 guests, a motor boat about 10, a bajra 20 or more; a sedan
-- takes 3 guests with luggage, an Innova 6, a Tempo Traveller 12. So a
-- boat or a transfer is now priced per vehicle: each party gets the cheapest
-- set of vehicles that seats everyone (2 guests: one rowing boat; 9 guests:
-- one motor boat; 14 guests: a motor boat and a rowing boat).
--
-- Each vehicle size is a price option with its own seats, price, cost and
-- the number available a day. Capacity is counted in vehicles, not bookings.

CREATE TABLE price_options (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  component_id   uuid REFERENCES tier_components(id) ON DELETE CASCADE,
  experience_id  uuid REFERENCES experiences(id) ON DELETE CASCADE,
  name           text NOT NULL,                          -- e.g. 'Motor boat', 'Innova Crysta'
  seats          int NOT NULL CHECK (seats BETWEEN 1 AND 60),  -- guests it takes
  price          bigint NOT NULL CHECK (price >= 0),     -- selling price per vehicle, before GST
  net_cost       bigint NOT NULL DEFAULT 0 CHECK (net_cost >= 0),
  per_day        int CHECK (per_day > 0),                -- vehicles of this size a day; NULL: no limit
  active         boolean NOT NULL DEFAULT true,
  sort           int NOT NULL DEFAULT 0,
  CHECK ((component_id IS NULL) <> (experience_id IS NULL))
);
CREATE UNIQUE INDEX price_options_component_name ON price_options (component_id, lower(name)) WHERE component_id IS NOT NULL;
CREATE UNIQUE INDEX price_options_experience_name ON price_options (experience_id, lower(name)) WHERE experience_id IS NOT NULL;
ALTER TABLE price_options ENABLE ROW LEVEL SECURITY;

-- 'vehicle': priced per boat or car from its price options, sized to the party.
-- 'room': once per room booked (a welcome amenity in each room).
ALTER TABLE tier_components DROP CONSTRAINT tier_components_price_unit_check;
ALTER TABLE tier_components ADD CONSTRAINT tier_components_price_unit_check
  CHECK (price_unit IN ('booking','person','couple','hour','room','vehicle'));
ALTER TABLE experiences DROP CONSTRAINT experiences_price_unit_check;
ALTER TABLE experiences ADD CONSTRAINT experiences_price_unit_check
  CHECK (price_unit IN ('person','couple','booking','hour','vehicle'));

-- The vehicles a booked item uses: [{"option_id": "...", "name": "Motor boat", "seats": 10, "count": 1}].
-- Counted against each option's per_day limit.
ALTER TABLE booking_items ADD COLUMN vehicles jsonb;
CREATE INDEX booking_items_vehicles ON booking_items (start_date) WHERE vehicles IS NOT NULL;
