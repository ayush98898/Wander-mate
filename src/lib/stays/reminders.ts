/*
 * Time-based messages. Each is queued once per booking (dedupe key), however
 * often the job runs.
 */

import { pool, q } from "./db";
import { addDays, todayIST } from "./money";
import { enqueueGuest } from "./notify";
import { getSettings } from "./settings";

export async function queueReminders(now = new Date()) {
  const today = todayIST(now);
  const settings = await getSettings();
  let n = 0;

  // Balance due online: from 3 days before the due date, for confirmed bookings still owing.
  // Guests paying the rest on arrival are reminded in the arrival message instead.
  const balance = await q<{ id: string; code: string; email: string; mobile: string; property: string; due: number; balance_due_date: string }>(
    `SELECT b.id, b.code, g.email, g.mobile, p.name property, b.grand_total - (b.amount_paid - b.amount_refunded) due, b.balance_due_date
       FROM bookings b JOIN guests g ON g.id = b.guest_id JOIN properties p ON p.id = b.property_id
      WHERE b.status = 'confirmed' AND b.payment_option = 'advance_online' AND b.balance_due_date IS NOT NULL AND b.balance_due_date <= $1
        AND b.grand_total > b.amount_paid - b.amount_refunded AND b.check_in >= $2`,
    [addDays(today, 3), today],
  );
  for (const b of balance) {
    await enqueueGuest(pool(), b.id, b, "balance_due", { code: b.code, property: b.property, balance: b.due, dueDate: b.balance_due_date }, `balance:${b.id}`);
    n++;
  }

  // Before arrival: directions, check-in time, concierge.
  const arriving = await q<{
    id: string; code: string; email: string; mobile: string; property: string; check_in: string; check_in_time: string; address: string; access: string;
    payment_option: string; balance: number; balance_due_date: string | null;
  }>(
    `SELECT b.id, b.code, g.email, g.mobile, p.name property, b.check_in, to_char(p.check_in_time, 'HH24:MI') check_in_time, p.address,
            array_to_string(p.accessibility_notes, ' ') access, b.payment_option,
            greatest(0, b.grand_total - (b.amount_paid - b.amount_refunded)) balance, b.balance_due_date
       FROM bookings b JOIN guests g ON g.id = b.guest_id JOIN properties p ON p.id = b.property_id
      WHERE b.status = 'confirmed' AND b.check_in BETWEEN $1 AND $2`,
    [today, addDays(today, settings.booking.reminderDaysBefore)],
  );
  for (const b of arriving) {
    await enqueueGuest(pool(), b.id, b, "arrival_reminder", {
        code: b.code, property: b.property, checkIn: b.check_in, checkInTime: b.check_in_time, address: b.address, access: b.access,
        paymentOption: b.payment_option, balance: b.balance, balanceDueDate: b.balance_due_date, concierge: settings.contacts.supportPhone,
      }, `arrival:${b.id}`);
    n++;
  }

  // After the stay: mark completed and ask for a review (verified stays only).
  const done = await q<{ id: string; code: string; email: string; mobile: string; property: string }>(
    `UPDATE bookings b SET status = 'completed', updated_at = now()
       FROM guests g, properties p
      WHERE g.id = b.guest_id AND p.id = b.property_id AND b.status IN ('confirmed','checked_in') AND b.check_out < $1
      RETURNING b.id, b.code, g.email, g.mobile, p.name property`,
    [today],
  );
  for (const b of done) {
    await enqueueGuest(pool(), b.id, b, "review_request", { code: b.code, property: b.property }, `review:${b.id}`);
    n++;
  }
  return n;
}
