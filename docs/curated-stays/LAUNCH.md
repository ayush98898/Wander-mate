# Before launch

What WanderMate needs to supply, sign or switch on. The code is ready for each of these.

## Accounts (all in WanderMate's name)

- [ ] **Postgres database** in an Indian region, with daily backups and encryption at rest. Restore a backup once to prove it works.
- [ ] **Razorpay** live account: key id, key secret and webhook secret, plus the webhook set up (see README).
- [ ] **Postmark** (or tell the developer which email service to use instead): server token, and the sending domain verified (SPF and DKIM on wandermate.in).
- [ ] **SMS provider** with DLT registration of sender id and templates. Not wired yet.
- [ ] **WhatsApp Business** with approved templates. Not wired yet.
- [ ] **Something to call the 5-minute job:** Vercel Pro, or an external pinger.
- [ ] **Error monitoring** (e.g. Sentry). Not wired yet.

## Details and wording

- [ ] Legal name, registered address, GSTIN and state code (`WM_*`).
- [ ] Grievance officer name, title, email and phone.
- [ ] Privacy contact email.
- [ ] Lawyer-reviewed wording for all ten policy pages. The drafts in `src/lib/stays/legal.ts` are marked as drafts on the page.
- [ ] CA sign-off on invoice flows per hotel, GST on commission and on each experience, and the invoice layout. Print a sample invoice and credit note from staging.
- [ ] Dark-pattern self-audit certificate (due from 1 January 2027).
- [ ] Breach response plan and processor contracts (DPAs) with each provider.

## Content

- [ ] Real hotels, rooms, rate plans, photos, walking times and policies. Load them with SQL in the shape of `db/seed/001_sample_varanasi.sql`, with `sample_data = false`.
- [ ] Hotel contact email and WhatsApp for each hotel (Admin → Listings), so on-request and booking alerts reach them.
- [ ] Set each live hotel and package to "Live" in Admin → Listings.

## Switch on

1. Run `npm run db:migrate` against the production database.
2. Create the first owner: `npm run admin:create-owner -- <email> "<name>"`, sign in, set up two-step sign in, add staff.
3. In Vercel Production set the required variables (README), then `STAYS_ENABLED=1`, then redeploy.
4. Make one real booking of the cheapest room, then cancel it, and check: the payment, refund, invoice, credit note, emails and audit log.
5. When happy, set `NEXT_PUBLIC_STAYS_ENABLED=1` (menu link) and `STAYS_INDEX=1` (search engines), then redeploy.

## Acceptance tests still to run on the live site

The automated tests cover the engine. These need the real site:

- [ ] Mobile booking and payment in under 3 minutes with real Razorpay (6 seconds automated with simulated payment).
- [ ] Lighthouse mobile 90+ for performance, accessibility and SEO on property pages, with real photos.
- [ ] All policy pages live with final wording and linked from the footer and checkout.
