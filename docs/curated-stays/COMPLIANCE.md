# Curated Stays compliance checklist

Re-check this list before launch and every time a rule changes. WanderMate's lawyer and CA confirm the final position; this records what the software does.

Status key:

- **Built**: the code does it, and a test or a manual check shows it.
- **Needs input**: built, but needs WanderMate's details, accounts or wording.
- **Process**: something WanderMate does, not software.
- **Open**: not built yet.

Last reviewed: 17 December 2026, at build time.

## Consumer Protection (E-Commerce) Rules, 2020

| Requirement | Status | Where |
| --- | --- | --- |
| Show legal name, registered address, contact details, GSTIN | Built | WanderMate Journeys LLP, GSTIN 09AAFFW6659L1ZB and the principal place of business, in the site footer, `/contact`, the stays policy pages and every invoice |
| Total price with full breakup before payment | Built | Price breakdown on the property page and checkout; test "total charged equals total shown" |
| Cancellation and refund terms before payment | Built | One-line policy next to Pay, full policy linked; snapshotted on the booking |
| Grievance officer: name, designation, contact on site | Needs input | Admin → Settings → Grievance officer; shown on `/stays/legal/grievance` |
| Complaint ticket number | Built | `/stays/legal/grievance` form gives a ticket; guest gets a copy by email |
| Acknowledge within 48 hours, resolve within one month | Built (tracking) and Process | Admin → Complaints flags overdue items; dashboard counts them |

## E-Commerce (Amendment) Rules, 2026 (from 1 January 2027)

| Requirement | Status | Where |
| --- | --- | --- |
| "Was" price = lowest price in the prior 30 days | Not used: WanderMate shows no struck-through or "% off" prices (decision of 17 Dec 2026). The price history is still recorded in case one is shown later | `price_history` trigger; test "No slashed prices" |
| Label sponsored listings | Built | `sponsored` flag (Admin → Listings) shows a "Sponsored" tag wherever listed |
| No manipulated ranking | Built | Listings are ordered by WanderMate's fixed sort order, never by commission; sponsored listings are labelled |
| Give complainants a copy of the complaint as recorded | Built | Email with the complaint text and ticket |
| Join the National Consumer Helpline convergence programme | Process | WanderMate registers |
| No other use of customer data without express consent | Built | Marketing consent is separate and unticked; booking data is used for the booking only |
| No bundled unrelated fees | Built | No fees exist beyond the price and GST |
| Yearly dark-pattern self-audit with certificate on the site | Needs input and Process | `STAYS_DARK_PATTERN_CERT_URL` links it from `/stays/legal/fair-practices` |

## Dark Patterns Guidelines, 2023

| Pattern | Status |
| --- | --- |
| False urgency, fake "only 1 left" | Built: no countdown timers. "N rooms of this type left" appears only when 2 or fewer are really free for the chosen dates, read from live inventory at that moment. Lawyer to confirm they're happy with a true count; it can be removed in `booking-panel.tsx`. |
| Basket sneaking, pre-ticked add-ons | Built: add-ons start at "Not added" at checkout and after booking; no ticked boxes; tests check that a booking has no add-ons unless chosen and that marketing is unticked |
| Drip pricing | Built: GST included in every price shown; no fees at payment; checkout refuses if the total changed |
| Confirm-shaming, nagging, trick questions | Built: plain buttons, no pop-ups. One add-on suggestion email per booking at most, with an opt-out on the booking page (test "Pre-arrival suggestion") |
| Forced account creation | Built: no account; a signed link manages the booking |
| Disguised ads | Built: sponsored label |
| Hard-to-cancel | Built: cancel online from the booking page, with the refund shown first |
| Subscription traps, interface interference, bait and switch, SaaS billing, rogue malware | Not applicable or Built (no subscriptions; the booked rate is snapshotted) |

## Digital Personal Data Protection Act, 2023 and Rules, 2025 (main duties from 13 May 2027)

