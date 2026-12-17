/*
 * Messages to guests and hotels go through an outbox: a row is written in the
 * same transaction as the booking change, then delivered. Nothing is lost if a
 * provider is down, and the admin can see exactly what each person was sent.
 *
 * Email is sent through Postmark when POSTMARK_SERVER_TOKEN is set. SMS needs
 * DLT-registered templates and WhatsApp needs approved Business API templates;
 * until those providers are configured, those rows are kept as "skipped".
 */

import { site } from "@/lib/content";

import { type Db, pool, q } from "./db";
import { formatDate, formatINR } from "./money";

export type Template =
  | "booking_received"
  | "booking_confirmed"
  | "on_request_pending"
  | "on_request_hotel"
  | "booking_declined"
  | "payment_received"
  | "balance_due"
  | "arrival_reminder"
  | "booking_cancelled"
  | "refund_issued"
  | "review_request"
  | "hotel_new_booking"
  | "hotel_cancellation"
  | "grievance_received"
  | "manage_code"
  | "change_request"
  | "supplier_job_sheet"
  | "supplier_cancellation"
  | "hotel_booking_updated"
  | "extras_confirmed"
  | "extras_refunded"
  | "addon_suggestion";

export type Message = {
  bookingId?: string | null;
  audience: "guest" | "hotel" | "wandermate" | "supplier";
  channel: "email" | "sms" | "whatsapp";
  template: Template;
  recipient: string;
  data: Record<string, unknown>;
  dedupeKey?: string;
};

export async function enqueue(db: Db, m: Message) {
  await q(
    `INSERT INTO notifications (booking_id, audience, channel, template, recipient, data, dedupe_key)
     VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (dedupe_key) DO NOTHING`,
    [m.bookingId ?? null, m.audience, m.channel, m.template, m.recipient, JSON.stringify(m.data), m.dedupeKey ?? null],
    db,
  );
}

/** Queue the same message to a guest by email, SMS and WhatsApp (if opted in). */
export async function enqueueGuest(
  db: Db,
  bookingId: string,
  guest: { email: string; mobile: string },
  template: Template,
  data: Record<string, unknown>,
  dedupe?: string,
  emailOnly = false,
) {
  await enqueue(db, { bookingId, audience: "guest", channel: "email", template, recipient: guest.email, data, dedupeKey: dedupe && `${dedupe}:email` });
  if (emailOnly) return;
  await enqueue(db, { bookingId, audience: "guest", channel: "sms", template, recipient: guest.mobile, data, dedupeKey: dedupe && `${dedupe}:sms` });
}

const base = () => site.url.replace(/\/$/, "");

