# [Decide] items and their defaults

The brief left these for WanderMate to decide. Each has a default so the build works now, and each can be changed without code unless noted.

| Decision | Default | Change it |
| --- | --- | --- |
| How long a room is held while the guest pays | 15 minutes | `STAYS_HOLD_MINUTES` |
| How long a hotel has to answer an on-request booking | 2 hours, then declined with a full refund | `STAYS_ON_REQUEST_HOURS` |
| Advance payment | Set per rate plan: full, or a percentage (sample breakfast plans take 30%) | `rate_plans.payment_rule`, `advance_bps` |
| When the balance is due | 14 days before check-in; a reminder email goes then | `STAYS_BALANCE_DAYS_BEFORE` |
| Arrival reminder | 2 days before check-in | `STAYS_REMINDER_DAYS_BEFORE` |
| Booking within the balance window | The guest pays in full at booking | Code: `quote.ts` |
| Cancellation policies | Per rate plan. Samples: "Flexible" (100% back 7+ days before, 50% 3 to 6 days, none after) and "Festival" (non-refundable) | `cancellation_policies` table |
| Hotel or WanderMate cancels | Full refund, always | Code: `cancelBooking` |
| Refund when the guest's advance is less than the penalty | WanderMate keeps no more than was paid; nothing extra is charged | Code: `cancellationOutcome` |
| Who invoices the guest | Per property: `wandermate` (merchant), `hotel` (commission, WanderMate invoices the hotel for commission) or `eco_9_5` | `properties.invoice_flow`. **CA to confirm.** |
| GST on commission | 18%, SAC 998552 | `STAYS_COMMISSION_GST_BPS`, `STAYS_COMMISSION_SAC`. **CA to confirm.** |
| GST on experiences and transfers | Placeholder rates in the sample data | `experiences.gst_bps`, `hsn_sac`. **CA to confirm each.** |
| Markup | Per rate plan, percent or fixed | `rate_plans.markup_type`, `markup_value`; or type a selling price in Admin → Rooms & rates |
| Most rooms, nights and days ahead | 4 rooms, 30 nights, 400 days ahead | Code: `config.ts` |
| Showing "rooms left" | Shown only when 2 or fewer are really free | Code: `booking-panel.tsx` |
| Indexing by search engines | Off until launch | `STAYS_INDEX=1` |
| Admin lockout | 5 wrong attempts locks for 15 minutes | Code: `src/app/admin/actions.ts` |
| Admin session length | 12 hours | Code: `admin-auth.ts` |
