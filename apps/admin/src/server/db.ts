import "server-only";
import { Pool, type PoolClient, type QueryResultRow } from "pg";
import { config } from "./config";

// Rows are written with plain SQL. Prisma fills in ids and updated_at on the client
// side, so there are no database defaults for them: every insert here sets both.
const holder = globalThis as unknown as { __ksAdminPool?: Pool };

function pool(): Pool {
  const cfg = config();
  if (!cfg) throw new Error("Admin portal is not configured");
  holder.__ksAdminPool ??= new Pool({ connectionString: cfg.databaseUrl, max: 5, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 8_000 });
  return holder.__ksAdminPool;
}

export async function q<T extends QueryResultRow = QueryResultRow>(text: string, params: unknown[] = []): Promise<T[]> {
  return (await pool().query<T>(text, params)).rows;
}

export async function exec(text: string, params: unknown[] = []): Promise<number> {
  return (await pool().query(text, params)).rowCount ?? 0;
}

export async function tx<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool().connect();
  try {
    await client.query("begin");
    const result = await fn(client);
    await client.query("commit");
    return result;
  } catch (err) {
    await client.query("rollback").catch(() => undefined);
    throw err;
  } finally {
    client.release();
  }
}
