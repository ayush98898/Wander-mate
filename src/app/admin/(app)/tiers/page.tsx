import { btnCls, btnLineCls, Field, Flash, inputCls, PageTitle, Panel, tableCls } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/stays/admin-auth";
import { activeCities } from "@/lib/stays/catalog";
import { formatINRExact } from "@/lib/stays/money";
import { getSettings } from "@/lib/stays/settings";
import { componentGst, TIER_LEVELS, TIER_NAMES } from "@/lib/stays/tiers";
import { COMPONENT_KINDS, PRICE_UNITS, SUPPLIER_KINDS, tiersOverview } from "@/lib/stays/tiers-admin";
import { allVehicleOptions, vehicleOptionsText } from "@/lib/stays/vehicles-admin";

import { componentAction, supplierAction, tierAction } from "../../actions";

type Props = { searchParams: Promise<{ ok?: string; err?: string }> };

const BACK = "/admin/tiers";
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

export default async function TiersPage({ searchParams }: Props) {
  await requireAdmin(["operations"]);
  const sp = await searchParams;
  const [data, cities, settings, vehicleRows] = await Promise.all([tiersOverview(), activeCities(), getSettings(), allVehicleOptions()]);
  const vehiclesOf = (id: string) => vehicleRows.filter((o) => o.component_id === id);
  const cityOpts = cities.map((c) => [c.id, c.name] as [string, string]);
  const supplierName = (id: string | null) => data.suppliers.find((x) => x.id === id)?.name ?? "—";

  return (
    <>
      <PageTitle>Tiers</PageTitle>
      <Flash ok={sp.ok} err={sp.err} />
      <p className="mb-6 max-w-3xl text-sm text-smoke">
        Every hotel is sold as Stay, Stay &amp; Experience and Stay Signature. A tier includes everything in the tiers below it, and its price is the room plus
        its components. Changes apply to bookings made after them. Every change is in the audit log.
      </p>

      <div className="space-y-6">
        <Panel title="Hotels and their tiers">
          <div className="space-y-10">
            {data.properties.map((p) => {
              const moment = data.moments.find((m) => m.property_id === p.id);
              const comps = data.components.filter((c) => c.city_id === p.city_id);
              return (
                <section key={p.id}>
                  <h3 className="text-lg">
                    {p.name} <span className="text-sm text-smoke">· {p.city_name}{p.sample_data ? " · sample" : ""}</span>
                  </h3>
                  <form action={tierAction} className="mt-3 grid gap-3 sm:grid-cols-[1fr_2fr_1fr_auto] sm:items-end">
                    <Back />
                    <input type="hidden" name="op" value="signature" />
                    <input type="hidden" name="property_id" value={p.id} />
                    <Field label="Signature moment">
                      <input name="name" defaultValue={moment?.name} className={inputCls} required />
                    </Field>
                    <Field label="Description">
                      <input name="description" defaultValue={moment?.description} className={inputCls} />
                    </Field>
                    <Field label="Priced as (optional)">
                      <Select name="component_id" value={moment?.component_id} options={comps.map((c) => [c.id, c.name] as [string, string])} empty="Free" />
                    </Field>
                    <button className={btnLineCls}>Save</button>
                  </form>

                  <div className="mt-5 grid gap-4 lg:grid-cols-3">
                    {TIER_LEVELS.map((level) => {
                      const t = data.tiers.find((x) => x.property_id === p.id && x.level === level);
                      const items = t ? data.items.filter((i) => i.tier_id === t.id) : [];
                      return (
                        <div key={level} className="border border-stone p-3">
                          <form action={tierAction} className="space-y-2">
                            <Back />
                            <input type="hidden" name="op" value="tier" />
                            <input type="hidden" name="property_id" value={p.id} />
                            <input type="hidden" name="level" value={level} />
                            <Field label={`Tier: ${TIER_NAMES[level]}`}>
                              <input name="name" defaultValue={t?.name ?? TIER_NAMES[level]} className={inputCls} required />
                            </Field>
                            <Field label="Tagline">
                              <input name="tagline" defaultValue={t?.tagline} className={inputCls} />
                            </Field>
                            <label className="flex items-center gap-2 text-sm">
                              <input type="checkbox" name="active" defaultChecked={t?.active ?? true} /> On sale
                            </label>
                            <button className={btnLineCls}>{t ? "Save tier" : "Create tier"}</button>
                          </form>
                          {t ? (
                            <>
                              <p className="mt-4 text-xs text-smoke">{level === "stay" ? "Includes" : "Adds to the tier below"} (day 0 is arrival; 99 is departure):</p>
                              <ul className="mt-1 space-y-1 text-sm">
                                {items.map((i) => (
                                  <li key={i.component_id} className="flex items-center justify-between gap-2">
                                    <span>
                                      {comps.find((c) => c.id === i.component_id)?.name ?? "?"} × {i.quantity} · day {i.day_offset}
                                    </span>
                                    <form action={tierAction}>
                                      <Back />
                                      <input type="hidden" name="op" value="remove_item" />
                                      <input type="hidden" name="tier_id" value={t.id} />
                                      <input type="hidden" name="component_id" value={i.component_id} />
                                      <button className="text-xs underline">Remove</button>
                                    </form>
                                  </li>
                                ))}
                              </ul>
                              <form action={tierAction} className="mt-2 grid grid-cols-[1fr_3.5rem_3.5rem_auto] items-end gap-1">
                                <Back />
                                <input type="hidden" name="op" value="item" />
                                <input type="hidden" name="tier_id" value={t.id} />
                                <Select name="component_id" options={comps.map((c) => [c.id, c.name] as [string, string])} />
                                <input name="quantity" type="number" min={1} max={20} defaultValue={1} aria-label="Quantity" className={inputCls} />
                                <input name="day_offset" type="number" min={0} max={99} defaultValue={0} aria-label="Day" className={inputCls} />
                                <button className="px-2 text-sm underline">Add</button>
                              </form>
                            </>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        </Panel>

        <Panel title="Components">
          <p className="mb-3 text-sm text-smoke">
            Prices are per unit, before GST. Leave GST empty to use the Settings default ({settings.gst.servicesBps / 100}% for services,{" "}
            {settings.gst.transportBps / 100}% for transfers). Leave capacity empty for no daily limit. Boats and cars are priced per vehicle: list
            each size with the guests it takes, and each party gets the cheapest set that seats everyone. &ldquo;A day&rdquo; then counts vehicles.
          </p>
          <div className="overflow-x-auto">
            <table className={tableCls}>
              <thead>
                <tr>
                  <th>Component</th>
                  <th>Price</th>
                  <th>Cost</th>
                  <th>GST</th>
                  <th>A day</th>
                  <th>Supplier</th>
                </tr>
              </thead>
              <tbody>
                {data.components.map((c) => (
                  <tr key={c.id} className={c.active ? "" : "opacity-60"}>
                    <td>
                      {c.name}
                      <span className="block text-xs text-smoke">
                        {c.kind} · per {c.price_unit}
                        {c.sample_data ? " · sample" : ""}
                        {c.active ? "" : " · paused"}
                      </span>
                    </td>
                    {c.price_unit === "vehicle" ? (
                      <>
                        <td className="text-xs" colSpan={2}>
                          {vehiclesOf(c.id).map((o) => (
                            <span key={o.id} className="block whitespace-nowrap tabular-nums">
                              {o.name}, up to {o.seats}: {formatINRExact(o.price)} (cost {formatINRExact(o.net_cost)}){o.per_day ? `, ${o.per_day} a day` : ""}
                            </span>
                          ))}
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="tabular-nums">{formatINRExact(c.price)}</td>
                        <td className="tabular-nums">{formatINRExact(c.net_cost)}</td>
                      </>
                    )}
                    <td>{componentGst(c, settings) / 100}%{c.gst_bps === null ? " (default)" : ""}</td>
                    <td>{c.capacity_per_day ?? "No limit"}</td>
                    <td>{supplierName(c.supplier_id)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 space-y-3">
            {[...data.components, null].map((c) => (
              <details key={c?.id ?? "new"} className="border border-stone p-3">
                <summary className="cursor-pointer text-sm">{c ? `Edit ${c.name}` : "Add a component"}</summary>
                <form action={componentAction} className="mt-3 grid gap-3 sm:grid-cols-4">
                  <Back />
                  {c ? <input type="hidden" name="id" value={c.id} /> : null}
                  <Field label="City">
                    <Select name="city_id" value={c?.city_id} options={cityOpts} />
                  </Field>
                  <Field label="Short name">
                    <input name="slug" defaultValue={c?.slug} pattern="[a-z0-9-]{2,60}" className={inputCls} required />
                  </Field>
                  <Field label="Name">
                    <input name="name" defaultValue={c?.name} className={inputCls} required />
                  </Field>
                  <Field label="Type">
                    <Select name="kind" value={c?.kind ?? "other"} options={COMPONENT_KINDS} />
                  </Field>
                  <div className="sm:col-span-4">
                    <Field label="Description (shown to guests)">
                      <input name="description" defaultValue={c?.description} className={inputCls} />
                    </Field>
                  </div>
                  <Field label="Priced per">
                    <Select name="price_unit" value={c?.price_unit ?? "booking"} options={PRICE_UNITS} />
                  </Field>
                  <Field label="Selling price, ₹ before GST" hint="Per vehicle: from the list below">
                    <input name="price" inputMode="decimal" defaultValue={c ? rupees(c.price) : ""} className={inputCls} />
                  </Field>
                  <Field label="Our cost, ₹">
                    <input name="net_cost" inputMode="decimal" defaultValue={c ? rupees(c.net_cost) : ""} className={inputCls} />
                  </Field>
                  <Field label="GST % (empty: default)">
                    <input name="gst_percent" inputMode="decimal" defaultValue={c?.gst_bps === null || !c ? "" : String(c.gst_bps / 100)} className={inputCls} />
                  </Field>
                  <Field label="SAC">
                    <input name="hsn_sac" defaultValue={c?.hsn_sac ?? "998555"} className={inputCls} />
                  </Field>
                  <Field label="Capacity a day (empty: no limit)">
                    <input name="capacity" type="number" min={1} defaultValue={c?.capacity_per_day ?? ""} className={inputCls} />
                  </Field>
                  <Field label="Supplier">
                    <Select name="supplier_id" value={c?.supplier_id} options={data.suppliers.map((x) => [x.id, x.name] as [string, string])} empty="None" />
                  </Field>
                  <label className="flex items-center gap-2 self-end pb-2 text-sm">
                    <input type="checkbox" name="active" defaultChecked={c?.active ?? true} /> On sale
                  </label>
                  <div className="sm:col-span-4">
                    <Field label="Boats or cars (when priced per vehicle), one per line: name | guests | price ₹ | cost ₹ | a day">
                      <textarea
                        name="vehicles"
                        rows={3}
                        defaultValue={c ? vehicleOptionsText(vehiclesOf(c.id)) : ""}
                        placeholder={"Private rowing boat | 4 | 3000 | 2000 | 6\nPrivate motor boat | 10 | 5800 | 4000 | 3"}
                        className={`${inputCls} font-mono text-xs`}
                      />
                    </Field>
                  </div>
                  <div className="sm:col-span-4">
                    <button className={btnCls}>Save component</button>
                  </div>
                </form>
              </details>
            ))}
          </div>
        </Panel>

        <Panel title="Suppliers">
          <p className="mb-3 text-sm text-smoke">Suppliers get a job sheet by email and WhatsApp when a booking is confirmed, and a notice if it is cancelled.</p>
          <div className="space-y-3">
            {[...data.suppliers, null].map((x) => (
              <details key={x?.id ?? "new"} className="border border-stone p-3">
                <summary className="cursor-pointer text-sm">
                  {x ? `${x.name} · ${x.kind}${x.sample_data ? " · sample" : ""}${x.active ? "" : " · inactive"}` : "Add a supplier"}
                </summary>
                <form action={supplierAction} className="mt-3 grid gap-3 sm:grid-cols-3">
                  <Back />
                  {x ? <input type="hidden" name="id" value={x.id} /> : null}
                  <Field label="City">
                    <Select name="city_id" value={x?.city_id} options={cityOpts} />
                  </Field>
                  <Field label="Name">
                    <input name="name" defaultValue={x?.name} className={inputCls} required />
                  </Field>
                  <Field label="Type">
                    <Select name="kind" value={x?.kind ?? "other"} options={SUPPLIER_KINDS} />
                  </Field>
                  <Field label="Contact name">
                    <input name="contact_name" defaultValue={x?.contact_name ?? ""} className={inputCls} />
                  </Field>
                  <Field label="Phone">
                    <input name="phone" defaultValue={x?.phone ?? ""} className={inputCls} />
                  </Field>
                  <Field label="WhatsApp">
                    <input name="whatsapp" defaultValue={x?.whatsapp ?? ""} className={inputCls} />
                  </Field>
                  <Field label="Email">
                    <input name="email" type="email" defaultValue={x?.email ?? ""} className={inputCls} />
                  </Field>
                  <Field label="GSTIN">
                    <input name="gstin" defaultValue={x?.gstin ?? ""} className={inputCls} />
                  </Field>
                  <label className="flex items-center gap-2 self-end pb-2 text-sm">
                    <input type="checkbox" name="active" defaultChecked={x?.active ?? true} /> Active
                  </label>
                  <div className="sm:col-span-3">
                    <Field label="Notes">
                      <input name="notes" defaultValue={x?.notes ?? ""} className={inputCls} />
                    </Field>
                  </div>
                  <div>
                    <button className={btnCls}>Save supplier</button>
                  </div>
                </form>
              </details>
            ))}
          </div>
        </Panel>
      </div>
    </>
  );
}
