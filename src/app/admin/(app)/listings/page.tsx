import { btnLineCls, Flash, inputCls, PageTitle, Panel, Status, tableCls } from "@/components/admin/ui";
import { packagesForAdmin, propertiesForAdmin } from "@/lib/stays/admin";
import { can, requireAdmin } from "@/lib/stays/admin-auth";
import { pct } from "@/lib/stays/money";

import { listingStatusAction, propertyContactsAction } from "../../actions";

type Props = { searchParams: Promise<{ ok?: string; err?: string }> };

function StatusForm({ kind, id, status }: { kind: "property" | "package"; id: string; status: string }) {
  return (
    <form action={listingStatusAction} className="flex gap-2">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="back" value="/admin/listings" />
      <select name="status" defaultValue={status} className={`${inputCls} w-28`} aria-label="Status">
        <option value="draft">Draft</option>
        <option value="active">Live</option>
        <option value="paused">Paused</option>
      </select>
      <button className={btnLineCls}>Save</button>
    </form>
  );
}

export default async function Listings({ searchParams }: Props) {
  const a = await requireAdmin(["operations", "content"]);
  const sp = await searchParams;
  const [props, packs] = await Promise.all([propertiesForAdmin(), packagesForAdmin()]);
  const ops = can(a, ["operations"]);
  return (
    <>
      <PageTitle>Listings</PageTitle>
      <Flash ok={sp.ok} err={sp.err} />
      <p className="mb-6 max-w-3xl text-sm text-smoke">
        Only live listings appear to guests. Sample listings never take real bookings in production. Descriptions, photos, rooms and rate plans are loaded from the content files for now (see docs/curated-stays).
      </p>
      <Panel title="Stays">
        <div className="overflow-x-auto">
          <table className={tableCls}>
            <thead>
              <tr>
                <th>Property</th>
                <th>Contract</th>
                <th>Status</th>
                {ops ? <th>Hotel contact for alerts</th> : null}
              </tr>
            </thead>
            <tbody>
              {props.map((p) => (
                <tr key={p.id}>
                  <td>
                    {p.name}
                    <br />
                    <span className="text-smoke">
                      {p.city}
                      {p.sample_data ? " · sample" : ""}
                      {p.sponsored ? " · sponsored" : ""}
                    </span>
                  </td>
                  <td>
                    {p.contract_model}
                    {p.commission_bps !== null ? ` ${pct(p.commission_bps)}` : ""}
                    <br />
                    <span className="text-smoke">invoices: {p.invoice_flow}</span>
                    {!p.gstin ? <span className="block text-xs text-amber-800">No hotel GSTIN</span> : null}
                  </td>
                  <td>
                    <Status s={p.status} />
                    <div className="mt-2">
                      <StatusForm kind="property" id={p.id} status={p.status} />
                    </div>
                  </td>
                  {ops ? (
                    <td>
                      <form action={propertyContactsAction} className="grid gap-2">
                        <input type="hidden" name="id" value={p.id} />
                        <input type="hidden" name="back" value="/admin/listings" />
                        <input name="hotel_email" type="email" defaultValue={p.hotel_email ?? ""} placeholder="Email" className={inputCls} aria-label="Hotel email" />
                        <input name="hotel_whatsapp" defaultValue={p.hotel_whatsapp ?? ""} placeholder="WhatsApp" className={inputCls} aria-label="Hotel WhatsApp" />
                        <label className="flex items-center gap-2 text-xs">
                          <input type="checkbox" name="sponsored" defaultChecked={p.sponsored} /> Paid placement (shown as &ldquo;Sponsored&rdquo;)
                        </label>
                        <button className={btnLineCls}>Save</button>
                      </form>
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <Panel title="Packages" className="mt-6">
        <table className={tableCls}>
          <tbody>
            {packs.map((p) => (
              <tr key={p.id}>
                <td>
                  {p.name}
                  <br />
                  <span className="text-smoke">{p.city}</span>
                </td>
                <td>
                  <Status s={p.status} />
                </td>
                <td>
                  <StatusForm kind="package" id={p.id} status={p.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </>
  );
}
