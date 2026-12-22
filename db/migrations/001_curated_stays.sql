-- Curated Stays: core schema (Phase 1, with Phase 2/3 tables ready).
--
-- Conventions
--   * Money is stored in paise (bigint). ₹7,500.00 = 750000.
--   * Percentages and GST rates are stored in basis points (int). 5% = 500, 18% = 1800.
--   * Dates of stay are `date` (property-local calendar days, IST). Moments are timestamptz.
--   * City is a first-class column wherever it matters, so a new city needs no schema change.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------------------------------------------------------------- catalogue

CREATE TABLE cities (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug            text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),
  name            text NOT NULL,
  state           text NOT NULL,
  state_code      text NOT NULL,            -- GST state code, e.g. '09' for Uttar Pradesh
  active          boolean NOT NULL DEFAULT false,
  intro           text NOT NULL DEFAULT '',
  area_guide      jsonb NOT NULL DEFAULT '[]', -- [{title, body}] SEO content for the city page
  hero_image      text,
  hero_video      text,
  seo_title       text,
  seo_description text,
  faqs            jsonb NOT NULL DEFAULT '[]', -- [{q, a}]
  sort            int NOT NULL DEFAULT 0,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE cancellation_policies (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name           text NOT NULL,
  -- Refund tiers, most generous first: cancelling at least `days_before` days before
  -- check-in refunds `refund_bps` of the booking value. Anything later refunds 0.
  tiers          jsonb NOT NULL DEFAULT '[]',
  non_refundable boolean NOT NULL DEFAULT false,
  summary        text NOT NULL,            -- one line shown next to the Pay button
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE properties (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id             uuid NOT NULL REFERENCES cities(id),
  slug                text NOT NULL CHECK (slug ~ '^[a-z0-9-]+$' AND slug <> 'packages'),
  name                text NOT NULL,
  type                text NOT NULL CHECK (type IN ('palace','haveli','boutique','ghat_view','hotel')),
  tagline             text NOT NULL DEFAULT '',
  description         text NOT NULL DEFAULT '',
  best_for            text[] NOT NULL DEFAULT '{}',   -- WanderMate's own notes: "best for"
  room_to_ask_for     text,                           -- WanderMate's own notes
  trip_purposes       text[] NOT NULL DEFAULT '{}',   -- honeymoon, family_elders, spiritual, festival
  address             text NOT NULL DEFAULT '',
  area                text,                           -- ghat or neighbourhood, used on the city map
  lat                 numeric(9,6),
  lng                 numeric(9,6),
  star_category       smallint,
  legal_name          text,
  gstin               text,
  state_code          text NOT NULL,                  -- place of supply for accommodation
  contract_model      text NOT NULL DEFAULT 'merchant' CHECK (contract_model IN ('merchant','commission')),
  commission_bps      int CHECK (commission_bps BETWEEN 0 AND 10000),
  -- Who issues the guest's tax invoice. Confirm per hotel with WanderMate's CA.
  --   wandermate     : merchant model, WanderMate is the supplier
  --   hotel          : commission model, the hotel invoices the guest; WanderMate invoices the hotel for commission
  --   eco_9_5        : commission model where WanderMate pays GST as e-commerce operator under section 9(5)
  invoice_flow        text NOT NULL DEFAULT 'wandermate' CHECK (invoice_flow IN ('wandermate','hotel','eco_9_5')),
  contract_notes      text,
  check_in_time       time NOT NULL DEFAULT '14:00',
  check_out_time      time NOT NULL DEFAULT '11:00',
  house_rules         text[] NOT NULL DEFAULT '{}',
  accessibility_notes text[] NOT NULL DEFAULT '{}',
  amenities           text[] NOT NULL DEFAULT '{}',
  walking_times       jsonb NOT NULL DEFAULT '[]',    -- [{place, minutes, mode}]
  media               jsonb NOT NULL DEFAULT '[]',    -- [{type:'image'|'video', src, alt, poster?}]
  hotel_email         text,                           -- on-request and booking alerts
  hotel_whatsapp      text,
  sponsored           boolean NOT NULL DEFAULT false, -- must be labelled "Sponsored" wherever listed
  status              text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','active','paused')),
  sample_data         boolean NOT NULL DEFAULT false, -- seed rows; never sold while STAYS_ALLOW_SAMPLE is off
  seo_title           text,
  seo_description     text,
  faqs                jsonb NOT NULL DEFAULT '[]',
  sort                int NOT NULL DEFAULT 0,
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now(),
  UNIQUE (city_id, slug),
  CHECK (contract_model = 'merchant' OR commission_bps IS NOT NULL)
);

CREATE TABLE room_types (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id    uuid NOT NULL REFERENCES properties(id),
  slug           text NOT NULL,
  name           text NOT NULL,
  description    text NOT NULL DEFAULT '',
  base_occupancy smallint NOT NULL DEFAULT 2,  -- guests included in the room price
  max_adults     smallint NOT NULL,
  max_children   smallint NOT NULL DEFAULT 0,
  max_occupancy  smallint NOT NULL,
  bed_type       text,
  size_sqm       int,
  view           text,
  amenities      text[] NOT NULL DEFAULT '{}',
  media          jsonb NOT NULL DEFAULT '[]',
  active         boolean NOT NULL DEFAULT true,
  sort           int NOT NULL DEFAULT 0,
  UNIQUE (property_id, slug)
);

CREATE TABLE rate_plans (
  id                     uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_type_id           uuid NOT NULL REFERENCES room_types(id),
  name                   text NOT NULL,
  meal_plan              text NOT NULL DEFAULT 'room_only'
                           CHECK (meal_plan IN ('room_only','breakfast','half_board','full_board','package')),
  cancellation_policy_id uuid NOT NULL REFERENCES cancellation_policies(id),
  on_request_allowed     boolean NOT NULL DEFAULT true,  -- sell beyond allotment on request
  payment_rule           text NOT NULL DEFAULT 'full' CHECK (payment_rule IN ('full','advance')),
  advance_bps            int CHECK (advance_bps BETWEEN 1 AND 10000),
  -- Selling price = net rate + markup, unless a manual price is entered on the day.
  markup_type            text NOT NULL DEFAULT 'percent' CHECK (markup_type IN ('percent','fixed')),
  markup_value           int NOT NULL DEFAULT 0,          -- bps for percent, paise for fixed
  -- GST: accommodation uses the per-room-per-night slab; anything else uses gst_bps.
  gst_mode               text NOT NULL DEFAULT 'accommodation_slab' CHECK (gst_mode IN ('accommodation_slab','fixed')),
  gst_bps                int,
  hsn_sac                text NOT NULL DEFAULT '996311',
  active                 boolean NOT NULL DEFAULT true,
  sort                   int NOT NULL DEFAULT 0,
  CHECK (payment_rule = 'full' OR advance_bps IS NOT NULL),
  CHECK (gst_mode = 'accommodation_slab' OR gst_bps IS NOT NULL)
);

-- One row per room type per night. Rooms "held" are not stored here: they are the
-- sum of active, unexpired rows in inventory_holds, so an abandoned checkout frees
-- its room the moment its hold expires, with no clean-up job needed.
CREATE TABLE daily_inventory (
  room_type_id        uuid NOT NULL REFERENCES room_types(id),
  stay_date           date NOT NULL,
  allotment           int NOT NULL DEFAULT 0 CHECK (allotment >= 0),
  sold                int NOT NULL DEFAULT 0 CHECK (sold >= 0),
  stop_sell           boolean NOT NULL DEFAULT false,
  -- auto: instant while allotment lasts, then on request (if the rate plan allows)
  mode                text NOT NULL DEFAULT 'auto' CHECK (mode IN ('auto','on_request','closed')),
  min_stay            smallint NOT NULL DEFAULT 1,
  closed_to_arrival   boolean NOT NULL DEFAULT false,
  closed_to_departure boolean NOT NULL DEFAULT false,
  updated_at          timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (room_type_id, stay_date)
);

CREATE TABLE daily_rates (
  rate_plan_id  uuid NOT NULL REFERENCES rate_plans(id),
  stay_date     date NOT NULL,
  net_rate      bigint NOT NULL CHECK (net_rate >= 0),       -- what WanderMate pays the hotel (merchant)
  selling_price bigint NOT NULL CHECK (selling_price > 0),   -- taxable value per room per night, base occupancy
  manual        boolean NOT NULL DEFAULT false,              -- selling price entered by hand, not net + markup
  extra_adult   bigint NOT NULL DEFAULT 0,
  extra_child   bigint NOT NULL DEFAULT 0,
  updated_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (rate_plan_id, stay_date)
);

-- Every selling price ever set, so the "was" price can be the lowest price of the
-- previous 30 days (Consumer Protection (E-Commerce) Amendment Rules, 2026).
CREATE TABLE price_history (
  id            bigserial PRIMARY KEY,
  rate_plan_id  uuid NOT NULL,
  stay_date     date NOT NULL,
  selling_price bigint NOT NULL,
  recorded_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX price_history_lookup ON price_history (rate_plan_id, stay_date, recorded_at);

CREATE FUNCTION record_price_history() RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'INSERT' OR NEW.selling_price IS DISTINCT FROM OLD.selling_price THEN
    INSERT INTO price_history (rate_plan_id, stay_date, selling_price)
    VALUES (NEW.rate_plan_id, NEW.stay_date, NEW.selling_price);
  END IF;
  RETURN NEW;
END $$ LANGUAGE plpgsql;

CREATE TRIGGER daily_rates_history AFTER INSERT OR UPDATE ON daily_rates
  FOR EACH ROW EXECUTE FUNCTION record_price_history();

CREATE TABLE experiences (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id          uuid NOT NULL REFERENCES cities(id),
  slug             text NOT NULL,
  name             text NOT NULL,
  description      text NOT NULL DEFAULT '',
  provider         text,
  duration_minutes int,
  price_unit       text NOT NULL DEFAULT 'person' CHECK (price_unit IN ('person','group')),
  price            bigint NOT NULL CHECK (price >= 0),   -- taxable value per unit
  net_cost         bigint NOT NULL DEFAULT 0,
  gst_bps          int NOT NULL,                          -- set by WanderMate's CA, never hard-coded
  hsn_sac          text NOT NULL,
  media            jsonb NOT NULL DEFAULT '[]',
  active           boolean NOT NULL DEFAULT true,
  sort             int NOT NULL DEFAULT 0,
  UNIQUE (city_id, slug)
);

CREATE TABLE experience_slots (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  experience_id uuid NOT NULL REFERENCES experiences(id),
  slot_date     date NOT NULL,
  start_time    time NOT NULL,
  capacity      int NOT NULL CHECK (capacity >= 0),
  sold          int NOT NULL DEFAULT 0 CHECK (sold >= 0),
  stop_sell     boolean NOT NULL DEFAULT false,
  UNIQUE (experience_id, slot_date, start_time)
);

CREATE TABLE packages (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id         uuid NOT NULL REFERENCES cities(id),
  property_id     uuid NOT NULL REFERENCES properties(id),
  slug            text NOT NULL,
  name            text NOT NULL,
  tagline         text NOT NULL DEFAULT '',
  description     text NOT NULL DEFAULT '',
  nights          smallint NOT NULL CHECK (nights > 0),
  itinerary       jsonb NOT NULL DEFAULT '[]',  -- [{day, title, body}]
  inclusions      text[] NOT NULL DEFAULT '{}',
  exclusions      text[] NOT NULL DEFAULT '{}',
  trip_purposes   text[] NOT NULL DEFAULT '{}',
  festival        boolean NOT NULL DEFAULT false,
  media           jsonb NOT NULL DEFAULT '[]',
  price_rules     jsonb NOT NULL DEFAULT '{}',  -- reserved for Phase 2 (package-level offers)
  status          text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','active','paused')),
  sample_data     boolean NOT NULL DEFAULT false,
  seo_title       text,
  seo_description text,
  sort            int NOT NULL DEFAULT 0,
  UNIQUE (city_id, slug)
);

-- A package is available only when every component is available.
CREATE TABLE package_components (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id    uuid NOT NULL REFERENCES packages(id) ON DELETE CASCADE,
  kind          text NOT NULL CHECK (kind IN ('room','experience')),
  rate_plan_id  uuid REFERENCES rate_plans(id),       -- kind = room: all nights of the package
  experience_id uuid REFERENCES experiences(id),      -- kind = experience
  day_offset    smallint NOT NULL DEFAULT 0,          -- 0 = arrival day
  start_time    time,                                 -- which slot on that day
  per_guest     boolean NOT NULL DEFAULT true,        -- quantity = guests, else 1
  sort          int NOT NULL DEFAULT 0,
  CHECK ((kind = 'room' AND rate_plan_id IS NOT NULL) OR (kind = 'experience' AND experience_id IS NOT NULL AND start_time IS NOT NULL))
);

-- ---------------------------------------------------------------- guests and bookings

CREATE TABLE guests (
  id                       uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name                     text NOT NULL,
  email                    text NOT NULL,
  mobile                   text NOT NULL,
  nationality              text NOT NULL,
  marketing_opt_in         boolean NOT NULL DEFAULT false,
  created_at               timestamptz NOT NULL DEFAULT now(),
  erased_at                timestamptz          -- personal data removed on request (DPDP)
);
CREATE INDEX guests_email ON guests (lower(email));

-- Every consent given or withdrawn: when, how, and the exact wording version.
CREATE TABLE consent_records (
  id           bigserial PRIMARY KEY,
  guest_id     uuid NOT NULL REFERENCES guests(id),
  booking_id   uuid,
  purpose      text NOT NULL CHECK (purpose IN ('booking_terms','marketing')),
  granted      boolean NOT NULL,
  text_version text NOT NULL,
  method       text NOT NULL,              -- e.g. 'checkout_checkbox', 'manage_booking', 'admin_on_request'
  ip           inet,
  user_agent   text,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE bookings (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code                 text NOT NULL UNIQUE,                 -- shown to guests, e.g. WMS-7K2QF9
  city_id              uuid NOT NULL REFERENCES cities(id),
  property_id          uuid NOT NULL REFERENCES properties(id),
  package_id           uuid REFERENCES packages(id),
  guest_id             uuid NOT NULL REFERENCES guests(id),
  status               text NOT NULL CHECK (status IN (
                         'pending_payment','on_request','confirmed','checked_in','completed',
                         'declined','expired','cancelled_by_guest','cancelled_by_wandermate',
                         'cancelled_by_hotel','no_show')),
  mode                 text NOT NULL CHECK (mode IN ('instant','on_request')),
  check_in             date NOT NULL,
  check_out            date NOT NULL,
  adults               smallint NOT NULL CHECK (adults > 0),
  children             smallint NOT NULL DEFAULT 0,
  arrival_time         text,
  special_requests     text,
  customer_gstin       text,
  customer_business    text,
  -- Money, in paise. Snapshotted at checkout; later rate changes never touch them.
  taxable_total        bigint NOT NULL,
  tax_total            bigint NOT NULL,
  grand_total          bigint NOT NULL,
  amount_due_now       bigint NOT NULL,
  amount_paid          bigint NOT NULL DEFAULT 0,
  amount_refunded      bigint NOT NULL DEFAULT 0,
  balance_due_date     date,
  price_snapshot       jsonb NOT NULL,          -- the full quote shown to the guest
  policy_snapshot      jsonb NOT NULL,          -- the cancellation policy shown to the guest
  hold_expires_at      timestamptz,
  respond_by           timestamptz,             -- on-request deadline
  source               jsonb NOT NULL DEFAULT '{}',  -- UTM and referrer
  cancel_reason        text,
  internal_notes       text,
  created_at           timestamptz NOT NULL DEFAULT now(),
  updated_at           timestamptz NOT NULL DEFAULT now(),
  confirmed_at         timestamptz,
  cancelled_at         timestamptz,
  CHECK (check_out > check_in),
  CHECK (amount_paid >= 0 AND amount_refunded >= 0 AND amount_refunded <= amount_paid)
);
CREATE INDEX bookings_status ON bookings (status, respond_by);
CREATE INDEX bookings_check_in ON bookings (check_in);
CREATE INDEX bookings_guest ON bookings (guest_id);

CREATE TABLE booking_items (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id          uuid NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  kind                text NOT NULL CHECK (kind IN ('room','experience')),
  room_type_id        uuid REFERENCES room_types(id),
  rate_plan_id        uuid REFERENCES rate_plans(id),
  experience_id       uuid REFERENCES experiences(id),
  slot_id             uuid REFERENCES experience_slots(id),
  start_date          date NOT NULL,
  end_date            date NOT NULL,           -- exclusive for rooms; same day for experiences
  quantity            int NOT NULL CHECK (quantity > 0),
  description         text NOT NULL,
  hsn_sac             text NOT NULL,
  lines               jsonb NOT NULL,          -- per room per night (or per slot): taxable, gst_bps, tax, net_cost
  net_cost            bigint NOT NULL,
  taxable             bigint NOT NULL,
  tax                 bigint NOT NULL,
  total               bigint NOT NULL,
  mode                text NOT NULL CHECK (mode IN ('instant','on_request')),
  cancellation_policy jsonb NOT NULL
);
CREATE INDEX booking_items_booking ON booking_items (booking_id);

CREATE TABLE inventory_holds (
  id           bigserial PRIMARY KEY,
  booking_id   uuid NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  room_type_id uuid REFERENCES room_types(id),
  stay_date    date,
  slot_id      uuid REFERENCES experience_slots(id),
  quantity     int NOT NULL CHECK (quantity > 0),
  expires_at   timestamptz NOT NULL,
  status       text NOT NULL DEFAULT 'active' CHECK (status IN ('active','consumed','released')),
  CHECK ((room_type_id IS NOT NULL AND stay_date IS NOT NULL) OR slot_id IS NOT NULL)
);
CREATE INDEX inventory_holds_room ON inventory_holds (room_type_id, stay_date) WHERE status = 'active';
CREATE INDEX inventory_holds_slot ON inventory_holds (slot_id) WHERE status = 'active';

-- ---------------------------------------------------------------- payments

CREATE TABLE payments (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id          uuid NOT NULL REFERENCES bookings(id),
  purpose             text NOT NULL CHECK (purpose IN ('initial','balance','modification')),
  gateway             text NOT NULL DEFAULT 'razorpay',
  gateway_order_id    text NOT NULL UNIQUE,
  gateway_payment_id  text UNIQUE,
  amount              bigint NOT NULL CHECK (amount > 0),
  currency            text NOT NULL DEFAULT 'INR',
  method              text,                 -- upi, card, netbanking, wallet, emi. Never card numbers.
  status              text NOT NULL DEFAULT 'created' CHECK (status IN ('created','captured','failed')),
  created_at          timestamptz NOT NULL DEFAULT now(),
  captured_at         timestamptz
);
CREATE INDEX payments_booking ON payments (booking_id);

-- Every webhook received, verified or not. The unique event id makes a repeated
-- delivery a no-op.
CREATE TABLE webhook_events (
  id              bigserial PRIMARY KEY,
  gateway         text NOT NULL,
  event_id        text NOT NULL,
  event_type      text NOT NULL,
  signature_valid boolean NOT NULL,
  payload         jsonb NOT NULL,
  received_at     timestamptz NOT NULL DEFAULT now(),
  processed_at    timestamptz,
  error           text,
  UNIQUE (gateway, event_id)
);

CREATE TABLE refunds (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id        uuid NOT NULL REFERENCES bookings(id),
  payment_id        uuid NOT NULL REFERENCES payments(id),
  amount            bigint NOT NULL CHECK (amount > 0),
  reason            text NOT NULL,
  idempotency_key   text NOT NULL UNIQUE,
  gateway_refund_id text UNIQUE,
  status            text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','processed','failed')),
  error             text,
  created_at        timestamptz NOT NULL DEFAULT now(),
  processed_at      timestamptz
);

-- ---------------------------------------------------------------- GST documents

-- Gapless numbering per series and financial year (GST: max 16 characters).
CREATE TABLE document_series (
  series      text NOT NULL,          -- e.g. 'INV', 'CN'
  fy          text NOT NULL,          -- e.g. '26-27'
  next_number int NOT NULL DEFAULT 1,
  PRIMARY KEY (series, fy)
);

CREATE TABLE tax_documents (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind           text NOT NULL CHECK (kind IN ('invoice','credit_note','commission_invoice')),
  number         text NOT NULL UNIQUE,
  booking_id     uuid NOT NULL REFERENCES bookings(id),
  refers_to      uuid REFERENCES tax_documents(id),   -- credit note -> invoice
  supplier       jsonb NOT NULL,      -- legal name, address, GSTIN, state code
  recipient      jsonb NOT NULL,      -- guest (or business with GSTIN), or hotel for commission
  place_of_supply text NOT NULL,      -- state code
  lines          jsonb NOT NULL,      -- [{description, hsn_sac, quantity, taxable, gst_bps, cgst, sgst, igst}]
  taxable        bigint NOT NULL,
  cgst           bigint NOT NULL,
  sgst           bigint NOT NULL,
  igst           bigint NOT NULL,
  total          bigint NOT NULL,
  reason         text,
  issued_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX tax_documents_booking ON tax_documents (booking_id);

CREATE TABLE hotel_payouts (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES properties(id),
  booking_ids uuid[] NOT NULL,
  amount      bigint NOT NULL,
  due_date    date NOT NULL,
  status      text NOT NULL DEFAULT 'due' CHECK (status IN ('due','paid','cancelled')),
  reference   text,
  paid_at     timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------- messaging

-- Outbox: every message is recorded first, then sent, so nothing is lost and
-- the admin can see what each guest and hotel was told.
CREATE TABLE notifications (
  id          bigserial PRIMARY KEY,
  booking_id  uuid REFERENCES bookings(id),
  audience    text NOT NULL CHECK (audience IN ('guest','hotel','wandermate')),
  channel     text NOT NULL CHECK (channel IN ('email','sms','whatsapp')),
  template    text NOT NULL,
  recipient   text NOT NULL,
  data        jsonb NOT NULL DEFAULT '{}',
  dedupe_key  text UNIQUE,              -- one reminder per booking per kind, however often the job runs
  status      text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','sent','failed','skipped')),
  attempts    int NOT NULL DEFAULT 0,
  last_error  text,
  created_at  timestamptz NOT NULL DEFAULT now(),
  sent_at     timestamptz
);
CREATE INDEX notifications_queue ON notifications (status, created_at) WHERE status = 'queued';

-- Signed links for hotels to accept or decline on-request bookings.
CREATE TABLE action_tokens (
  token_hash  text PRIMARY KEY,
  booking_id  uuid NOT NULL REFERENCES bookings(id),
  action      text NOT NULL CHECK (action IN ('hotel_respond')),
  expires_at  timestamptz NOT NULL,
  used_at     timestamptz
);

-- ---------------------------------------------------------------- Phase 2 ready

CREATE TABLE coupons (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code        text NOT NULL UNIQUE,
  kind        text NOT NULL CHECK (kind IN ('percent','fixed')),
  value       int NOT NULL,
  min_value   bigint NOT NULL DEFAULT 0,
  max_uses    int,
  used        int NOT NULL DEFAULT 0,
  single_use_per_guest boolean NOT NULL DEFAULT false,
  valid_from  timestamptz,
  valid_to    timestamptz,
  terms       text NOT NULL DEFAULT '',
  active      boolean NOT NULL DEFAULT true
);

CREATE TABLE reviews (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id    uuid NOT NULL UNIQUE REFERENCES bookings(id),  -- verified stays only
  property_id   uuid NOT NULL REFERENCES properties(id),
  rating        smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title         text,
  body          text NOT NULL,
  incentive     text,                    -- disclosed on the review if any incentive was given
  status        text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','published','rejected')),
  reject_reason text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  published_at  timestamptz
);

-- ---------------------------------------------------------------- grievances, admin, audit

CREATE TABLE grievances (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket          text NOT NULL UNIQUE,
  booking_id      uuid REFERENCES bookings(id),
  name            text NOT NULL,
  email           text NOT NULL,
  mobile          text,
  description     text NOT NULL,
  status          text NOT NULL DEFAULT 'received' CHECK (status IN ('received','acknowledged','resolved','closed')),
  received_at     timestamptz NOT NULL DEFAULT now(),
  acknowledged_at timestamptz,          -- within 48 hours
  resolved_at     timestamptz,          -- within one month
  outcome         text
);

CREATE TABLE admin_users (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email           text NOT NULL UNIQUE,
  name            text NOT NULL,
  password_hash   text NOT NULL,
  totp_secret_enc text,                 -- encrypted with STAYS_ENCRYPTION_KEY
  totp_enabled    boolean NOT NULL DEFAULT false,
  role            text NOT NULL CHECK (role IN ('owner','operations','finance','content')),
  active          boolean NOT NULL DEFAULT true,
  failed_logins   int NOT NULL DEFAULT 0,
  locked_until    timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now(),
  last_login_at   timestamptz
);

CREATE TABLE admin_sessions (
  token_hash   text PRIMARY KEY,
  user_id      uuid NOT NULL REFERENCES admin_users(id),
  mfa_passed   boolean NOT NULL DEFAULT false,
  created_at   timestamptz NOT NULL DEFAULT now(),
  expires_at   timestamptz NOT NULL,
  ip           inet,
  user_agent   text
);

CREATE TABLE audit_log (
  id          bigserial PRIMARY KEY,
  actor_type  text NOT NULL CHECK (actor_type IN ('admin','system','guest','hotel','gateway')),
  actor_id    text,
  action      text NOT NULL,
  entity      text NOT NULL,
  entity_id   text,
  before      jsonb,
  after       jsonb,
  ip          inet,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_log_entity ON audit_log (entity, entity_id, created_at);

-- Simple fixed-window rate limiter for login, OTP, lookup and checkout.
CREATE TABLE rate_limits (
  key          text PRIMARY KEY,
  window_start timestamptz NOT NULL,
  count        int NOT NULL
);
