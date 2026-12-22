-- Curated Stays, revised brief (17 Dec 2026), part 2: tiers.
--
-- Every hotel is sold in three tiers:
--   Stay                 the room, the WanderMate Touch and the hotel's signature moment
--   Stay & Experience    Stay + airport/station transfers + a private boat for the evening aarti
--   Stay Signature       Stay & Experience + guided Kashi Vishwanath darshan + a private dinner or rooftop breakfast
-- A tier includes everything in the tiers below it. Its price is the room's
-- selling price plus the prices of its components; each component has its own
-- cost, selling price, GST rate, daily capacity and supplier.

CREATE TABLE suppliers (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id       uuid NOT NULL REFERENCES cities(id),
  name          text NOT NULL,
  kind          text NOT NULL DEFAULT 'other'
                  CHECK (kind IN ('boat','transport','guide','dining','photographer','chef','hotel','other')),
  contact_name  text,
  phone         text,
  whatsapp      text,
  email         text,
  gstin         text,
  notes         text,
  active        boolean NOT NULL DEFAULT true,
  sample_data   boolean NOT NULL DEFAULT false,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE tier_components (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id           uuid NOT NULL REFERENCES cities(id),
  slug              text NOT NULL,
  name              text NOT NULL,
  description       text NOT NULL DEFAULT '',
  -- 'touch' parts make up the WanderMate Touch, included in every booking.
  kind              text NOT NULL DEFAULT 'other'
                      CHECK (kind IN ('touch','transfer','boat','darshan','dining','other')),
  price_unit        text NOT NULL DEFAULT 'booking' CHECK (price_unit IN ('booking','person','couple','hour')),
  price             bigint NOT NULL CHECK (price >= 0),     -- selling price per unit, before GST
  net_cost          bigint NOT NULL DEFAULT 0 CHECK (net_cost >= 0),
  gst_bps           int CHECK (gst_bps BETWEEN 0 AND 2800),  -- NULL: the default from Settings
  hsn_sac           text NOT NULL DEFAULT '998555',
  capacity_per_day  int CHECK (capacity_per_day > 0),        -- units a day; NULL: no limit
  supplier_id       uuid REFERENCES suppliers(id),
  active            boolean NOT NULL DEFAULT true,
  sample_data       boolean NOT NULL DEFAULT false,
  sort              int NOT NULL DEFAULT 0,
  UNIQUE (city_id, slug)
);

CREATE TABLE tiers (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id  uuid NOT NULL REFERENCES properties(id),
  level        text NOT NULL CHECK (level IN ('stay','experience','signature')),
  name         text NOT NULL,
  tagline      text NOT NULL DEFAULT '',
  active       boolean NOT NULL DEFAULT true,
  UNIQUE (property_id, level)
);

-- What each tier adds to the tier below it. day_offset 0 is the arrival day;
-- an offset past the last day falls on the departure day.
CREATE TABLE tier_items (
  tier_id       uuid NOT NULL REFERENCES tiers(id) ON DELETE CASCADE,
  component_id  uuid NOT NULL REFERENCES tier_components(id),
  quantity      int NOT NULL DEFAULT 1 CHECK (quantity > 0),
  day_offset    int NOT NULL DEFAULT 0 CHECK (day_offset >= 0),
  sort          int NOT NULL DEFAULT 0,
  PRIMARY KEY (tier_id, component_id)
);

-- The hotel's signature moment, part of every tier. Free unless it has a
-- component, whose price is then added to every tier.
CREATE TABLE signature_moments (
  property_id   uuid PRIMARY KEY REFERENCES properties(id),
  name          text NOT NULL,
  description   text NOT NULL DEFAULT '',
  component_id  uuid REFERENCES tier_components(id)
);

ALTER TABLE booking_items DROP CONSTRAINT booking_items_kind_check;
ALTER TABLE booking_items ADD CONSTRAINT booking_items_kind_check CHECK (kind IN ('room','experience','component'));
ALTER TABLE booking_items
  ADD COLUMN component_id uuid REFERENCES tier_components(id),
  ADD COLUMN supplier_id uuid REFERENCES suppliers(id);
CREATE INDEX booking_items_component ON booking_items (component_id, start_date) WHERE component_id IS NOT NULL;

ALTER TABLE bookings
  ADD COLUMN tier_id uuid REFERENCES tiers(id),
  ADD COLUMN tier_level text CHECK (tier_level IN ('stay','experience','signature'));

-- Suppliers receive job sheets.
ALTER TABLE notifications DROP CONSTRAINT notifications_audience_check;
ALTER TABLE notifications ADD CONSTRAINT notifications_audience_check CHECK (audience IN ('guest','hotel','wandermate','supplier'));

ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE tier_components ENABLE ROW LEVEL SECURITY;
ALTER TABLE tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE tier_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE signature_moments ENABLE ROW LEVEL SECURITY;
