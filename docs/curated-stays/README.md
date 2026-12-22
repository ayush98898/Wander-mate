# WanderMate Curated Stays

Booking for premium Varanasi stays and packages, built into the existing Next.js site under `/stays`, with a staff admin under `/admin`. This is Phase 1 of the developer brief of 17 December 2026.

**Nothing is live until** this branch is merged and `STAYS_ENABLED=1` is set in Vercel. Until then every `/stays`, `/admin` and `/api/stays` address returns 404, and the menu link is hidden.

Related documents:

- [COMPLIANCE.md](./COMPLIANCE.md): the legal checklist, to re-check before launch and whenever rules change
- [DECISIONS.md](./DECISIONS.md): every [Decide] item, its default and where to change it
- [PROPOSAL.md](./PROPOSAL.md): answers to the brief's seven proposal questions
- [LAUNCH.md](./LAUNCH.md): what WanderMate must supply or switch on before launch

## How it fits together

| Part | Where |
| --- | --- |
| Database schema | `db/migrations/001_curated_stays.sql` (PostgreSQL 14+) |
| Sample data (two sample hotels, experiences, one package) | `db/seed/001_sample_varanasi.sql` |
| Booking engine: quotes, GST, holds, payments, on-request, cancellations, refunds | `src/lib/stays/booking.ts`, `quote.ts`, `availability.ts` |
| GST invoices and credit notes | `src/lib/stays/documents.ts` |
| Razorpay (orders, signature checks, webhooks, refunds) | `src/lib/stays/razorpay.ts`, `webhooks.ts` |
| Email, SMS and WhatsApp queue | `src/lib/stays/notify.ts` |
| Reminders and the 5-minute job | `src/lib/stays/reminders.ts`, `src/app/api/stays/cron/route.ts` |
| Guest pages | `src/app/stays/**` |
| Guest API | `src/app/api/stays/**` |
| Admin pages and actions | `src/app/admin/**`, `src/lib/stays/admin.ts`, `admin-auth.ts` |
| Draft policy pages | `src/lib/stays/legal.ts`, shown at `/stays/legal/<page>` |
| Tests | `tests/stays/*.test.ts` |

### Rules the engine keeps

- **Money** is whole paise in the database (`bigint`); rates are basis points (500 = 5%).
- **GST on rooms** is worked out per room per night: 5% when that night's taxable value is ₹7,500 or less, 18% above. Experiences and transfers use the rate set on them.
- **No double booking.** Rooms held are counted from active, unexpired rows in `inventory_holds`. Checkout locks the night's inventory row (`SELECT … FOR UPDATE`) in its own statement, then counts holds in a fresh statement, so a checkout that waited on the lock sees holds committed while it waited. The tests fire 12 checkouts at 3 rooms: exactly 3 succeed.
- **Holds** expire after 15 minutes, with no clean-up job needed.
- **Payments** are confirmed only by a verified signature: checkout HMAC or webhook HMAC on the raw body. Each webhook event id is stored once, so a repeat delivery does nothing. If the room sold out while the guest paid, the booking is cancelled and refunded automatically.
- **The total shown is the total charged.** If the price or availability changed between quote and payment, checkout refuses with the new quote (HTTP 409) rather than charging a different amount.
- **No "was" prices.** `price_history` still records every price change, but guests only ever see one tax-inclusive price.
- **Tiers.** A hotel's quote adds the chosen tier's components (Stay by default), each on its service date (arrival + day offset, never after departure), priced per booking, person, couple or hour, with its own GST. A component with a daily capacity is counted against live bookings, and the component rows are locked at checkout so two guests can't take the last boat.
- **Add-ons.** Each add-on is checked against its own cut-off, the stay's dates and its live places (sold + active holds); slot rows are locked in id order at checkout. Each keeps its own cancellation terms, counted from when it starts. After booking, `extras.ts` sells add-ons and tier upgrades from Manage booking: on the balance if one is due, otherwise as a separate payment with its own invoice.
- **Prices that follow the party.** Boats and cars are hired whole, so a transfer or private boat is priced per vehicle: each size (sedan, Innova Crysta, Tempo Traveller; rowing boat, motor boat, bajra) has the guests it takes, a price, a cost and how many there are a day, and `planFleet` in `quote.ts` gives each party the cheapest set that seats everyone (fewer vehicles on a tie). 2 guests get a sedan and a rowing boat; 9 get a Tempo Traveller and a motor boat. Inventory is counted in vehicles of each size (`booking_items.vehicles`); when the motor boats are gone, a party is seated in smaller boats if any are left, otherwise the tier is shown as full. Children take a seat. Welcome amenities are per room; darshan and dinner per guest.
- **Discovery.** With dates and guests, the city page prices every listed stay with the same `buildQuote` that checkout uses (cheapest instant-or-on-request plan, enough rooms for the party, Stay tier), so the card shows the real total for the stay. Instant stays come first, then on request; stays that can't take the party on those dates are listed separately with the reason. Filters: stay type and trip purpose. A shortlist of up to 3 stays in one city is kept in the guest's browser only (`localStorage`) and opens a side-by-side comparison at `/stays/{city}/compare` (`src/lib/stays/discovery.ts`).
- **No card data.** Payment happens in Razorpay's hosted checkout; only order and payment ids, amount and method (e.g. "upi") are stored.
- **Audit log.** Every booking change, admin action, sign-in and export is written to `audit_log`. The admin can't edit or delete it.