/** Plain-text bodies. Final wording to be supplied by WanderMate. */
export function render(template: Template, d: Record<string, unknown>): { subject: string; text: string } {
  const s = (k: string) => String(d[k] ?? "");
  const money = (k: string) => formatINR(Number(d[k] ?? 0));
  const date = (k: string) => (d[k] ? formatDate(String(d[k])) : "");
  const manage = `${base()}/stays/manage?code=${encodeURIComponent(s("code"))}`;
  const stay = `${s("property")}, ${date("checkIn")} to ${date("checkOut")}`;
  const balanceLine = () =>
    Number(d.balance ?? 0) <= 0
      ? ""
      : s("paymentOption") === "advance_on_arrival"
        ? `\nBalance ${money("balance")}: pay at check-in through our concierge's link or QR code, or online any time before: ${manage}`
        : `\nBalance ${money("balance")}: due by ${date("balanceDueDate")}. We send a payment link before then.`;
  switch (template) {
    case "booking_received":
      return { subject: `Booking ${s("code")} received`, text: `We have your booking ${s("code")} for ${stay}. Complete payment to confirm it.` };
    case "booking_confirmed":
      return {
        subject: `Confirmed: ${s("property")}, ${date("checkIn")}`,
        text: `Your stay is confirmed. Booking ID ${s("code")}: ${stay}. Total ${money("total")}, paid ${money("paid")}.${balanceLine()}\nVoucher and GST invoice: ${manage}\nCancellation: ${s("policy")}\nAdd experiences or upgrade your stay, until each one's cut-off: ${manage}`,
      };
    case "on_request_pending":
      return {
        subject: `Booking ${s("code")}: waiting for the hotel`,
        text: `We've received your payment of ${money("paid")} for ${stay}. The hotel confirms on-request dates; you'll hear from us by ${s("respondBy")}. If they can't confirm, we refund you in full automatically.`,
      };
    case "on_request_hotel":
      return {
        subject: `On-request booking ${s("code")} – please accept or decline`,
        text: `${s("rooms")} for ${stay}, ${s("guests")}. Please answer by ${s("respondBy")}:\n${s("link")}`,
      };
    case "booking_declined":
      return {
        subject: `Booking ${s("code")} could not be confirmed`,
        text: `Sorry, ${s("property")} could not confirm ${date("checkIn")} to ${date("checkOut")}. We have started a full refund of ${money("refund")} to your original payment method.`,
      };
    case "payment_received":
      return { subject: `Payment received for ${s("code")}`, text: `We received ${money("amount")} for booking ${s("code")}. Thank you.` };
    case "balance_due":
      return {
        subject: `Balance due for ${s("code")}`,
        text: `The balance of ${money("balance")} for your stay at ${s("property")} is due by ${date("dueDate")}. Pay securely: ${manage}`,
      };
    case "arrival_reminder":
      return {
        subject: `See you soon at ${s("property")}`,
        text: `Check-in from ${s("checkInTime")} on ${date("checkIn")}. Address: ${s("address")}. ${s("access")}${balanceLine()}\nConcierge: ${s("concierge") || site.phoneDisplay}\nYour booking: ${manage}`,
      };
    case "booking_cancelled":
      return {
        subject: `Booking ${s("code")} cancelled`,
        text: `Booking ${s("code")} (${stay}) is cancelled. Refund: ${money("refund")}.`,
      };
    case "refund_issued":
      return { subject: `Refund for ${s("code")}`, text: `A refund of ${money("amount")} for ${s("code")} has been issued to your original payment method.` };
    case "review_request":
      return { subject: `How was ${s("property")}?`, text: `Tell other travellers about your stay: ${base()}/stays/review?code=${encodeURIComponent(s("code"))}` };
    case "hotel_new_booking":
      return { subject: `New booking ${s("code")}`, text: `${s("rooms")} for ${stay}, ${s("guests")}. Lead guest: ${s("guestName")} (${s("nationality")}). Arrival: ${s("arrivalTime")}. Requests: ${s("requests")}` };
    case "hotel_cancellation":
      return { subject: `Cancelled: booking ${s("code")}`, text: `Booking ${s("code")} for ${stay} has been cancelled. Please release the rooms.` };
    case "grievance_received":
      return {
        subject: `Complaint ${s("ticket")} received`,
        text: `We have recorded your complaint as ticket ${s("ticket")}. A copy of what you sent:\n\n${s("description")}\n\nWe will acknowledge it within 48 hours and resolve it within one month.`,
      };
    case "hotel_booking_updated":
      return {
        subject: `Updated: booking ${s("code")}`,
        text: `Booking ${s("code")} for ${stay} has changed.${d.tier ? `\nNow booked as: ${s("tier")}.` : ""}\nAdded:\n${s("added")}\nLead guest: ${s("guestName")}, ${s("guests")}.`,
      };
    case "extras_confirmed":
      return {
        subject: `Added to your booking ${s("code")}`,
        text: `${d.tier ? `Your stay is now ${s("tier")}.\n` : ""}Added to your stay at ${s("property")}:\n${s("added")}\n\n${
          s("settlement") === "balance" ? `${money("amount")} has been added to your balance.` : `Paid: ${money("amount")}. Your GST invoice is on your booking page.`
        }${balanceLine()}\nYour booking: ${manage}`,
      };
    case "extras_refunded":
      return {
        subject: `Couldn't add to booking ${s("code")}`,
        text: `Sorry, ${s("added")} sold out while you were paying. We are refunding ${money("amount")} in full to your original payment method.`,
      };
    case "addon_suggestion":
      return {
        subject: `A week to go: make the most of ${s("property")}`,
        text: `Your stay at ${s("property")} starts on ${date("checkIn")}. A few things guests love, with places still free on your dates:\n${s("ideas")}\n\nAdd any of them, or upgrade your stay, from your booking page until each one's cut-off: ${s("link")}\n\nThis is the only suggestion we send. To stop it for future bookings too, use "No more suggestions" on that page.`,
      };
    case "supplier_job_sheet":
      return {
        subject: `Job sheet ${s("code")}: ${s("supplier")}`,
        text: `WanderMate booking ${s("code")} at ${s("property")} (${s("propertyAddress")}).\nLead guest: ${s("guestName")} · party of ${s("party")} · arrival time ${s("arrivalTime")}\n\n${s("jobs")}\n\nReply to confirm, or call the WanderMate concierge on ${s("support")} if anything can't be done.`,
      };
    case "supplier_cancellation":
      return {
        subject: `Cancelled: job sheet ${s("code")}`,
        text: `WanderMate booking ${s("code")} at ${s("property")} has been cancelled. Please release these:\n\n${s("jobs")}`,
      };
    case "change_request":
      return { subject: `Change request for ${s("code")}`, text: `The guest on booking ${s("code")} asks:\n\n${s("message")}\n\nRe-check availability and re-price in the admin panel.` };
    case "manage_code":
      return { subject: `Your code for booking ${s("code")}`, text: `Your one-time code is ${s("otp")}. It expires in 10 minutes.` };
  }
}

