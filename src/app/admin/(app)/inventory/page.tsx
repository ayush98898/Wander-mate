import { btnCls, DateRange, Field, Flash, inputCls, PageTitle, Panel } from "@/components/admin/ui";
import { inventoryGrid, roomTypesForAdmin } from "@/lib/stays/admin";
import { requireAdmin } from "@/lib/stays/admin-auth";
import { addDays, formatINR, isYmd, todayIST } from "@/lib/stays/money";

import { inventoryAction, ratesAction } from "../../actions";

type Props = { searchParams: Promise<{ room?: string; from?: string; ok?: string; err?: string }> };

const DAYS = 28;
const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const tri = (name: string, label: string, on: string, off: string) => (
  <Field label={label}>
    <select name={name} defaultValue="" className={inputCls}>
      <option value="">No change</option>
      <option value="on">{on}</option>
      <option value="off">{off}</option>
    </select>
  </Field>
);

export default async function Inventory({ searchParams }: Props) {
  await requireAdmin(["operations"]);
  const sp = await searchParams;
  const rooms = await roomTypesForAdmin();
  const room = rooms.find((r) => r.id === sp.room) ?? rooms[0];
  const from = isYmd(sp.from) ? sp.from : todayIST();
  if (!room) return <PageTitle>Rooms &amp; rates</PageTitle>;
  const grid = await inventoryGrid(room.id, from, DAYS);
  const back = `/admin/inventory?room=${room.id}&from=${from}`;
  const nav = (d: string) => `/admin/inventory?room=${room.id}&from=${d}`;

  return (
    <>
      <PageTitle>Rooms &amp; rates</PageTitle>
      <Flash ok={sp.ok} err={sp.err} />
      <form className="mb-6 flex flex-wrap items-end gap-3">
        <Field label="Room type">
          <select name="room" defaultValue={room.id} className={inputCls}>
            {rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.property} · {r.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="From">
          <input type="date" name="from" defaultValue={from} className={inputCls} />
        </Field>
        <button className={btnCls}>Show</button>
        <span className="ml-auto flex gap-4 text-sm">
          <a className="underline" href={nav(addDays(from, -DAYS))}>
            ← Earlier
          </a>
          <a className="underline" href={nav(addDays(from, DAYS))}>
            Later →
          </a>
        </span>
      </form>

      <div className="overflow-x-auto border border-stone bg-paper">
        <table className="w-full border-collapse text-xs tabular-nums [&_td]:border-t [&_td]:border-stone [&_td]:px-2 [&_td]:py-1.5 [&_th]:px-2 [&_th]:py-2 [&_th]:text-left [&_th]:font-normal [&_th]:text-smoke">
          <thead>
            <tr>
              <th>Night</th>
              <th>Allotment</th>
              <th>Sold</th>
              <th>Held</th>
              <th>Free</th>
              <th>Selling</th>
              <th>Rules</th>
              {grid.plans.map((p) => (
                <th key={p.id}>{p.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {grid.rows.map((r) => {
              const i = r.inv;
              const free = i ? Math.max(0, i.allotment - i.sold - r.held) : 0;
              const closed = !i || i.stop_sell || i.mode === "closed";
              const weekend = [0, 6].includes(new Date(`${r.date}T00:00:00Z`).getUTCDay());
              return (
                <tr key={r.date} className={weekend ? "bg-bone" : ""}>
                  <td className="whitespace-nowrap">
                    {WD[new Date(`${r.date}T00:00:00Z`).getUTCDay()]} {r.date.slice(8)}/{r.date.slice(5, 7)}
                  </td>
                  <td>{i?.allotment ?? "—"}</td>
                  <td>{i?.sold ?? "—"}</td>
                  <td>{r.held || ""}</td>
                  <td className={free === 0 ? "text-red-800" : ""}>{i ? free : "—"}</td>
                  <td>{closed ? <span className="text-red-800">closed</span> : i!.mode === "on_request" ? "on request" : free ? "instant" : "on request*"}</td>
                  <td className="text-smoke">
                    {[i && i.min_stay > 1 ? `min ${i.min_stay}` : "", i?.closed_to_arrival ? "CTA" : "", i?.closed_to_departure ? "CTD" : ""].filter(Boolean).join(" · ")}
                  </td>
                  {r.rates.map((x, n) => (
                    <td key={n} className="whitespace-nowrap">
                      {x ? (
                        <>
                          {formatINR(x.selling_price)}
                          {x.manual ? <abbr title="Price entered by hand">ᴹ</abbr> : null}
                          <span className="text-smoke"> / {formatINR(x.net_rate)}</span>
                        </>
                      ) : (
                        <span className="text-red-800">no rate</span>
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-smoke">
        Prices are per room per night before GST: selling / hotel net. ᴹ = typed by hand. *When allotment is used up, rate plans that allow it sell on request. Every price change is kept for the 30-day &ldquo;was&rdquo; price.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Panel title="Change rooms and rules">
          <form action={inventoryAction} className="space-y-3">
            <input type="hidden" name="room_type_id" value={room.id} />
            <input type="hidden" name="back" value={back} />
            <DateRange from={from} to={addDays(from, 6)} />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Allotment (rooms)" hint="Blank: no change. Never set below rooms sold.">
                <input name="allotment" inputMode="numeric" className={inputCls} />
              </Field>
              <Field label="Minimum stay (nights)">
                <input name="min_stay" inputMode="numeric" className={inputCls} />
              </Field>
              <Field label="How it sells">
                <select name="mode" defaultValue="" className={inputCls}>
                  <option value="">No change</option>
                  <option value="auto">Instant, then on request</option>
                  <option value="on_request">On request only</option>
                  <option value="closed">Closed</option>
                </select>
              </Field>
              {tri("stop_sell", "Stop sell", "Stop selling", "Open for sale")}
              {tri("cta", "Closed to arrival", "Yes", "No")}
              {tri("ctd", "Closed to departure", "Yes", "No")}
            </div>
            <button className={btnCls}>Apply to these dates</button>
          </form>
        </Panel>

        <Panel title="Change rates">
          <form action={ratesAction} className="space-y-3">
            <input type="hidden" name="back" value={back} />
            <Field label="Rate plan">
              <select name="rate_plan_id" className={inputCls}>
                {grid.plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (markup {p.markup_type === "percent" ? `${p.markup_value / 100}%` : formatINR(p.markup_value)})
                  </option>
                ))}
              </select>
            </Field>
            <DateRange from={from} to={addDays(from, 6)} />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Hotel net rate (₹)" hint="Alone: selling price = net + markup.">
                <input name="net" inputMode="decimal" className={inputCls} />
              </Field>
              <Field label="Selling price (₹, before GST)" hint="Typed here: kept as a manual price.">
                <input name="selling" inputMode="decimal" className={inputCls} />
              </Field>
              <Field label="Extra adult (₹/night)">
                <input name="extra_adult" inputMode="decimal" className={inputCls} />
              </Field>
              <Field label="Extra child (₹/night)">
                <input name="extra_child" inputMode="decimal" className={inputCls} />
              </Field>
            </div>
            <p className="text-xs text-smoke">GST is worked out at checkout per room per night: 5% up to ₹7,500, 18% above.</p>
            <button className={btnCls}>Apply to these dates</button>
          </form>
        </Panel>
      </div>
    </>
  );
}
