import { execFileSync } from "node:child_process";

/** Rebuild the test database from the migrations and sample seed before the suite. */
export default function setup() {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) throw new Error("Set TEST_DATABASE_URL to an empty Postgres database (it is wiped).");
  const env = { ...process.env, DATABASE_URL: url };
  execFileSync("node", ["scripts/stays-db.mjs", "reset"], { env, stdio: "inherit" });
  // Seed 011 pauses the sample hotels on preview sites; the tests use them as fixtures.
  execFileSync(
    "node",
    ["-e", `const { Client } = require("pg"); const c = new Client({ connectionString: process.env.DATABASE_URL });
      c.connect().then(() => c.query("UPDATE properties SET status = 'active' WHERE sample_data = true")).then(() => c.end());`],
    { env, stdio: "inherit" },
  );
}
