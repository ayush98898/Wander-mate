/*
 * Where Curated Stays is running, and what that allows.
 *
 * A Vercel preview deployment with a database attached sets itself up: the
 * section is on, sample hotels can be booked and payments are simulated
 * (unless Razorpay keys are set). Production never gets any of that: it
 * needs STAYS_ENABLED=1 and real secrets, as before.
 */

import { createHash } from "node:crypto";

/** Vercel's Postgres integrations (Neon, Supabase) set one of these. */
export const databaseUrl = () => process.env.DATABASE_URL || process.env.POSTGRES_URL || "";

/**
 * Connection settings for a database URL. Hosted Postgres (Supabase, Neon)
 * puts `sslmode=require` in its URLs, which `pg` reads as full certificate
 * checking; Supabase signs with its own CA, so that fails. Here: with
 * DATABASE_CA_CERT set (the provider's root certificate, PEM), the server is
 * verified against it; otherwise the connection is encrypted without
 * verification. URLs without sslmode on other hosts (local) are left alone.
 * Keep in step with sslConfig() in scripts/stays-db.mjs.
 */
export function connectionConfig(url: string): { connectionString: string; ssl?: { rejectUnauthorized: boolean; ca?: string } } {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return { connectionString: url };
  }
  const mode = parsed.searchParams.get("sslmode");
  const hosted = /supabase\.(com|co)$|neon\.tech$/.test(parsed.hostname);
  if (mode === "disable" || mode === "verify-full" || (!mode && !hosted)) return { connectionString: url };
  parsed.searchParams.delete("sslmode");
  const ca = process.env.DATABASE_CA_CERT;
  return {
    connectionString: parsed.toString(),
    ssl: ca ? { rejectUnauthorized: true, ca } : { rejectUnauthorized: false },
  };
}

export const isVercelPreview = () => process.env.VERCEL_ENV === "preview";

/** A preview deployment that can run Curated Stays: it has a database, and nobody switched it off. */
export const isSelfServePreview = () => isVercelPreview() && databaseUrl() !== "" && process.env.STAYS_ENABLED !== "0";

/**
 * A secret for a preview deployment that has none set: derived from the
 * database URL (itself a secret in Vercel), so it is stable across the
 * preview's instances and never in the code. Null anywhere else.
 */
export function previewSecret(purpose: string): string | null {
  if (!isSelfServePreview()) return null;
  return createHash("sha256").update(`wm-stays-preview:${purpose}:${databaseUrl()}`).digest("hex");
}
