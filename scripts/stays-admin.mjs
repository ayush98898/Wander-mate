#!/usr/bin/env node
/*
 * Create the first owner account for the Curated Stays admin.
 *
 *   DATABASE_URL=... node scripts/stays-admin.mjs create-owner you@example.com "Your Name"
 *
 * Reads the same variables as the app (DATABASE_URL, or the POSTGRES_URL*
 * set by Vercel's Supabase or Neon integration), so `vercel env pull` and
 * `node --env-file=.env.local` are enough.
 *
 * Prints a one-time password. Sign in at /admin/login, set up the
 * authenticator app, then change the password under Your account.
 */
import { randomBytes, scryptSync } from "node:crypto";

import pg from "pg";

const [cmd, email, ...nameParts] = process.argv.slice(2);
const name = nameParts.join(" ").trim();
if (cmd !== "create-owner" || !email || !name) {
  console.error('Usage: node scripts/stays-admin.mjs create-owner <email> "<name>"');
  process.exit(1);
}
const url = process.env.DATABASE_URL_UNPOOLED || process.env.POSTGRES_URL_NON_POOLING || process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!url) {
  console.error("Set DATABASE_URL (or POSTGRES_URL) first.");
  process.exit(1);
}

/** Same rules as connectionConfig() in src/lib/stays/env.ts. */
function connectionConfig(u) {
  let parsed;
  try {
    parsed = new URL(u);
  } catch {
    return { connectionString: u };
  }
  const mode = parsed.searchParams.get("sslmode");
  const hosted = /supabase\.(com|co)$|neon\.tech$/.test(parsed.hostname);
  if (mode === "disable" || mode === "verify-full" || (!mode && !hosted)) return { connectionString: u };
  parsed.searchParams.delete("sslmode");
  const ca = process.env.DATABASE_CA_CERT;
  return { connectionString: parsed.toString(), ssl: ca ? { rejectUnauthorized: true, ca } : { rejectUnauthorized: false } };
}

// Same format as hashPassword() in src/lib/stays/admin-auth.ts.
const password = randomBytes(15).toString("base64url");
const salt = randomBytes(16);
const hash = scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
const stored = `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;

const client = new pg.Client(connectionConfig(url));
await client.connect();
try {
  const r = await client.query(
    `INSERT INTO admin_users (email, name, role, password_hash) VALUES (lower($1), $2, 'owner', $3)
     ON CONFLICT (email) DO NOTHING RETURNING id`,
    [email, name, stored],
  );
  if (!r.rowCount) {
    console.error("An admin with that email already exists.");
    process.exitCode = 1;
  } else {
    await client.query(`INSERT INTO audit_log (actor_type, action, entity, entity_id, after) VALUES ('system', 'admin_created', 'admin_user', $1, $2)`, [
      r.rows[0].id,
      JSON.stringify({ email: email.toLowerCase(), name, role: "owner", via: "scripts/stays-admin.mjs" }),
    ]);
    console.log(`Owner created: ${email}`);
    console.log(`One-time password: ${password}`);
    console.log("Sign in at /admin/login, set up two-step sign in, then change this password.");
  }
} finally {
  await client.end();
}