/** Deliver queued messages. Safe to call from several places at once. */
export async function deliverQueued(limit = 25) {
  const rows = await q<{ id: number; channel: string; template: Template; recipient: string; data: Record<string, unknown> }>(
    `UPDATE notifications SET attempts = attempts + 1
      WHERE id IN (SELECT id FROM notifications WHERE status = 'queued' AND attempts < 5
                    ORDER BY created_at LIMIT $1 FOR UPDATE SKIP LOCKED)
      RETURNING id, channel, template, recipient, data`,
    [limit],
  );
  for (const r of rows) {
    try {
      const msg = render(r.template, r.data);
      const result = await send(r.channel, r.recipient, msg);
      await q(`UPDATE notifications SET status = $2, sent_at = CASE WHEN $2 = 'sent' THEN now() END, last_error = $3 WHERE id = $1`, [
        r.id,
        result.status,
        result.note ?? null,
      ], pool());
    } catch (e) {
      await q(`UPDATE notifications SET last_error = $2, status = CASE WHEN attempts >= 5 THEN 'failed' ELSE 'queued' END WHERE id = $1`, [
        r.id,
        (e as Error).message,
      ]);
    }
  }
  return rows.length;
}

async function send(channel: string, to: string, msg: { subject: string; text: string }): Promise<{ status: "sent" | "skipped"; note?: string }> {
  if (channel === "email") {
    const token = process.env.POSTMARK_SERVER_TOKEN;
    if (!token) {
      if (process.env.NODE_ENV !== "production") console.info(`[stays email → ${to}] ${msg.subject}\n${msg.text}`);
      return { status: "skipped", note: "email provider not configured" };
    }
    const res = await fetch("https://api.postmarkapp.com/email", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", "X-Postmark-Server-Token": token },
      body: JSON.stringify({
        From: process.env.STAYS_EMAIL_FROM ?? "stays@wandermate.in",
        To: to,
        Subject: msg.subject,
        TextBody: msg.text,
        MessageStream: "outbound",
      }),
    });
    if (!res.ok) throw new Error(`postmark ${res.status}: ${await res.text()}`);
    return { status: "sent" };
  }
  // SMS (DLT) and WhatsApp Business API providers are not wired up yet.
  return { status: "skipped", note: `${channel} provider not configured` };
}
