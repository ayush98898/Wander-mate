import { btnCls, btnDangerCls, Flash, inputCls, PageTitle, Panel, tableCls, When } from "@/components/admin/ui";
import { findGuests } from "@/lib/stays/admin";
import { can, requireAdmin } from "@/lib/stays/admin-auth";

import { eraseGuestAction } from "../../actions";

type Props = { searchParams: Promise<{ q?: string; ok?: string; err?: string }> };

export default async function Guests({ searchParams }: Props) {
  const a = await requireAdmin(["operations"]);
  const sp = await searchParams;
  const term = (sp.q ?? "").trim();
  const rows = term.length >= 3 ? await findGuests(term) : [];
  const back = `/admin/guests?q=${encodeURIComponent(term)}`;
  return (
    <>
      <PageTitle>Guests</PageTitle>
      <Flash ok={sp.ok} err={sp.err} />
      <p className="mb-6 max-w-3xl text-sm text-smoke">
        For data requests under the DPDP Act. Download gives the guest a copy of everything held about them. Erase removes their personal data once no stay is open; tax invoices keep the name, as GST law requires them to be kept for at least six years.
      </p>
      <form className="mb-6 flex max-w-lg gap-3">
        <input name="q" defaultValue={term} placeholder="Email, name or mobile (3+ characters)" className={inputCls} aria-label="Search guests" />
        <button className={btnCls}>Search</button>
      </form>
      {term.length >= 3 ? (
        <Panel>
          <table className={tableCls}>
            <thead>
              <tr>
                <th>Guest</th>
                <th>Bookings</th>
                <th>Marketing</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((g) => (
                <tr key={g.id}>
                  <td>
                    {g.name}
                    <br />
                    <span className="text-smoke">
                      {g.email} · {g.mobile}
                    </span>
                    {g.erased_at ? (
                      <span className="block text-xs text-smoke">
                        Erased <When at={g.erased_at} />
                      </span>
                    ) : null}
                  </td>
                  <td>{g.bookings}</td>
                  <td>{g.marketing_opt_in ? "Opted in" : "No"}</td>
                  <td className="space-y-2">
                    <a className="underline" href={`/admin/export/guest/${g.id}`}>
                      Download data
                    </a>
                    {can(a, ["owner"]) && !g.erased_at ? (
                      <form action={eraseGuestAction} className="flex gap-2">
                        <input type="hidden" name="id" value={g.id} />
                        <input type="hidden" name="back" value={back} />
                        <input name="confirm" placeholder="Type ERASE" className={`${inputCls} w-32`} aria-label="Type ERASE to confirm" />
                        <button className={btnDangerCls}>Erase</button>
                      </form>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length ? <p className="text-sm text-smoke">No guests match.</p> : null}
        </Panel>
      ) : null}
    </>
  );
}
