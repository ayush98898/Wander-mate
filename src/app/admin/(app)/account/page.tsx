import { btnCls, Field, Flash, inputCls, PageTitle, Panel } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/stays/admin-auth";

import { changeOwnPassword } from "../../actions";

type Props = { searchParams: Promise<{ ok?: string; err?: string }> };

export default async function Account({ searchParams }: Props) {
  const a = await requireAdmin();
  const sp = await searchParams;
  return (
    <>
      <PageTitle>Your account</PageTitle>
      <Flash ok={sp.ok} err={sp.err} />
      <p className="mb-6 text-sm">
        {a.name} · {a.email} · {a.role}
      </p>
      <Panel title="Change password" className="max-w-md">
        <form action={changeOwnPassword} className="space-y-3">
          <input type="hidden" name="back" value="/admin/account" />
          <Field label="Current password">
            <input name="current" type="password" required autoComplete="current-password" className={inputCls} />
          </Field>
          <Field label="New password" hint="At least 12 characters.">
            <input name="next" type="password" minLength={12} required autoComplete="new-password" className={inputCls} />
          </Field>
          <button className={btnCls}>Change password</button>
        </form>
      </Panel>
      <p className="mt-6 max-w-md text-sm text-smoke">Lost your phone? Ask an owner to reset your two-step sign in; you&apos;ll set it up again next time you sign in.</p>
    </>
  );
}
