import { redirect } from "next/navigation";
import { connection } from "next/server";
import QRCode from "qrcode";

import { btnCls, Field, Flash, inputCls } from "@/components/admin/ui";
import { currentSession, ensureTotpSecret, otpauthUrl } from "@/lib/stays/admin-auth";

import { logout, verifySecondFactor } from "../actions";

type Props = { searchParams: Promise<{ err?: string }> };

export default async function SecondFactor({ searchParams }: Props) {
  await connection();
  const s = await currentSession();
  if (!s) redirect("/admin/login");
  if (s.mfa_passed) redirect("/admin");
  const { err } = await searchParams;
  const secret = s.totp_enabled ? null : await ensureTotpSecret(s.id);
  const qr = secret ? await QRCode.toString(otpauthUrl(secret, s.email), { type: "svg", margin: 1, width: 200 }) : null;

  return (
    <main className="wrap max-w-md py-14">
      <p className="label text-smoke">Signed in as {s.email}</p>
      <h1 className="display mt-3 mb-8 text-4xl">{secret ? "Set up two-step sign in" : "Enter your code"}</h1>
      <Flash err={err} />
      {secret ? (
        <div className="mb-8 space-y-4 text-sm">
          <p>Two-step sign in is required for every staff account. Scan this with an authenticator app (Google Authenticator, Microsoft Authenticator, 1Password and similar), then type the six-digit code it shows.</p>
          {/* The SVG comes from the qrcode library, built from our own secret: no user input reaches it. */}
          <div className="w-[200px] bg-white" aria-label="QR code for your authenticator app" role="img" dangerouslySetInnerHTML={{ __html: qr! }} />
          <p>
            Can&apos;t scan? Enter this setup key: <code className="break-all bg-paper px-1.5 py-0.5 font-mono">{secret.match(/.{1,4}/g)!.join(" ")}</code>
          </p>
        </div>
      ) : null}
      <form action={verifySecondFactor} className="space-y-4">
        <Field label="Six-digit code">
          <input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} required autoFocus className={`${inputCls} font-mono text-lg tracking-widest`} />
        </Field>
        <button className={`${btnCls} w-full`}>Sign in</button>
      </form>
      <form action={logout} className="mt-6">
        <button className="text-sm text-smoke underline">Use a different account</button>
      </form>
    </main>
  );
}
