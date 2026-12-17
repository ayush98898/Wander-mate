import type { ReactNode } from "react";

import { btnCls, btnLineCls, Field, Flash, inputCls, PageTitle, Panel, tableCls } from "@/components/admin/ui";
import { legalEntity } from "@/lib/content";
import { can, requireAdmin } from "@/lib/stays/admin-auth";
import { activeCities } from "@/lib/stays/catalog";
import { formatDate } from "@/lib/stays/money";
import { getSettings, listFestivals, type SettingsGroup } from "@/lib/stays/settings";

import { festivalAction, settingsAction } from "../../actions";

type Props = { searchParams: Promise<{ ok?: string; err?: string }> };

const pctOf = (bps: number) => String(bps / 100);

/** One settings group: its own form, saved and audited on its own. */
function Group({ group, title, intro, children, owner }: { group: SettingsGroup; title: string; intro?: ReactNode; children: ReactNode; owner: boolean }) {
  return (
    <Panel title={title}>
      {intro ? <p className="mb-4 text-sm text-smoke">{intro}</p> : null}
      <form action={settingsAction} className="grid gap-4 sm:grid-cols-2">
        <input type="hidden" name="group" value={group} />
        <input type="hidden" name="back" value="/admin/settings" />
        <fieldset disabled={!owner} className="contents">
          {children}
          {owner ? (
            <div className="sm:col-span-2">
              <button className={btnCls}>Save {title.toLowerCase()}</button>
            </div>
          ) : null}
        </fieldset>
      </form>
    </Panel>
  );
}

