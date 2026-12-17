# Answers to the brief's proposal questions

## 1. Which stack, and how does it fit the current website?

Curated Stays is built into the existing WanderMate site rather than beside it: same Next.js app, same Vercel project, same header, footer, fonts and colours, same domain (`/stays`, `/admin`). There is no second site to keep in step.

- Next.js (App Router) on Vercel for pages, API and admin
- PostgreSQL for bookings, because double-booking safety needs real transactions and row locks
- Razorpay Standard Checkout (hosted), so no card data touches WanderMate
- Postmark for email; SMS and WhatsApp providers plug into the same message queue

## 2. How are double bookings prevented under load?

Each night of each room type is one database row. Checkout takes a row lock on every night it needs, then counts rooms sold plus rooms held by other unpaid checkouts, and only then places its own hold. Concurrent checkouts for the same room queue on the lock, and each sees the holds of the ones before it. A hold expires by itself after 15 minutes. A payment is confirmed only once, however many times Razorpay's webhook repeats. The test suite fires 12 simultaneous checkouts at 3 rooms: exactly 3 succeed.

## 3. How are the merchant and commission models invoiced?

Each hotel has an invoice flow:

- **Merchant (`wandermate`):** WanderMate buys the room at a net rate, sells it at its own price and issues the guest's tax invoice for the whole stay.
- **Commission (`hotel`):** the hotel invoices the guest for the room; WanderMate's guest invoice covers only its own experiences and transfers, and WanderMate invoices the hotel for its commission.
- **Commission via section 9(5) (`eco_9_5`):** WanderMate collects and pays the GST as an e-commerce operator.

Credit notes follow the same flow. The CA should confirm which flow applies to each hotel.

## 4. Timeline and cost

Phase 1 code is written and tested on this branch. What remains for launch is mostly WanderMate's side (accounts, wording, CA and lawyer sign-off, real hotel content; see LAUNCH.md), plus:

- SMS and WhatsApp sending, once providers are chosen
- Error monitoring
- Screens for editing hotel content, rooms and rate plans (Phase 1 loads them with SQL)
- Testing on staging with real Razorpay, and the Lighthouse check

A fixed quote for this, and for Phases 2 and 3, should come from whoever WanderMate engages to finish and support it.

## 5. Running costs per month

Rough figures; check current prices before budgeting.

| | 100 bookings a month | 1,000 bookings a month |
| --- | --- | --- |
| Vercel (Pro, needed for the 5-minute job) | about $20 | about $20, plus usage if traffic is heavy |
| Postgres (managed, Indian region, backups) | about $20 to $30 | about $25 to $70 |
| Email (Postmark) | about $15 | about $15 |
| SMS and WhatsApp | small; depends on provider | a few thousand rupees |
| **Payment gateway** | about 2% of booking value | about 2% of booking value |

The gateway fee is by far the biggest running cost. At an average booking of ₹30,000, 2% is about ₹60,000 a month at 100 bookings.

## 6. Who owns the code, accounts and data?

WanderMate. The code is in WanderMate's own GitHub repository. Every account (Vercel, database, Razorpay, Postmark, SMS, WhatsApp) should be opened in WanderMate's name with WanderMate's card, with developers added as users and removed afterwards. Guest data lives in WanderMate's database.

## 7. Support and maintenance after launch

To be agreed with whoever supports it. As a minimum: fix bugs found in the first 30 days; re-check COMPLIANCE.md when rules change (DPDP duties start 13 May 2027); keep Next.js and dependencies patched; and check backups and the 5-minute job each month.
