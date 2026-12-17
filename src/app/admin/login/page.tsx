import { redirect } from "next/navigation";
import { connection } from "next/server";

import { btnCls, Field, Flash, inputCls } from "@/components/admin/ui";
import { currentSession } from "@/lib/stays/admin-auth";

import { login } from "../actions";

type Props = { searchParams: Promise<{ err?: string; ok?: string }> };

export default async function Login({ searchParams }: Props) {
  await connection();
  const s = await currentSession();
  if (s?.mfa_passed) redirect("/admin");
  const { err, ok } = await searchParams;
  return (
    <main className="wrap max-w-md py-14">
      <p className="label text-smoke">WanderMate Curated Stays</p>
      <h1 className="display mt-3 mb-8 text-4xl">Staff sign in</h1>
      <Flash err={err} ok={ok} />
      <form action={login} className="space-y-4">
        <Field label="Email">
          <input name="email" type="email" autoComplete="username" required className={inputCls} />
        </Field>
        <Field label="Password">
          <input name="password" type="password" autoComplete="current-password" required className={inputCls} />
        </Field>
        <button className={`${btnCls} w-full`}>Continue</button>
      </form>
      <p className="mt-6 text-xs text-smoke">Next you&apos;ll be asked for a code from your authenticator app. After five wrong attempts the account locks for 15 minutes.</p>
    </main>
  );
}