export default async function SettingsPage({ searchParams }: Props) {
  const a = await requireAdmin(["operations", "finance"]);
  const owner = can(a, []);
  const sp = await searchParams;
  const [s, festivals, cities] = await Promise.all([getSettings(), listFestivals(), activeCities()]);
  const [full, part] = [...s.cancellation.standard].sort((x, y) => y.days_before - x.days_before);

  return (
    <>
      <PageTitle>Settings</PageTitle>
      <Flash ok={sp.ok} err={sp.err} />
      <p className="mb-6 max-w-3xl text-sm text-smoke">
        Booking rules for Curated Stays. Only the owner can change them, and every change is in the audit log. A change applies to bookings made after it;
        bookings already made keep the price, payment terms and cancellation policy they were sold with.
      </p>

      <div className="grid gap-6 lg:grid-cols-2">
        <Group group="payment" title="Payment" owner={owner} intro="Guests always see every rupee before paying. Festival dates and bookings made inside the balance window always pay in full.">
          <Field label="Advance at booking (%)">
            <input name="advancePercent" type="number" min={1} max={99} step="1" defaultValue={pctOf(s.payment.advanceBps)} className={inputCls} />
          </Field>
          <Field label="Online balance due (days before check-in)">
            <input name="balanceDaysBefore" type="number" min={1} max={60} defaultValue={s.payment.balanceDaysBefore} className={inputCls} />
          </Field>
          <label className="flex items-start gap-2 text-sm sm:col-span-2">
            <input type="checkbox" name="payOnArrival" defaultChecked={s.payment.payOnArrival} className="mt-1" />
            <span>
              Offer &ldquo;advance now, the rest on arrival&rdquo;. The guest pays the balance to WanderMate at check-in through the concierge&apos;s link or QR code, or
              online from Manage booking at any time before.
            </span>
          </label>
        </Group>

        <Group group="cancellation" title="Cancellation" owner={owner} intro="The standard policy for every rate without its own. Festival bookings are non-refundable.">
          <Field label="Free cancellation until (days before)">
            <input name="fullRefundDays" type="number" min={1} max={90} defaultValue={full?.days_before ?? 14} className={inputCls} />
          </Field>
          <Field label="Then refund (%)">
            <input name="partRefundPercent" type="number" min={0} max={100} defaultValue={part ? pctOf(part.refund_bps) : "0"} className={inputCls} />
          </Field>
          <Field label="…until (days before)" hint="Closer to arrival than that, no refund.">
            <input name="partRefundDays" type="number" min={0} max={90} defaultValue={part?.days_before ?? 7} className={inputCls} />
          </Field>
          <Field label="Festival: free date changes">
            <input name="festivalFreeDateChanges" type="number" min={0} max={3} defaultValue={s.cancellation.festivalFreeDateChanges} className={inputCls} />
          </Field>
        </Group>

        <Group group="booking" title="Holds and hotel answers" owner={owner}>
          <Field label="Room hold while paying (minutes)">
            <input name="holdMinutes" type="number" min={5} max={60} defaultValue={s.booking.holdMinutes} className={inputCls} />
          </Field>
          <Field label="Hotel answers on-request in (hours)" hint="Counted only inside the window below; no answer means a full refund.">
            <input name="onRequestHours" type="number" min={1} max={24} defaultValue={s.booking.onRequestHours} className={inputCls} />
          </Field>
          <Field label="Window opens (hour, India time)">
            <input name="onRequestDayStart" type="number" min={0} max={23} defaultValue={s.booking.onRequestDayStart} className={inputCls} />
          </Field>
          <Field label="Window closes (hour)">
            <input name="onRequestDayEnd" type="number" min={1} max={24} defaultValue={s.booking.onRequestDayEnd} className={inputCls} />
          </Field>
          <Field label="Arrival reminder (days before)">
            <input name="reminderDaysBefore" type="number" min={1} max={14} defaultValue={s.booking.reminderDaysBefore} className={inputCls} />
          </Field>
          <Field label="Add-on suggestion (days before)" hint="The one pre-arrival suggestion, by email. Guests can opt out.">
            <input name="addonTipDaysBefore" type="number" min={2} max={30} defaultValue={s.booking.addonTipDaysBefore} className={inputCls} />
          </Field>
        </Group>

        <Group group="gst" title="GST defaults" owner={owner} intro="[Decide with CA] Used for experiences, add-ons and tier parts that have no rate of their own. Rooms follow the accommodation slabs in law.">
          <Field label="Services (%)">
            <input name="servicesPercent" type="number" min={0} max={28} step="0.01" defaultValue={pctOf(s.gst.servicesBps)} className={inputCls} />
          </Field>
          <Field label="Transfers (%)">
            <input name="transportPercent" type="number" min={0} max={28} step="0.01" defaultValue={pctOf(s.gst.transportBps)} className={inputCls} />
          </Field>
        </Group>

        <Group group="currency" title="Reference currencies" owner={owner} intro="Shown as approximate amounts next to rupee prices. Guests are always charged in INR.">
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input type="checkbox" name="show" defaultChecked={s.currency.show} /> Show USD, GBP and EUR for reference
          </label>
          {(["USD", "GBP", "EUR"] as const).map((c) => (
            <Field key={c} label={`₹ per 1 ${c}`}>
              <input name={c} type="number" min={1} step="0.01" defaultValue={s.currency[c]} className={inputCls} />
            </Field>
          ))}
          <Field label="Rates as of">
            <input name="asOf" type="date" defaultValue={s.currency.asOf} className={inputCls} />
          </Field>
        </Group>

        <Group group="contacts" title="Support contacts" owner={owner} intro="Shown to guests on vouchers, emails and the policy pages.">
          <Field label="Support email">
            <input name="supportEmail" type="email" defaultValue={s.contacts.supportEmail} className={inputCls} />
          </Field>
          <Field label="Support phone">
            <input name="supportPhone" defaultValue={s.contacts.supportPhone} className={inputCls} />
          </Field>
          <Field label="Concierge WhatsApp (digits, with country code)">
            <input name="supportWhatsapp" defaultValue={s.contacts.supportWhatsapp} className={inputCls} />
          </Field>
          <Field label="Operations email (alerts, job sheets)">
            <input name="opsEmail" type="email" defaultValue={s.contacts.opsEmail} className={inputCls} />
          </Field>
        </Group>

        <Group group="grievance" title="Grievance officer" owner={owner} intro="Required by the Consumer Protection (E-Commerce) Rules: named on the policy pages.">
          <Field label="Name">
            <input name="name" defaultValue={s.grievance.name} className={inputCls} />
          </Field>
          <Field label="Designation">
            <input name="designation" defaultValue={s.grievance.designation} className={inputCls} />
          </Field>
          <Field label="Email">
            <input name="email" type="email" defaultValue={s.grievance.email} className={inputCls} />
          </Field>
          <Field label="Phone">
            <input name="phone" defaultValue={s.grievance.phone} className={inputCls} />
          </Field>
          {!s.grievance.name ? <p className="text-sm text-amber-800 sm:col-span-2">Not set: the policy pages say an officer is to be appointed. Set this before launch.</p> : null}
        </Group>

        <Panel title="Legal entity">
          <p className="text-sm">
            {legalEntity.name}
            <br />
            GSTIN {legalEntity.gstin} ({legalEntity.registration})
            <br />
            {legalEntity.address}
          </p>
          <p className="mt-3 text-xs text-smoke">Shown in the site footer, on the contact page, the policy pages and every invoice. Changing it needs a code change, on purpose.</p>
        </Panel>
      </div>

      <Panel title="Festival dates" className="mt-6">
        <p className="mb-4 text-sm text-smoke">A stay with any night in these dates is paid in full and is non-refundable, with the free date changes set above.</p>
        {festivals.length ? (
          <table className={tableCls}>
            <thead>
              <tr>
                <th>Festival</th>
                <th>City</th>
                <th>Dates</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {festivals.map((f) => (
                <tr key={f.id}>
                  <td>
                    {f.name}
                    {f.sample_data ? <span className="text-smoke"> · sample</span> : null}
                  </td>
                  <td>{f.city}</td>
                  <td>
                    {formatDate(f.starts_on)} to {formatDate(f.ends_on)}
                  </td>
                  <td className="text-right">
                    {owner || can(a, ["operations"]) ? (
                      <form action={festivalAction}>
                        <input type="hidden" name="back" value="/admin/settings" />
                        <input type="hidden" name="remove" value={f.id} />
                        <button className="text-sm underline">Remove</button>
                      </form>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm text-smoke">None yet.</p>
        )}
        {owner || can(a, ["operations"]) ? (
          <form action={festivalAction} className="mt-4 grid gap-3 sm:grid-cols-[1fr_10rem_10rem_10rem_auto] sm:items-end">
            <input type="hidden" name="back" value="/admin/settings" />
            <Field label="Festival">
              <input name="name" required placeholder="Dev Deepawali" className={inputCls} />
            </Field>
            <Field label="City">
              <select name="city_id" className={inputCls}>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="From">
              <input name="starts_on" type="date" required className={inputCls} />
            </Field>
            <Field label="To (last night)">
              <input name="ends_on" type="date" required className={inputCls} />
            </Field>
            <button className={btnLineCls}>Add</button>
          </form>
        ) : null}
      </Panel>
    </>
  );
}
