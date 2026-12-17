import { btnCls, btnLineCls, Field, Flash, inputCls, PageTitle, Panel, tableCls } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/stays/admin-auth";
import { ADDON_GROUPS, ADDON_UNITS, GROUP_NAMES, UNIT_LABEL } from "@/lib/stays/addons";
import { addOnsOverview } from "@/lib/stays/addons-admin";
import { activeCities } from "@/lib/stays/catalog";
import { addDays, formatDate, formatINRExact } from "@/lib/stays/money";
import { allVehicleOptions, vehicleOptionsText } from "@/lib/stays/vehicles-admin";

import { addOnAction } from "../../actions";

type Props = { searchParams: Promise<{ ok?: string; err?: string }> };

const BACK = "/admin/addons";
const rupees = (p: number) => String(p / 100);
const Back = () => <input type="hidden" name="back" value={BACK} />;

function Select({ name, value, options, empty }: { name: string; value?: string | null; options: readonly (string | [string, string])[]; empty?: string }) {
  return (
    <select name={name} defaultValue={value ?? ""} className={inputCls}>
      {empty !== undefined ? <option value="">{empty}</option> : null}
      {options.map((o) => {
        const [v, l] = typeof o === "string" ? [o, o] : o;
        return (
          <option key={v} value={v}>
            {l}
          </option>
        );
      })}
    </select>
  );
}

const cutoffText = (h: number) => (h === 0 ? "While places last" : h % 24 === 0 ? `${h / 24} day${h === 24 ? "" : "s"} before` : `${h} h before`);

