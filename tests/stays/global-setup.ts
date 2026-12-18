import { execFileSync } from "node:child_process";

/** Rebuild the test database from the migrations and sample seed before the suite. */
export default function setup() {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) throw new Error("Set TEST_DATABASE_URL to an empty Postgres database (it is wiped).");
  execFileSync("node", ["scripts/stays-db.mjs", "reset"], { env: { ...process.env, DATABASE_URL: url }, stdio: "inherit" });
}