### Booking statuses

`pending_payment` → `confirmed` (instant) or `on_request` → `confirmed` / `declined`. Then `checked_in` → `completed`, or `no_show`. Cancellations: `cancelled_by_guest`, `cancelled_by_hotel`, `cancelled_by_wandermate`. A checkout whose hold lapses unpaid becomes `expired`.

## Running it locally

```bash
npm install
```

Create a Postgres database, then:

```bash
export DATABASE_URL=postgres://user:pass@localhost:5432/wm_stays
```

```bash
npm run db:migrate
```

```bash
npm run db:seed
```

```bash
STAYS_ENABLED=1 NEXT_PUBLIC_STAYS_ENABLED=1 STAYS_ALLOW_SAMPLE=1 STAYS_FAKE_PAYMENTS=1 npm run dev
```

Open `/stays`. With `STAYS_FAKE_PAYMENTS=1` (refused in production) the pay button completes a simulated payment, so the whole flow works without Razorpay keys.

Create the first admin, then sign in at `/admin/login`:

```bash
npm run admin:create-owner -- you@wandermate.in "Your Name"
```

It prints a one-time password. At first sign in you scan a QR code with an authenticator app; two-step sign in can't be skipped.

For a Vercel preview whose database came from the Supabase or Neon integration, pull the preview's variables and run it against them (the script reads `POSTGRES_URL*` as well as `DATABASE_URL`):

```bash
vercel env pull .env.preview.local --environment=preview
node --env-file=.env.preview.local scripts/stays-admin.mjs create-owner you@wandermate.in "Your Name"
```

Delete `.env.preview.local` afterwards; it holds the database password.

### Tests

The tests need a throwaway database; they wipe and reload it.

```bash
TEST_DATABASE_URL=postgres://user:pass@localhost:5432/wm_stays_test npm test
```

66 tests cover the brief's acceptance tests that can be automated (GST slabs, total equals charge, concurrent last-room bookings, hold release, duplicate and forged webhooks, on-request accept and expiry with refund, cancellation refund with credit note, "was" price, consent records, no card columns, audit entries) plus the admin (TOTP test vectors from RFC 6238, bulk edits, erasure, refund caps, CSV safety), the booking rules, tiers, party-size pricing (the cheapest boats and cars for 2, 4, 9 and 12 guests, per-room and per-guest parts, the last motor boat going and the party moving to rowing boats, add-on slots counted in vehicles), discovery (filters, real totals for the dates, rooms for the party, unavailable stays ranked last with a reason, comparison capped at 3 and showing no hotel net rates or commission), and add-ons (cut-offs, tier-included items hidden, own cancellation terms, separate payment and invoice, adding to the balance, upgrades, during-stay items, sold-out refund, credit notes across invoices, one suggestion with opt-out).

