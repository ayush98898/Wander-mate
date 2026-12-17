#!/usr/bin/env node
// Curated Stays database tool.
//
//   node scripts/stays-db.mjs migrate        apply db/migrations/*.sql in order (once each)
//   node scripts/stays-db.mjs seed           load db/seed/*.sql (sample Varanasi data)
//   node scripts/stays-db.mjs reset          drop everything, migrate, seed (refuses in production)
//
// Reads DATABASE_URL.

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import pg from "pg";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}

const client = new pg.Client({ connectionString: url });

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

async function seed() {
  for (const f of await files("db/seed")) {
    await client.query(await readFile(path.join(root, "db/seed", f), "utf8"));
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

const cmd = process.argv[2];
await client.connect();
try {
  if (cmd === "migrate") await migrate();
  else if (cmd === "seed") await seed();
  else if (cmd === "reset") await reset();
  else {
    console.error("usage: stays-db.mjs migrate|seed|reset");
    process.exitCode = 1;
  }
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
