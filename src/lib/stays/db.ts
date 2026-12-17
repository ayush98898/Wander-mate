import pg from "pg";

import { databaseUrl } from "./env";

// Dates come back as plain 'YYYY-MM-DD' strings, never shifted by the server's time zone.
pg.types.setTypeParser(1082, (v: string) => v);
// bigint (money in paise) as number: safe up to ₹90 lakh crore.
pg.types.setTypeParser(20, (v: string) => Number(v));
pg.types.setTypeParser(1700, (v: string) => Number(v));

export type Db = pg.Pool | pg.PoolClient;
export type Tx = pg.PoolClient;

const g = globalThis as unknown as { __staysPool?: pg.Pool };

export function pool(): pg.Pool {
  if (!g.__staysPool) {
    const url = databaseUrl();
    if (!url) throw new Error("DATABASE_URL is not set");
    g.__staysPool = new pg.Pool({
      connectionString: url,
      max: Number(process.env.DATABASE_POOL_MAX ?? 5),
      ssl: /sslmode=require|supabase|neon/.test(url) ? { rejectUnauthorized: false } : undefined,
    });
  }
  return g.__staysPool;
}

/** For tests: use a specific pool. */
export function setPool(p: pg.Pool) {
  g.__staysPool = p;
}

export async function q<T extends pg.QueryResultRow = pg.QueryResultRow>(
  sql: string,
  params: unknown[] = [],
  db: Db = pool(),
): Promise<T[]> {
  return (await db.query<T>(sql, params)).rows;
}

export async function one<T extends pg.QueryResultRow = pg.QueryResultRow>(
  sql: string,
  params: unknown[] = [],
  db: Db = pool(),
): Promise<T | undefined> {
  return (await db.query<T>(sql, params)).rows[0];
}

/** Run `fn` in a transaction. Retries on serialization failures and deadlocks. */
export async function tx<T>(fn: (t: Tx) => Promise<T>, attempts = 3): Promise<T> {
  for (let i = 1; ; i++) {
    const client = await pool().connect();
    try {
      await client.query("BEGIN");
      const out = await fn(client);
      await client.query("COMMIT");
      return out;
    } catch (e) {
      await client.query("ROLLBACK").catch(() => {});
      const code = (e as { code?: string }).code;
      if ((code === "40001" || code === "40P01") && i < attempts) continue;
      throw e;
    } finally {
      client.release();
    }
  }
}
