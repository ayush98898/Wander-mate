#!/usr/bin/env node
// Curated Stays database tool.
//
//   node scripts/stays-db.mjs migrate        apply db/migrations/*.sql in order (once each)
//   node scripts/stays-db.mjs seed           load db/seed/*.sql (sample Varanasi data)
//   node scripts/stays-db.mjs reset          drop everything, migrate, seed (refuses in production)
//   node scripts/stays-db.mjs build          run before `next build` (see below)
//
// Reads DATABASE_URL (or POSTGRES_URL, as Vercel's Postgres integrations set).
//
// `build` prepares the database during a Vercel deployment, and does nothing elsewhere:
//   preview     with a database: migrate, and load any sample-data file not loaded yet
//   production  with STAYS_ENABLED=1: migrate only (never sample data)

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import pg from "pg";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
// Prefer the direct (unpooled) connection for schema changes where the host offers one.
const url = process.env.DATABASE_URL_UNPOOLED || process.env.POSTGRES_URL_NON_POOLING || process.env.DATABASE_URL || process.env.POSTGRES_URL;
const cmd = process.argv[2];

/** What the build step should do here, if anything. */
function buildPlan() {
  if (process.env.VERCEL !== "1" || !url) return null;
  if (process.env.VERCEL_ENV === "preview" && process.env.STAYS_ENABLED !== "0") return "preview";
  if (process.env.VERCEL_ENV === "production" && process.env.STAYS_ENABLED === "1") return "production";
  return null;
}

if (cmd === "build" && !buildPlan()) {
  console.log("[stays-db] Nothing to prepare for this build.");
  process.exit(0);
}
if (!url) {
  console.error("DATABASE_URL is not set.");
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

const client = new pg.Client(connectionConfig(url));

async function files(dir) {
  return (await readdir(path.join(root, dir))).filter((f) => f.endsWith(".sql")).sort();
}

async function migrate() {
  await client.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
    name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())`);
  const done = new Set((await client.query("SELECT name FROM schema_migrations")).rows.map((r) => r.name));
  for (const f of await files("db/migrations")) {
    if (done.has(f)) continue;
    const sql = await readFile(path.join(root, "db/migrations", f), "utf8");
    await client.query("BEGIN");
    try {
      await client.query(sql);
      await client.query("INSERT INTO schema_migrations (name) VALUES ($1)", [f]);
      await client.query("COMMIT");
      console.log(`applied ${f}`);
    } catch (e) {
      await client.query("ROLLBACK");
      throw new Error(`${f}: ${e.message}`);
    }
  }
}

/** Load each sample-data file once. A file added later reaches databases seeded before it. */
async function seed() {
  await client.query(`CREATE TABLE IF NOT EXISTS schema_seeds (
    name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())`);
  await client.query("ALTER TABLE schema_seeds ENABLE ROW LEVEL SECURITY");
  const done = new Set((await client.query("SELECT name FROM schema_seeds")).rows.map((r) => r.name));
  // Databases seeded before seeds were tracked already hold the first file.
  if (!done.size && (await client.query("SELECT count(*)::int n FROM cities")).rows[0].n > 0) {
    const [first] = await files("db/seed");
    await client.query("INSERT INTO schema_seeds (name) VALUES ($1)", [first]);
    done.add(first);
  }
  for (const f of await files("db/seed")) {
    if (done.has(f)) continue;
    await client.query(await readFile(path.join(root, "db/seed", f), "utf8"));
    await client.query("INSERT INTO schema_seeds (name) VALUES ($1)", [f]);
    console.log(`seeded ${f}`);
  }
}

async function reset() {
  if (process.env.NODE_ENV === "production" || process.env.VERCEL_ENV === "production") {
    throw new Error("reset is disabled in production");
  }
  await client.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
  await migrate();
  await seed();
}

async function build() {
  const plan = buildPlan();
  await migrate();
  if (plan === "preview") await seed();
}

try {
  await client.connect();
  if (cmd === "migrate") await migrate();
  else if (cmd === "build") await build();
  else if (cmd === "seed") await seed();
  else if (cmd === "reset") await reset();
  else {
    console.error("usage: stays-db.mjs migrate|seed|reset|build");
    process.exitCode = 1;
  }
} catch (e) {
  console.error(`[stays-db] ${e.message}`);
  if (e.code === "28P01") console.error("[stays-db] The database rejected the password in DATABASE_URL / POSTGRES_URL.");
  // A preview still deploys the rest of the site if its database is unreachable.
  process.exitCode = cmd === "build" && buildPlan() === "preview" ? 0 : 1;
} finally {
  await client.end().catch(() => {});
}
