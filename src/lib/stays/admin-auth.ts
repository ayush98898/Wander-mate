/*
 * Admin sign-in: password (scrypt) plus a mandatory authenticator-app code
 * (TOTP, RFC 6238). Sessions are random tokens stored hashed, in an HTTP-only,
 * Secure, SameSite=Strict cookie. TOTP secrets are encrypted at rest.
 */

import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { one, q } from "./db";
import { previewSecret } from "./env";

export type Role = "owner" | "operations" | "finance" | "content";
export type Admin = { id: string; email: string; name: string; role: Role };

// ---------------------------------------------------------------- passwords

export function hashPassword(password: string) {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export function verifyPassword(password: string, stored: string) {
  const [kind, salt, hash] = stored.split("$");
  if (kind !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "base64");
  const got = scryptSync(password, Buffer.from(salt, "base64"), expected.length, { N: 16384, r: 8, p: 1 });
  return timingSafeEqual(expected, got);
}

// ---------------------------------------------------------------- TOTP

const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
export function newTotpSecret() {
  const bytes = randomBytes(20);
  let bits = "";
  for (const b of bytes) bits += b.toString(2).padStart(8, "0");
  let out = "";
  for (let i = 0; i + 5 <= bits.length; i += 5) out += B32[parseInt(bits.slice(i, i + 5), 2)];
  return out;
}

function b32decode(s: string) {
  let bits = "";
  for (const c of s.replace(/=+$/, "").toUpperCase()) {
    const v = B32.indexOf(c);
    if (v < 0) throw new Error("bad base32");
    bits += v.toString(2).padStart(5, "0");
  }
  const out = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) out.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(out);
}

export function totp(secret: string, at = Date.now(), step = 30) {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(at / 1000 / step)));
  const h = createHmac("sha1", b32decode(secret)).update(counter).digest();
  const o = h[h.length - 1] & 0xf;
  const code = (h.readUInt32BE(o) & 0x7fffffff) % 1_000_000;
  return String(code).padStart(6, "0");
}

export function verifyTotp(secret: string, code: string, at = Date.now()) {
  const c = code.replace(/\s/g, "");
  if (!/^\d{6}$/.test(c)) return false;
  return [-1, 0, 1].some((w) => totp(secret, at + w * 30_000) === c);
}

export const otpauthUrl = (secret: string, email: string) =>
  `otpauth://totp/${encodeURIComponent(`WanderMate Stays:${email}`)}?secret=${secret}&issuer=${encodeURIComponent("WanderMate Stays")}`;

// ---------------------------------------------------------------- encryption at rest

function key() {
  const k = process.env.STAYS_ENCRYPTION_KEY || previewSecret("encryption");
  if (!k) {
    if (process.env.NODE_ENV === "production") throw new Error("STAYS_ENCRYPTION_KEY must be set");
    return createHash("sha256").update("dev-only-encryption-key").digest();
  }
  return createHash("sha256").update(k).digest();
}

export function encrypt(text: string) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([c.update(text, "utf8"), c.final()]);
  return `${iv.toString("base64")}.${c.getAuthTag().toString("base64")}.${enc.toString("base64")}`;
}

export function decrypt(blob: string) {
  const [iv, tag, enc] = blob.split(".").map((x) => Buffer.from(x, "base64"));
  const d = createDecipheriv("aes-256-gcm", key(), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(enc), d.final()]).toString("utf8");
}

/** First sign-in: give the user a secret to add to their authenticator app. */
export async function ensureTotpSecret(userId: string) {
  const u = await one<{ totp_secret_enc: string | null; totp_enabled: boolean }>(`SELECT totp_secret_enc, totp_enabled FROM admin_users WHERE id = $1`, [userId]);
  if (!u || u.totp_enabled) return null;
  if (u.totp_secret_enc) return decrypt(u.totp_secret_enc);
  const secret = newTotpSecret();
  await q(`UPDATE admin_users SET totp_secret_enc = $2 WHERE id = $1 AND totp_secret_enc IS NULL`, [userId, encrypt(secret)]);
  const again = await one<{ totp_secret_enc: string }>(`SELECT totp_secret_enc FROM admin_users WHERE id = $1`, [userId]);
  return decrypt(again!.totp_secret_enc);
}

// ---------------------------------------------------------------- sessions

const COOKIE = "wm_admin";
const sha = (s: string) => createHash("sha256").update(s).digest("hex");

export async function startSession(userId: string, mfaPassed: boolean, ip: string | null, ua: string | null) {
  const token = randomBytes(32).toString("base64url");
  const hours = mfaPassed ? 12 : 0.25;
  await q(`INSERT INTO admin_sessions (token_hash, user_id, mfa_passed, expires_at, ip, user_agent) VALUES ($1,$2,$3, now() + make_interval(mins => $4), $5, $6)`, [
    sha(token),
    userId,
    mfaPassed,
    Math.round(hours * 60),
    ip,
    ua,
  ]);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: Math.round(hours * 3600),
  });
}

export async function endSession() {
  const jar = await cookies();
  const t = jar.get(COOKIE)?.value;
  if (t) await q(`DELETE FROM admin_sessions WHERE token_hash = $1`, [sha(t)]);
  jar.delete(COOKIE);
}

/** The session, whether or not the second factor is done yet. */
export async function currentSession() {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  return one<Admin & { mfa_passed: boolean; totp_enabled: boolean; token_hash: string }>(
    `SELECT u.id, u.email, u.name, u.role, s.mfa_passed, u.totp_enabled, s.token_hash
       FROM admin_sessions s JOIN admin_users u ON u.id = s.user_id
      WHERE s.token_hash = $1 AND s.expires_at > now() AND u.active`,
    [sha(t)],
  );
}

/** A fully signed-in admin with one of `roles` (owners always pass), or a redirect. */
export async function requireAdmin(roles: Role[] = []): Promise<Admin> {
  const s = await currentSession();
  if (!s || !s.mfa_passed) redirect("/admin/login");
  if (roles.length && s.role !== "owner" && !roles.includes(s.role)) redirect("/admin?denied=1");
  return { id: s.id, email: s.email, name: s.name, role: s.role };
}

export const can = (a: Admin, roles: Role[]) => a.role === "owner" || roles.includes(a.role);
