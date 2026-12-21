# [Decide] items and their defaults

The brief left these for WanderMate to decide; the revised brief of 17 Dec 2026 locked most of them in. Each has a default so the build works now, and each can be changed without code unless noted. Settings changes are owner-only and audited, and apply to bookings made after the change.

| Decision | Default | Change it |
| --- | --- | --- |
| How long a room is held while the guest pays | 15 minutes (locked in 17 Dec 2026) | Admin → Settings → Holds and hotel answers |
| How long a hotel has to answer an on-request booking | 2 hours counted between 8 am and 10 pm India time, then declined with a full refund | Admin → Settings → Holds and hotel answers |
| Advance payment | 30% of the booking. A rate plan set to `payment_rule = full` takes full payment only | Admin → Settings → Payment |
| How the guest pays | Guest chooses: in full; 30% now and the rest online by the due date; or 30% now and the rest on arrival (paid to WanderMate at check-in by the concierge's link or QR code, or online from Manage booking) | Admin → Settings → Payment (switch off "rest on arrival") |
| When the online balance is due | 14 days before check-in; a reminder goes 3 days before that | Admin → Settings → Payment |
| Arrival reminder | 2 days before check-in; it also reminds guests paying on arrival of the balance | Admin → Settings → Holds and hotel answers |
| Booking within the balance window, or on festival dates | The guest pays in full at booking | Code: `paymentChoices()` in `quote.ts` |
| Standard cancellation | Free until 14 days before check-in, 50% refund from 13 to 7 days, nothing inside 7 days. Applies to every rate plan without a policy of its own | Admin → Settings → Cancellation |
| Festival dates | Paid in full, non-refundable, one free date change if the hotel has rooms (recorded on the booking in admin) | Admin → Settings → Festival dates and free date changes |
| Hotel or WanderMate cancels | Full refund, always | Code: `cancelBooking` |
| Refund when the guest's advance is less than the penalty | WanderMate keeps no more than was paid; nothing extra is charged | Code: `cancellationOutcome` |
| Who invoices the guest | Per property: `wandermate` (merchant), `hotel` (commission, WanderMate invoices the hotel for commission) or `eco_9_5` | `properties.invoice_flow`. **CA to confirm.** |
| GST on commission | 18%, SAC 998552 | `STAYS_COMMISSION_GST_BPS`, `STAYS_COMMISSION_SAC`. **CA to confirm.** |
| GST on experiences and transfers | Placeholder rates in the sample data; defaults 18% services, 5% transfers | `experiences.gst_bps`, `hsn_sac`; defaults in Admin → Settings → GST. **CA to confirm each.** |
| Markup | Per rate plan, percent or fixed | `rate_plans.markup_type`, `markup_value`; or type a selling price in Admin → Rooms & rates |
| Most rooms, nights and days ahead | 4 rooms, 30 nights, 400 days ahead | Code: `config.ts` |
| Showing "rooms left" | Shown only when 2 or fewer are really free | Code: `booking-panel.tsx` |
| Indexing by search engines | Off until launch | `STAYS_INDEX=1` |
| Admin lockout | 5 wrong attempts locks for 15 minutes | Code: `src/app/admin/actions.ts` |
| Admin session length | 12 hours | Code: `admin-auth.ts` |

## Locked in on 17 December 2026

| Item | Decision | Where |
| --- | --- | --- |
| Legal entity | WanderMate Journeys LLP, GSTIN 09AAFFW6659L1ZB (Uttar Pradesh, regular from 6 Oct 2026), 1st Floor, 23, Meera Nagar Colony, Chitaipur, Kanchanpur, Varanasi 221106 | `legalEntity` in `src/lib/content.ts`: footer, `/contact`, policy pages, every invoice |
| Prices | Tax-inclusive, one price. No struck-through prices or "% off"; the price history is still recorded | `price_history` trigger; no was-price display |
| Currency | Charged in INR only; USD, GBP and EUR shown for reference | Admin → Settings → Reference currencies |
| Grievance officer, support contacts | Entered in admin, not in code | Admin → Settings |
| Tiers | Every hotel sold as Stay, Stay & Experience, Stay Signature. A tier includes the tiers below it. Tier price = room selling price + its components, each with its own cost, price, GST (or the Settings default: 18% services, 5% transfers), daily capacity and supplier | Admin → Tiers; `src/lib/stays/tiers.ts`; `db/migrations/004_tiers.sql` |
| The WanderMate Touch | In every booking: concierge on WhatsApp, pre-arrival Kashi guide, welcome amenity, private sunrise boat, help with early check-in or upgrade, the hotel's signature moment. Priced parts (amenity, sunrise boat) are components of the Stay tier | `WANDERMATE_TOUCH` in `tiers.ts` |
| Supplier job sheets | Sent automatically by email and WhatsApp when a booking is confirmed; a cancellation notice if it is cancelled. Suppliers see the lead guest's name, party size, hotel and arrival time, not their contact details | `notifySuppliers` in `booking.ts` |
| Sample tier prices | Placeholders in `db/seed/003_sample_tiers.sql` (marked sample). **[Decide]** real component costs, prices and capacities per hotel | Admin → Tiers |
| Add-ons | Shown in three groups: Essentials, Premium, Luxury. Each has a price unit (person, couple, booking or hour), places per date and time, a cut-off, its own cancellation terms (free until N hours before it starts, or non-refundable), GST, SAC and supplier. Never pre-selected. Only add-ons in the stay's dates and still before their cut-off are shown, and an add-on that matches a part of the booked tier is not offered | Admin → Add-ons; `src/lib/stays/addons.ts`; `db/migrations/005_addons.sql` |
| Add-on cut-offs | 24 hours by default; photographer and private chef 72 hours; festival boat seats while seats last (cut-off 0, non-refundable, sold only on festival dates); same-day items (aarti seating, darshan, sunrise boat) can be added during the stay | Admin → Add-ons (per add-on) |
| Hourly add-ons | Two hours with the photographer take one place in the slot, not two | `placesFor` in `quote.ts` |
| After booking | Manage booking (and the confirmation page) has "Upgrade & add-ons" until each cut-off. Upgrades are sold until the day before arrival and charge only the parts the new tier adds. If a balance is still due, what's added goes on the balance at once; otherwise it is paid separately, with places held for 15 minutes. Either way it gets its own GST invoice and the guest, the hotel and the suppliers are told. If the last place went while the guest paid, the payment is refunded in full | `src/lib/stays/extras.ts` |
| Pre-arrival suggestion | One email about 7 days before arrival (Admin → Settings → Add-on suggestion), only if something is still on offer, with "No more suggestions" on the booking page. Email only, never SMS or WhatsApp | `sendAddOnSuggestions` (daily job) |
| Sample add-ons | Placeholders in `db/seed/004_sample_addons.sql` (marked sample). **[Decide]** real prices, costs, places, cut-offs, terms and suppliers; **[Decide with CA]** GST and SAC for the photographer (998385 placeholder) and private chef (996334 placeholder) | Admin → Add-ons |
| Discovery prices | With dates and guests, cards show the total for the stay (taxes included, Stay tier) from the same quote as checkout, not a "from" price. Stays that can't take the party are shown separately as "Not available for your dates" with the reason, never hidden or shown as cheaper | `src/lib/stays/discovery.ts`; `/stays/{city}` |
| Shortlist and compare | Up to 3 stays, one city at a time, kept in the guest's browser only (no account, no personal data, nothing sent to us). Compare shows price for the dates, who it suits, rooms, tiers, signature moment, walking times, stairs, amenities, times and cancellation; never net rates or commission | `src/components/stays/shortlist.tsx`; `/stays/{city}/compare` (noindex) |
| Third sample hotel | Kedar Ghat House (sample): ghat-view, for honeymoon, festival and spiritual trips, 2 room types, standard cancellation and 30% advance, the same three tiers. **[Decide]** replace all three samples with real hotels before launch | `db/seed/005_third_sample_hotel.sql` |
| Party-size pricing | Boats and cars are priced per vehicle, not per booking: each party gets the cheapest set of vehicles that seats everyone, children included (fewer vehicles on a tie). Capacity is counted in vehicles of each size, so a full motor boat moves a party to rowing boats before the tier shows as full. Welcome amenity per room; darshan and private dinner per guest | `planFleet` in `quote.ts`; `planComponents` in `tiers.ts`; `db/migrations/006_vehicle_pricing.sql` |
| Sample vehicle rates | From Varanasi operators' published fares, December 2026 (cost): sedan ₹1,000 for 3 guests, Innova Crysta ₹1,900 for 6, Tempo Traveller ₹3,000 for 12 (one way, airport or station); private boat about 1.5 hours: rowing ₹2,000 for 4, motor ₹4,000 for 10, bajra ₹10,000 for 24. Selling prices about 40–50% above, with porters and a fixed pick-up point. **[Decide]** real costs, prices and how many of each size suppliers give a day; whether night transfers (10 pm–5 am) carry a surcharge; festival boat rates (2–4× on Dev Deepawali) | `db/seed/006_sample_vehicle_prices.sql`; Admin → Tiers, Admin → Add-ons |
| Private chef for large parties | Still priced per couple with 2 places a slot, so a party of more than 4 can't book it for everyone. **[Decide]** per-guest price and covers a night | Admin → Add-ons |
| First real hotel: AKS Palace | Onboarded December 2026 on the commission model (15% plus GST). Listing built from the hotel's own website and its Trip.com and Travelocity pages, in our own words, with the hotel's own photos: 3 room types (Executive Room, Executive Deluxe, Temple View Room), breakfast included, check-in 12:00 and check-out 10:00, the three tiers and a suggested signature moment. Loads on preview only, like every seed. **[Decide with the hotel]** legal name and GSTIN; booking email and WhatsApp; its real rates (placeholders ₹7,000 and ₹7,500 a night before tax) and how many rooms of each type it gives us (placeholder 2 a night); room sizes; map pin; star category (OTAs say 3, the hotel says 4); whether pets are allowed (sources disagree); the signature moment. In production, enter it in Admin | `db/seed/007_aks_palace.sql`; photos in `public/images/hotels/aks-palace/` |