| Requirement | Status | Where |
| --- | --- | --- |
| Plain-language privacy notice | Needs input | Draft at `/stays/legal/privacy`; lawyer to finalise |
| Separate, unbundled marketing consent | Built | Its own unticked checkbox at checkout |
| Record when and how consent was given | Built | `consent_records`: purpose, yes/no, wording version, method, time, IP |
| Withdraw as easily as given | Built | One click on the manage-booking page; recorded like the original choice; test |
| Shortlist stores no personal data | Built | Only stay slugs and names in the guest's own browser (`localStorage`); no cookie, nothing sent to the server beyond the stays in the compare link |
| Collect only what the booking needs | Built | Name, email, mobile, nationality (for the hotel's Form C); GSTIN only if the guest wants a business invoice |
| Access, correction, erasure requests | Built (admin) | Admin → Guests: download all data as JSON; owner can erase. Correction is by email to `STAYS_PRIVACY_EMAIL` and an admin edit. |
| Retention limits and deletion | Process and Open | Erasure is manual per guest. A scheduled rule (e.g. erase guests 3 years after their last stay, keeping invoices) is not built. |
| Breach response plan | Process | Write it: who decides, 72-hour Board notice, guest notice, CERT-In 6 hours |
| Reasonable security safeguards | Built | See Security below |
| Processor contracts (Razorpay, Postmark, Vercel, database host) | Process | Sign each provider's DPA |

## IT Act, 2000 and CERT-In Directions, 2022

| Requirement | Status |
| --- | --- |
| Report incidents within 6 hours | Process |
| Keep system logs 180 days, in India | Needs input: choose a database in an Indian region. Vercel's own logs are short-lived; send them to a log store in India if CERT-In logging is required of WanderMate. The audit log in the database is kept indefinitely. |
| Sync clocks to a standard time source | Built (hosting): Vercel and managed Postgres use NTP |

## RBI payment rules

| Requirement | Status |
| --- | --- |
| No card data stored | Built: Razorpay hosted checkout; test asserts no card columns exist |
| RBI-authorised payment aggregator | Needs input: WanderMate's own Razorpay account |
| Webhook signature verification | Built: HMAC on the raw body; forged events are stored and ignored; test |

## GST

| Requirement | Status |
| --- | --- |
| GST-compliant invoices and credit notes | Built: gapless series per financial year (`INV/26-27/00001`), max 16 characters, supplier and recipient GSTIN, HSN/SAC, CGST+SGST or IGST by place of supply. Supplier: WanderMate Journeys LLP. |
| Room GST per room per night (5% up to ₹7,500, 18% above) | Built; test with ₹7,000 and ₹12,000 rooms in one booking |
| Configurable GST for other products | Built: per experience, per rate plan (`gst_mode`, `gst_bps`) and per tier component (its own rate, else the Settings default by kind). Add-ons and tier components are WanderMate's own services and are on WanderMate's invoice in every invoice flow; an add-on bought after booking gets its own invoice, and a cancellation credits every invoice in proportion. **CA to confirm** the rate and SAC for each component (default SAC 998555). |
| Merchant and commission invoice flows | Built: per property `invoice_flow` = `wandermate`, `hotel` or `eco_9_5`. **CA to confirm per hotel**, especially section 9(5). |
| GST reports for filing | Built: Admin → Finance → GST documents CSV |

## TRAI (SMS) and WhatsApp

| Requirement | Status |
| --- | --- |
| DLT sender ID and templates | Open: SMS provider not chosen; messages queue as "skipped" |
| WhatsApp approved templates and opt-in | Open: same |

## Other

| Requirement | Status |
| --- | --- |
| Misleading advertising: no unprovable "best price" claims | Built: no such claims in the code; check marketing copy |
| Price shown is the price for this party: boats and cars sized to the guests, with the vehicles named on the quote, the invoice and the supplier's job sheet; no per-booking price that is then raised for a bigger group | Built: `planFleet`; tests in `party-pricing.test.ts` |
| Search results: every stay that can't take the party is still shown, with the reason; ranking is instant, then on request, then unavailable, never by commission | Built: `rankForSearch` in `discovery.ts`; sponsored stays keep their "Sponsored" tag on cards and the compare page |
| Reviews: verified guests only, negatives published, incentives disclosed | Open: Phase 2 (table exists; review request email is sent after checkout) |
| Foreign guests: nationality passed to the hotel for Form C; no passport scans | Built |
| Policy pages linked from the footer of every stays page and at checkout | Built (draft wording): terms, cancellation, payments, privacy, cookies, grievance, contact, reviews, accessibility, fair practices |

## Security (brief's non-functional requirements)

| Requirement | Status |
| --- | --- |
| HTTPS, HSTS | Built (Vercel) |
| Secure, HTTP-only cookies | Built: admin session cookie is HTTP-only, Secure, SameSite=Strict. Guests get no cookies (one session-storage entry for UTM source). |
| Secrets only in environment variables | Built |
| Role-based access, two-factor admin sign in, audit log | Built |
| OWASP: SQL injection, XSS, CSRF | Built: parameterised SQL throughout; React escaping; admin forms are server actions (Origin checked) with SameSite=Strict cookies |
| Rate limits on login, lookup and checkout | Built |
| Encrypt personal data at rest | Partly: admin authenticator secrets are encrypted in the app (AES-256-GCM). Guest data relies on the database host's disk encryption; choose a host that encrypts at rest. |
| Least-privilege database user | Process: give the app a user that can't create or drop tables, and run migrations with a separate one |
| Daily backups, tested restore | Process |
| Monitoring (e.g. Sentry) | Open |
| Accessibility WCAG 2.1 AA | Built to target (labels, keyboard, contrast, status messages); not yet audited with a screen reader |