export default async function AddOnsPage({ searchParams }: Props) {
  await requireAdmin(["operations"]);
  const sp = await searchParams;
  const [data, cities, vehicleRows] = await Promise.all([addOnsOverview(), activeCities(), allVehicleOptions()]);
  const vehiclesOf = (id: string) => vehicleRows.filter((o) => o.experience_id === id);
  const cityOpts = cities.map((c) => [c.id, c.name] as [string, string]);
  const groups = ADDON_GROUPS.map((g) => [g, GROUP_NAMES[g]] as [string, string]);
  const units = ADDON_UNITS.map((u) => [u, UNIT_LABEL[u]] as [string, string]);

  return (
    <>
      <PageTitle>Add-ons</PageTitle>
      <Flash ok={sp.ok} err={sp.err} />
      <p className="mb-6 max-w-3xl text-sm text-smoke">
        Bookable extras, shown in Essentials, Premium and Luxury. None is ever pre-selected. Guests can add them at checkout and from Manage booking until each one&apos;s
        cut-off. Prices are before GST; guests see them with GST included. Changes apply to bookings made after them, and every change is in the audit log.
      </p>

      <div className="space-y-6">
        <Panel title="All add-ons">
          <div className="overflow-x-auto">
            <table className={tableCls}>
              <thead>
                <tr>
                  <th>Add-on</th>
                  <th>Price</th>
                  <th>Cost</th>
                  <th>GST</th>
                  <th>Cut-off</th>
                  <th>Free cancellation</th>
                  <th>Next {Math.round((Date.parse(data.to) - Date.parse(data.from)) / 86_400_000)} days</th>
                </tr>
              </thead>
              <tbody>
                {data.addons.map((a) => {
                  const slots = data.slots.filter((s) => s.experience_id === a.id);
                  const open = slots.filter((s) => !s.stop_sell);
                  const left = open.reduce((n, s) => n + Math.max(0, s.capacity - s.sold), 0);
                  return (
                    <tr key={a.id} className={a.active ? "" : "opacity-60"}>
                      <td>
                        {a.name}
                        <span className="block text-xs text-smoke">
                          {GROUP_NAMES[a.addon_group as keyof typeof GROUP_NAMES]} · {UNIT_LABEL[a.price_unit as keyof typeof UNIT_LABEL]}
                          {a.during_stay ? " · during stay" : ""}
                          {a.sample_data ? " · sample" : ""}
                          {a.active ? "" : " · paused"}
                        </span>
                      </td>
                      {a.price_unit === "vehicle" ? (
                        <td className="text-xs" colSpan={2}>
                          {vehiclesOf(a.id).map((o) => (
                            <span key={o.id} className="block whitespace-nowrap tabular-nums">
                              {o.name}, up to {o.seats}: {formatINRExact(o.price)} (cost {formatINRExact(o.net_cost)})
                            </span>
                          ))}
                        </td>
                      ) : (
                        <>
                          <td className="tabular-nums">{formatINRExact(a.price)}</td>
                          <td className="tabular-nums">{formatINRExact(a.net_cost)}</td>
                        </>
                      )}
                      <td>{a.gst_bps / 100}%</td>
                      <td>{cutoffText(a.cutoff_hours)}</td>
                      <td>{a.non_refundable ? "Non-refundable" : cutoffText(a.free_cancel_hours).replace("While places last", "Until it starts")}</td>
                      <td>
                        {open.length} slots · {left} places left
                        {slots.length > open.length ? <span className="block text-xs text-smoke">{slots.length - open.length} stopped</span> : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>

        {[...data.addons, null].map((a) => {
          const slots = a ? data.slots.filter((s) => s.experience_id === a.id) : [];
          const byDate = new Map<string, typeof slots>();
          for (const s of slots) byDate.set(s.slot_date, [...(byDate.get(s.slot_date) ?? []), s]);
          return (
            <details key={a?.id ?? "new"} className="border border-stone bg-white p-4">
              <summary className="cursor-pointer text-sm">{a ? `${a.name} · ${a.city_name}` : "Add an add-on"}</summary>
              <form action={addOnAction} className="mt-4 grid gap-3 sm:grid-cols-4">
                <Back />
                {a ? <input type="hidden" name="id" value={a.id} /> : null}
                <Field label="City">
                  <Select name="city_id" value={a?.city_id} options={cityOpts} />
                </Field>
                <Field label="Short name">
                  <input name="slug" defaultValue={a?.slug} pattern="[a-z0-9-]{2,60}" className={inputCls} required />
                </Field>
                <Field label="Name">
                  <input name="name" defaultValue={a?.name} className={inputCls} required />
                </Field>
                <Field label="Group">
                  <Select name="group" value={a?.addon_group ?? "essentials"} options={groups} />
                </Field>
                <div className="sm:col-span-4">
                  <Field label="Description (shown to guests)">
                    <input name="description" defaultValue={a?.description} className={inputCls} />
                  </Field>
                </div>
                <Field label="Priced">
                  <Select name="price_unit" value={a?.price_unit ?? "person"} options={units} />
                </Field>
                <Field label="Selling price, ₹ before GST" hint="Per vehicle: from the list below">
                  <input name="price" inputMode="decimal" defaultValue={a ? rupees(a.price) : ""} className={inputCls} />
                </Field>
                <Field label="Our cost, ₹">
                  <input name="net_cost" inputMode="decimal" defaultValue={a ? rupees(a.net_cost) : ""} className={inputCls} />
                </Field>
                <Field label="GST %" hint="[Decide with CA]">
                  <input name="gst_percent" inputMode="decimal" defaultValue={a ? String(a.gst_bps / 100) : "18"} className={inputCls} required />
                </Field>
                <Field label="SAC">
                  <input name="hsn_sac" defaultValue={a?.hsn_sac ?? "998555"} className={inputCls} />
                </Field>
                <Field label="Duration, minutes">
                  <input name="duration" type="number" min={15} defaultValue={a?.duration_minutes ?? ""} className={inputCls} />
                </Field>
                <Field label="Cut-off, hours before" hint="0: while places last">
                  <input name="cutoff_hours" type="number" min={0} max={720} defaultValue={a?.cutoff_hours ?? 24} className={inputCls} />
                </Field>
                <Field label="Free cancellation, hours before">
                  <input name="free_cancel_hours" type="number" min={0} max={720} defaultValue={a?.free_cancel_hours ?? 24} className={inputCls} />
                </Field>
                <Field label="Supplier (gets the job sheet)">
                  <Select name="supplier_id" value={a?.supplier_id} options={data.suppliers.map((x) => [x.id, x.name] as [string, string])} empty="None" />
                </Field>
                <Field label="Same as tier component" hint="Hidden from guests whose tier includes it">
                  <Select name="same_as_component_id" value={a?.same_as_component_id} options={data.components.map((x) => [x.id, x.name] as [string, string])} empty="None" />
                </Field>
                <div className="flex flex-col justify-end gap-1 pb-2 text-sm sm:col-span-2">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="during_stay" defaultChecked={a?.during_stay ?? false} /> Can be added during the stay
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="non_refundable" defaultChecked={a?.non_refundable ?? false} /> Non-refundable
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="active" defaultChecked={a?.active ?? true} /> On sale
                  </label>
                </div>
                <div className="sm:col-span-4">
                  <Field
                    label="Boats or cars (when priced per vehicle), one per line: name | guests | price ₹ | cost ₹"
                    hint="The party gets the cheapest set that seats everyone. Places in each slot then count boats or cars."
                  >
                    <textarea
                      name="vehicles"
                      rows={3}
                      defaultValue={a ? vehicleOptionsText(vehiclesOf(a.id)) : ""}
                      placeholder={"Private rowing boat | 4 | 2500 | 1500\nPrivate motor boat | 10 | 4800 | 3000"}
                      className={`${inputCls} font-mono text-xs`}
                    />
                  </Field>
                </div>
                <div className="sm:col-span-4">
                  <button className={btnCls}>Save add-on</button>
                </div>
              </form>

              {a ? (
                <div className="mt-6 border-t border-stone pt-4">
                  <h3 className="text-sm">Dates, times and places</h3>
                  <form action={addOnAction} className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_2fr_1fr_auto] sm:items-end">
                    <Back />
                    <input type="hidden" name="op" value="slots" />
                    <input type="hidden" name="experience_id" value={a.id} />
                    <Field label="From">
                      <input type="date" name="from" defaultValue={data.from} className={inputCls} required />
                    </Field>
                    <Field label="To">
                      <input type="date" name="to" defaultValue={addDays(data.from, 30)} className={inputCls} required />
                    </Field>
                    <Field label="Start times" hint="HH:MM, comma-separated">
                      <input name="times" defaultValue={[...new Set(slots.map((s) => s.start_time.slice(0, 5)))].join(", ")} className={inputCls} required />
                    </Field>
                    <Field label="Places each">
                      <input name="capacity" type="number" min={0} max={500} defaultValue={slots[0]?.capacity ?? 8} className={inputCls} required />
                    </Field>
                    <button className={btnLineCls}>Set</button>
                  </form>
                  <form action={addOnAction} className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end">
                    <Back />
                    <input type="hidden" name="experience_id" value={a.id} />
                    <Field label="Stop or reopen from">
                      <input type="date" name="from" defaultValue={data.from} className={inputCls} required />
                    </Field>
                    <Field label="To">
                      <input type="date" name="to" defaultValue={data.from} className={inputCls} required />
                    </Field>
                    <button name="op" value="stop" className={btnLineCls}>
                      Stop sale
                    </button>
                    <button name="op" value="resume" className={btnLineCls}>
                      Reopen
                    </button>
                  </form>
                  {byDate.size ? (
                    <ul className="mt-4 grid gap-1 text-xs sm:grid-cols-3 lg:grid-cols-4">
                      {[...byDate].map(([d, ss]) => (
                        <li key={d} className="tabular-nums">
                          {formatDate(d, { weekday: "short", day: "numeric", month: "short" })}:{" "}
                          {ss.map((s) => `${s.start_time.slice(0, 5)} ${s.stop_sell ? "stopped" : `${s.sold}/${s.capacity}`}`).join(" · ")}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-4 text-xs text-smoke">No dates open in the next weeks.</p>
                  )}
                </div>
              ) : null}
            </details>
          );
        })}
      </div>
    </>
  );
}
