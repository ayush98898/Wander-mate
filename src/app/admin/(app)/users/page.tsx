import { btnCls, btnLineCls, Field, Flash, inputCls, PageTitle, Panel, tableCls, When } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/stays/admin-auth";
import { q } from "@/lib/stays/db";

import { createUser, updateUser } from "../../actions";

type Props = { searchParams: Promise<{ ok?: string; err?: string }> };

const ROLES = [
  ["operations", "Operations: bookings, rooms and rates, guests, complaints"],
  ["finance", "Finance: bookings, refunds, exports, audit log"],
  ["content", "Content: publish or pause listings"],
  ["owner", "Owner: everything, including staff and data erasure"],
];

export default async function Users({ searchParams }: Props) {
  const me = await requireAdmin(["owner"]);
  const sp = await searchParams;
  const users = await q<{ id: string; email: string; name: string; role: string; active: boolean; totp_enabled: boolean; locked: boolean; last_login_at: string | null }>(
    `SELECT id, email, name, role, active, totp_enabled, coalesce(locked_until > now(), false) locked, last_login_at FROM admin_users ORDER BY active DESC, name`,
  );
  const hidden = (id: string) => (
    <>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="back" value="/admin/users" />
    </>
  );
  return (
    <>
      <PageTitle>Staff</PageTitle>
      <Flash ok={sp.ok} err={sp.err} />
      <Panel>
        <div className="overflow-x-auto">
          <table className={tableCls}>
            <thead>
              <tr>
                <th>Person</th>
                <th>Role</th>
                <th>Two-step</th>
                <th>Last sign in</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className={u.active ? "" : "text-smoke"}>
                  <td>
                    {u.name}
                    <br />
                    <span className="text-smoke">{u.email}</span>
                    {!u.active ? <span className="block text-xs">Deactivated</span> : null}
                    {u.locked ? <span className="block text-xs text-red-800">Locked after wrong attempts</span> : null}
                  </td>
                  <td>
                    {u.id === me.id ? (
                      u.role
                    ) : (
                      <form action={updateUser} className="flex gap-2">
                        {hidden(u.id)}
                        <input type="hidden" name="op" value="role" />
                        <select name="role" defaultValue={u.role} className={`${inputCls} w-32`} aria-label="Role">
                          {ROLES.map(([r]) => (
                            <option key={r}>{r}</option>
                          ))}
                        </select>
                        <button className={btnLineCls}>Save</button>
                      </form>
                    )}
                  </td>
                  <td>{u.totp_enabled ? "On" : "Not set up yet"}</td>
                  <td>
                    <When at={u.last_login_at} />
                  </td>
                  <td className="space-y-2">
                    {u.totp_enabled ? (
                      <form action={updateUser}>
                        {hidden(u.id)}
                        <input type="hidden" name="op" value="reset_2fa" />
                        <button className="text-sm underline">Reset two-step (lost phone)</button>
                      </form>
                    ) : null}
                    {u.id !== me.id ? (
                      <form action={updateUser}>
                        {hidden(u.id)}
                        <input type="hidden" name="op" value={u.active ? "deactivate" : "activate"} />
                        <button className="text-sm underline">{u.active ? "Deactivate" : u.locked ? "Unlock and reactivate" : "Reactivate"}</button>
                      </form>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="Add a staff member" className="mt-6 max-w-xl">
        <form action={createUser} className="space-y-3">
          <input type="hidden" name="back" value="/admin/users" />
          <Field label="Name">
            <input name="name" required className={inputCls} />
          </Field>
          <Field label="Email">
            <input name="email" type="email" required className={inputCls} />
          </Field>
          <Field label="Role">
            <select name="role" className={inputCls} defaultValue="operations">
              {ROLES.map(([r, label]) => (
                <option key={r} value={r}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="First password" hint="At least 12 characters. Give it to them in person or by phone, not by email. They can change it after signing in.">
            <input name="password" type="password" minLength={12} required autoComplete="new-password" className={inputCls} />
          </Field>
          <button className={btnCls}>Add</button>
        </form>
      </Panel>
    </>
  );
}
