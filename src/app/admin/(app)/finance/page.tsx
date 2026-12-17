import { btnCls, Field, inputCls, PageTitle, Panel } from "@/components/admin/ui";
import { EXPORTS } from "@/lib/stays/admin";
import { requireAdmin } from "@/lib/stays/admin-auth";
import { todayIST } from "@/lib/stays/money";

export default async function Finance() {
  await requireAdmin(["finance"]);
  const today = todayIST();
  const monthStart = `${today.slice(0, 7)}-01`;
  return (
    <>
      <PageTitle>Finance</PageTitle>
      <p className="mb-6 max-w-3xl text-sm text-smoke">
        CSV exports for the accountant and GST returns. Amounts are in rupees. Each download is recorded in the audit log.
      </p>
      <div className="grid gap-6 md:grid-cols-3">
        {Object.entries(EXPORTS).map(([kind, e]) => (
          <Panel key={kind} title={e.title}>
            <form action={`/admin/export/${kind}`} method="get" className="space-y-3">
              <Field label="From">
                <input type="date" name="from" required defaultValue={monthStart} className={inputCls} />
              </Field>
              <Field label="To (included)">
                <input type="date" name="to" required defaultValue={today} className={inputCls} />
              </Field>
              <button className={btnCls}>Download CSV</button>
            </form>
          </Panel>
        ))}
      </div>
    </>
  );
}