## Deploying on Vercel

1. **Database.** Create a Postgres database in the Mumbai region (for example Neon, Supabase or AWS RDS `ap-south-1`). Keeping data and logs in India also helps with the CERT-In 180-day log rule. On Supabase, migration `002` turns on row level security and removes the browser-facing API roles' access, so guest data is never readable with the project's public key. Turn on daily backups and test a restore once.
2. **Run the migration and seed** against it from your computer with `npm run db:migrate`. Skip `db:seed` in production, or run it to see sample hotels on staging: sample rows can never be booked in production.
3. **Set the environment variables** below in Vercel, for Preview (staging) and Production separately.
4. **Razorpay webhook.** In the Razorpay dashboard add `https://www.wandermate.in/api/stays/webhooks/razorpay` with the events `payment.captured`, `order.paid`, `payment.failed`, `refund.processed` and `refund.failed`, and use the same secret as `RAZORPAY_WEBHOOK_SECRET`.
5. **The 5-minute job.** `/api/stays/cron` expires lapsed on-request bookings and refunds them, sends queued messages, retries refunds and sends reminders. It needs `Authorization: Bearer <CRON_SECRET>` every 5 minutes. Vercel Hobby only runs crons daily, so use Vercel Pro (add the path to `vercel.json` crons) or a free external pinger such as cron-job.org or GitHub Actions. Without it, on-request deadlines and emails will lag.
6. **Redeploy** after changing `STAYS_*` flags: some pages are built at deploy time.

### Environment variables

Required in production:

| Variable | What it is |
| --- | --- |
| `DATABASE_URL` | Postgres connection string (`POSTGRES_URL`, as Vercel's Supabase and Neon integrations set it, also works). On Supabase use the pooler URL (`…pooler.supabase.com`), since Vercel cannot reach Supabase's direct IPv6 address. |
| `STAYS_ENABLED` | `1` turns on the pages, admin and API |
| `NEXT_PUBLIC_STAYS_ENABLED` | `1` adds "Curated Stays" to the site menu |
| `STAYS_LINK_SECRET` | 32+ random characters; signs guests' manage-booking links. Changing it breaks links already sent. |
| `STAYS_ENCRYPTION_KEY` | 32+ random characters; encrypts admin authenticator secrets. Changing it forces every admin to set up two-step sign in again. |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | From WanderMate's own Razorpay account |
| `RAZORPAY_WEBHOOK_SECRET` | The secret set on the webhook in Razorpay |
| `CRON_SECRET` | 32+ random characters; the 5-minute job must send it |
| `POSTMARK_SERVER_TOKEN` | Email sending (Postmark). Without it, emails are marked "skipped". |
| `STAYS_EMAIL_FROM` | Sender address, verified in Postmark (default `stays@wandermate.in`) |
| `STAYS_OPS_EMAIL` | Where on-request and ops alerts go (default `info@wandermate.in`) |
| `WM_LEGAL_NAME`, `WM_REGISTERED_ADDRESS`, `WM_GSTIN`, `WM_STATE_CODE` | WanderMate as supplier on invoices and in the site's legal notices. Invoices show "[not set]" until these are set. |
| `STAYS_GRIEVANCE_OFFICER_NAME`, `STAYS_GRIEVANCE_OFFICER_TITLE`, `STAYS_GRIEVANCE_EMAIL`, `STAYS_GRIEVANCE_PHONE` | Grievance officer, shown as the E-Commerce Rules require |
| `STAYS_PRIVACY_EMAIL` | Contact for data requests (access, correction, erasure) |

Optional:

| Variable | Default | What it is |
| --- | --- | --- |
| `DATABASE_CA_CERT` | none | The database provider's root certificate (PEM). When set, the server's certificate is checked against it; without it, hosted databases (`sslmode=require`, Supabase, Neon) are encrypted but not verified. Set it in production. |
| `STAYS_INDEX` | off | `1` lets search engines index `/stays`. Leave off until launch. |
| `STAYS_DARK_PATTERN_CERT_URL` | none | Link to the yearly dark-pattern self-audit certificate (from 1 January 2027) |
| `STAYS_HOLD_MINUTES` | 15 | Minutes a room is held during payment |
| `STAYS_ON_REQUEST_HOURS` | 2 | Hours a hotel has to answer |
| `STAYS_BALANCE_DAYS_BEFORE` | 14 | Days before check-in the balance is due |
| `STAYS_REMINDER_DAYS_BEFORE` | 2 | Days before check-in the arrival reminder goes |
| `STAYS_COMMISSION_GST_BPS` | 1800 | GST on WanderMate's commission invoices to hotels |
| `STAYS_COMMISSION_SAC` | 998552 | SAC code on commission invoices (confirm with the CA) |
| `DATABASE_POOL_MAX` | 5 | Connections per server instance |
| `STAYS_ALLOW_SAMPLE` | off | `1` allows booking sample hotels. Refused on Vercel production. |
| `STAYS_FAKE_PAYMENTS` | off | `1` simulates payment. Refused in production. |

## Admin

`/admin`: sign in with password plus authenticator code. Five wrong attempts lock the account for 15 minutes. Sign-ins are rate-limited per IP and per email. Sessions are HTTP-only, `SameSite=Strict` cookies, last 12 hours, and are revoked when an owner changes that person's access.

| Role | Can |
| --- | --- |
| Owner | Everything, plus staff accounts and erasing a guest's data |
| Operations | Dashboard, bookings (confirm or decline on-request, cancel, check-in, notes, resend), rooms and rates, listings, tiers, add-ons and suppliers, guests (download data), complaints |
| Finance | Dashboard, bookings, refunds (retry or goodwill, with a credit note), CSV exports, audit log |
| Content | Publish, pause or draft listings and packages |

**Rooms & rates** shows 28 nights per room type: allotment, sold, held, free, how it sells, rules, and each rate plan's selling price and hotel net. Bulk edit by date range and weekday. Allotment is never set below rooms sold. A net rate alone sets selling = net + the plan's markup. A selling price typed in is kept as a manual price.

**Add-ons** sets each add-on's group, unit (per person, couple, booking, hour, or per boat or car sized to the party, with one line per size: `name | guests | price ₹ | cost ₹`), price, cost, GST, SAC, cut-off, free-cancellation hours or non-refundable, whether it can be added during the stay, its supplier and the tier component it matches; opens dates and times with places over a date range; and stops or reopens sales. Places are never set below those sold.

**Tiers** sets up suppliers, tier components (cost, price, GST, capacity, supplier, on sale; for boats and cars priced per vehicle, one line per size: `name | guests | price ₹ | cost ₹ | a day`), what each of a hotel's three tiers adds (with quantity and day), and the hotel's signature moment. Every change is audited and applies to bookings made after it.

**Not in the admin yet:** editing descriptions, photos, rooms, rate plans and packages. For now these are loaded with SQL (see `db/seed/001_sample_varanasi.sql` for the shape). Coupons and reviews have tables but no screens yet (Phase 2).

## Not done in Phase 1 code

- **SMS and WhatsApp sending.** Messages are queued and marked "skipped" until providers are chosen and templates registered (TRAI DLT for SMS; approved templates for WhatsApp). Email works through Postmark.
- **PDF invoices.** Invoices and vouchers are print-ready pages; guests use "Save as PDF". No PDF library is needed for that.
- **Changing dates online.** Guests send a change request, which reaches the team by email. Staff then cancel and rebook, or adjust by hand.
- **Cookie banner.** Not needed while the stays pages set no analytics or ad cookies. Add one before any Meta or Google tags go on these pages.
- **Content editing screens,** coupons, reviews and the partner portal: Phase 2.
- **`npm run build:static`** (the static export for static hosts) already fails on `main` because of the site's `opengraph-image` routes. Curated Stays needs a server in any case, so it only runs on Vercel's normal build.
- **Lighthouse scores** haven't been measured; do this on staging with real photos.
