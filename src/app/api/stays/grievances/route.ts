import { randomInt } from "node:crypto";

import { audit } from "@/lib/stays/audit";
import { one, pool } from "@/lib/stays/db";
import { body, clientIp, emailOk, HttpError, json, rateLimit, route, str } from "@/lib/stays/http";
import { enqueue } from "@/lib/stays/notify";
import { getSettings } from "@/lib/stays/settings";

/** Log a complaint with a ticket number and send the guest a copy of it as recorded. */
export const POST = route(async (req: Request) => {
  const ip = clientIp(req);
  await rateLimit(`grievance:${ip}`, 5, 3600);
  const b = await body<Record<string, unknown>>(req);
  const name = str(b.name, "your name", 120);
  const email = str(b.email, "your email", 200).toLowerCase();
  const mobile = str(b.mobile, "your mobile", 20, false);
  const description = str(b.description, "your complaint", 4000);
  const code = str(b.bookingCode, "booking ID", 20, false);
  if (!emailOk(email)) throw new HttpError(400, "Please check the email address.");
  const booking = code ? await one<{ id: string }>(`SELECT id FROM bookings WHERE code = upper($1)`, [code]) : undefined;
  const ticket = `WMG-${new Date().getFullYear()}-${String(randomInt(0, 1_000_000)).padStart(6, "0")}`;
  const row = await one<{ id: string }>(
    `INSERT INTO grievances (ticket, booking_id, name, email, mobile, description) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
    [ticket, booking?.id ?? null, name, email, mobile || null, description],
  );
  await enqueue(pool(), { bookingId: booking?.id, audience: "guest", channel: "email", template: "grievance_received", recipient: email, data: { ticket, description } });
  await enqueue(pool(), {
    audience: "wandermate",
    channel: "email",
    template: "grievance_received",
    recipient: ((s) => s.grievance.email || s.contacts.opsEmail)(await getSettings()),
    data: { ticket, description: `${name} <${email}> ${mobile}\n\n${description}` },
  });
  await audit(pool(), { type: "guest", ip }, "grievance_received", "grievance", row!.id, undefined, { ticket });
  return json({ ticket, description });
});
