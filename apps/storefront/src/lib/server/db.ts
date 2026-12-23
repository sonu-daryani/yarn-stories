import crypto from "crypto";
import { Pool } from "pg";

export type StoredUser = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  /** Increased on logout to void earlier session cookies. */
  sessionVersion: number;
  createdAt: string;
};

export type StoredOrder = {
  id: string;
  userId: string;
  orderNumber: string;
  date: string;
  status: "Pending" | "Processing" | "Shipped" | "Delivered" | "Cancelled";
  total: number;
  items: number;
};

export type WishlistEntry = { productId: string; addedAt: string };

export type StoredAddress = {
  id: string;
  userId: string;
  name: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  isDefault: boolean;
};

// ---------------------------------------------------------------------------
// Connection. The connection string is the pooled Neon one. DB_SCHEMA lets a
// local test run use its own schema; tables are always written as "schema".table
// because the pooled connection does not accept a per-session search_path.
// ---------------------------------------------------------------------------
const schema = process.env.DB_SCHEMA ?? "public";
if (!/^[a-z_][a-z0-9_]*$/.test(schema)) throw new Error("DB_SCHEMA must be lowercase letters, digits and underscores");
const S = `"${schema}"`;

const globalForPg = globalThis as unknown as { pgPool?: Pool; pgReady?: Promise<void> };

// STOREFRONT_DATABASE_URL (the limited ks_storefront role) wins when set. DATABASE_URL is
// managed by the Vercel Neon integration and cannot be edited there, so it is the fallback.
const connectionString = () => process.env.STOREFRONT_DATABASE_URL || process.env.DATABASE_URL;

function pool(): Pool {
  const url = connectionString();
  if (!url) throw new Error("STOREFRONT_DATABASE_URL or DATABASE_URL must be set");
  globalForPg.pgPool ??= new Pool({ connectionString: url, max: 3 });
  return globalForPg.pgPool;
}

/**
 * Creates the tables the first time they are needed, but only when DB_AUTO_CREATE=1
 * (a throwaway local schema). In production the schema comes from packages/db
 * migrations, and the ks_storefront role is not allowed to run DDL.
 */
function ready(): Promise<void> {
  if (process.env.DB_AUTO_CREATE !== "1") return Promise.resolve();
  globalForPg.pgReady ??= (async () => {
    const db = pool();
    await db.query(`CREATE SCHEMA IF NOT EXISTS ${S}`);
    await db.query(`
      CREATE TABLE IF NOT EXISTS ${S}.users (
        id text PRIMARY KEY, name text NOT NULL, email text NOT NULL UNIQUE, password_hash text NOT NULL,
        session_version integer NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now());
      CREATE TABLE IF NOT EXISTS ${S}.addresses (
        id text PRIMARY KEY, user_id text NOT NULL REFERENCES ${S}.users(id) ON DELETE CASCADE,
        name text NOT NULL, street text NOT NULL, city text NOT NULL, state text NOT NULL, zip text NOT NULL,
        country text NOT NULL DEFAULT 'India', is_default boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now());
      CREATE INDEX IF NOT EXISTS addresses_user_idx ON ${S}.addresses (user_id);
      CREATE TABLE IF NOT EXISTS ${S}.wishlist_items (
        user_id text NOT NULL REFERENCES ${S}.users(id) ON DELETE CASCADE, product_cuid text NOT NULL,
        added_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (user_id, product_cuid));
      CREATE TABLE IF NOT EXISTS ${S}.orders (
        id text PRIMARY KEY, user_id text NOT NULL REFERENCES ${S}.users(id) ON DELETE CASCADE,
        order_number text NOT NULL, placed_at timestamptz NOT NULL DEFAULT now(), status text NOT NULL DEFAULT 'Pending',
        total numeric(12,2) NOT NULL DEFAULT 0, items integer NOT NULL DEFAULT 0);
      CREATE INDEX IF NOT EXISTS orders_user_idx ON ${S}.orders (user_id);
      ALTER TABLE ${S}.orders ALTER COLUMN user_id DROP NOT NULL;
      ALTER TABLE ${S}.orders ADD COLUMN IF NOT EXISTS client_ref text UNIQUE;
      ALTER TABLE ${S}.orders ADD COLUMN IF NOT EXISTS customer jsonb;
      ALTER TABLE ${S}.orders ADD COLUMN IF NOT EXISTS lines jsonb;
      ALTER TABLE ${S}.orders ADD COLUMN IF NOT EXISTS subtotal numeric(12,2) NOT NULL DEFAULT 0;
      ALTER TABLE ${S}.orders ADD COLUMN IF NOT EXISTS delivery_fee numeric(12,2) NOT NULL DEFAULT 0;
      CREATE TABLE IF NOT EXISTS ${S}.login_codes (
        id text PRIMARY KEY, user_id text NOT NULL REFERENCES ${S}.users(id) ON DELETE CASCADE,
        code_hash text NOT NULL, attempts integer NOT NULL DEFAULT 0, expires_at timestamptz NOT NULL,
        used_at timestamptz, created_at timestamptz NOT NULL DEFAULT now());
    `);
  })().catch((error) => {
    globalForPg.pgReady = undefined; // try again on the next request
    throw error;
  });
  return globalForPg.pgReady;
}

async function query<T>(text: string, params: unknown[] = []): Promise<T[]> {
  await ready();
  return (await pool().query(text, params)).rows as T[];
}

/** For the content readers in content.ts, which run their own queries. */
export { query as dbQuery, S as dbSchema };

type UserRow = { id: string; name: string; email: string; password_hash: string; session_version: number; created_at: Date };
const toUser = (r: UserRow): StoredUser => ({
  id: r.id, name: r.name, email: r.email, passwordHash: r.password_hash,
  sessionVersion: r.session_version, createdAt: r.created_at.toISOString(),
});

type AddressRow = { id: string; user_id: string; name: string; street: string; city: string; state: string; zip: string; country: string; is_default: boolean };
const toAddress = (r: AddressRow): StoredAddress => ({
  id: r.id, userId: r.user_id, name: r.name, street: r.street, city: r.city,
  state: r.state, zip: r.zip, country: r.country, isDefault: r.is_default,
});

/** True when a unique constraint rejected the write, for example a repeated email. */
export const isDuplicate = (error: unknown) => (error as { code?: string })?.code === "23505";

// ---- users ----------------------------------------------------------------
export async function findUserByEmail(email: string): Promise<StoredUser | null> {
  const [row] = await query<UserRow>(`SELECT * FROM ${S}.users WHERE email = $1`, [email]);
  return row ? toUser(row) : null;
}

export async function findUserById(id: string): Promise<StoredUser | null> {
  const [row] = await query<UserRow>(`SELECT * FROM ${S}.users WHERE id = $1`, [id]);
  return row ? toUser(row) : null;
}

export async function createUser(user: { name: string; email: string; passwordHash: string }): Promise<StoredUser> {
  const [row] = await query<UserRow>(
    `INSERT INTO ${S}.users (id, name, email, password_hash) VALUES ($1, $2, $3, $4) RETURNING *`,
    [generateId(), user.name, user.email, user.passwordHash]
  );
  return toUser(row);
}

export async function updateUser(id: string, fields: { name?: string; email?: string }): Promise<StoredUser | null> {
  const [row] = await query<UserRow>(
    `UPDATE ${S}.users SET name = COALESCE($2, name), email = COALESCE($3, email) WHERE id = $1 RETURNING *`,
    [id, fields.name ?? null, fields.email ?? null]
  );
  return row ? toUser(row) : null;
}

export async function endSessions(id: string): Promise<void> {
  await query(`UPDATE ${S}.users SET session_version = session_version + 1 WHERE id = $1`, [id]);
}

// ---- addresses ------------------------------------------------------------
export async function listAddresses(userId: string): Promise<StoredAddress[]> {
  return (await query<AddressRow>(`SELECT * FROM ${S}.addresses WHERE user_id = $1 ORDER BY created_at`, [userId])).map(toAddress);
}

export async function createAddress(userId: string, a: Omit<StoredAddress, "id" | "userId">): Promise<StoredAddress> {
  await ready();
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    if (a.isDefault) await client.query(`UPDATE ${S}.addresses SET is_default = false WHERE user_id = $1`, [userId]);
    const { rows } = await client.query(
      `INSERT INTO ${S}.addresses (id, user_id, name, street, city, state, zip, country, is_default)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [generateId(), userId, a.name, a.street, a.city, a.state, a.zip, a.country, a.isDefault]
    );
    await client.query("COMMIT");
    return toAddress(rows[0]);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

/** Changes only the owner's address; returns null when it is not theirs. */
export async function updateAddress(
  id: string,
  userId: string,
  f: Partial<Omit<StoredAddress, "id" | "userId">>
): Promise<StoredAddress | null> {
  await ready();
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    if (f.isDefault) await client.query(`UPDATE ${S}.addresses SET is_default = false WHERE user_id = $1`, [userId]);
    const { rows } = await client.query(
      `UPDATE ${S}.addresses SET name = COALESCE($3, name), street = COALESCE($4, street), city = COALESCE($5, city),
         state = COALESCE($6, state), zip = COALESCE($7, zip), country = COALESCE($8, country), is_default = COALESCE($9, is_default)
       WHERE id = $1 AND user_id = $2 RETURNING *`,
      [id, userId, f.name ?? null, f.street ?? null, f.city ?? null, f.state ?? null, f.zip ?? null, f.country ?? null, f.isDefault ?? null]
    );
    await client.query("COMMIT");
    return rows[0] ? toAddress(rows[0]) : null;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function deleteAddress(id: string, userId: string): Promise<void> {
  await query(`DELETE FROM ${S}.addresses WHERE id = $1 AND user_id = $2`, [id, userId]);
}

// ---- wishlist -------------------------------------------------------------
export async function listWishlist(userId: string): Promise<WishlistEntry[]> {
  const rows = await query<{ product_cuid: string; added_at: Date }>(
    `SELECT product_cuid, added_at FROM ${S}.wishlist_items WHERE user_id = $1 ORDER BY added_at DESC`, [userId]);
  return rows.map((r) => ({ productId: r.product_cuid, addedAt: r.added_at.toISOString() }));
}

export async function addWishlistItem(userId: string, productCuid: string): Promise<void> {
  await query(`INSERT INTO ${S}.wishlist_items (user_id, product_cuid) VALUES ($1, $2) ON CONFLICT DO NOTHING`, [userId, productCuid]);
}

export async function removeWishlistItem(userId: string, productCuid: string): Promise<void> {
  await query(`DELETE FROM ${S}.wishlist_items WHERE user_id = $1 AND product_cuid = $2`, [userId, productCuid]);
}

// ---- orders ---------------------------------------------------------------
export async function listOrders(userId: string): Promise<StoredOrder[]> {
  const rows = await query<{ id: string; user_id: string; order_number: string; placed_at: Date; status: StoredOrder["status"]; total: string; items: number }>(
    `SELECT * FROM ${S}.orders WHERE user_id = $1 ORDER BY placed_at DESC`, [userId]);
  return rows.map((r) => ({
    id: r.id, userId: r.user_id, orderNumber: r.order_number, date: r.placed_at.toISOString(),
    status: r.status, total: Number(r.total), items: r.items,
  }));
}

export type OrderLine = { cuid: string; name: string; unitPrice: number; quantity: number };
export type OrderCustomer = {
  name: string; email: string; phone: string; address: string; city: string; state: string; zip: string;
};

function orderNumber(): string {
  return `YS-${Date.now().toString(36).toUpperCase()}${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
}

/**
 * Saves an order. The same clientRef updates the order while it is still Pending,
 * so going back and forth in checkout does not create duplicates.
 */
export async function saveOrder(o: {
  clientRef: string;
  userId: string | null;
  customer: OrderCustomer;
  lines: OrderLine[];
  subtotal: number;
  deliveryFee: number;
}): Promise<{ orderNumber: string; total: number; created: boolean }> {
  const total = o.subtotal + o.deliveryFee;
  const items = o.lines.reduce((n, l) => n + l.quantity, 0);
  const [updated] = await query<{ order_number: string }>(
    `UPDATE ${S}.orders SET user_id = $2, customer = $3, lines = $4, subtotal = $5, delivery_fee = $6, total = $7, items = $8
     WHERE client_ref = $1 AND status = 'Pending' RETURNING order_number`,
    [o.clientRef, o.userId, JSON.stringify(o.customer), JSON.stringify(o.lines), o.subtotal, o.deliveryFee, total, items]
  );
  if (updated) return { orderNumber: updated.order_number, total, created: false };

  const number = orderNumber();
  const [created] = await query<{ order_number: string }>(
    `INSERT INTO ${S}.orders (id, user_id, order_number, status, total, items, client_ref, customer, lines, subtotal, delivery_fee)
     VALUES ($1,$2,$3,'Pending',$4,$5,$6,$7,$8,$9,$10)
     ON CONFLICT (client_ref) DO NOTHING RETURNING order_number`,
    [generateId(), o.userId, number, total, items, o.clientRef, JSON.stringify(o.customer), JSON.stringify(o.lines), o.subtotal, o.deliveryFee]
  );
  // A reference whose order has moved past Pending is not reused.
  if (!created) throw new Error("Order reference already used");
  return { orderNumber: created.order_number, total, created: true };
}

// ---- passwords ------------------------------------------------------------
/** Salted scrypt: slow to guess, with a different salt for every password. */
export function hashPassword(plain: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  return `scrypt$${salt}$${crypto.scryptSync(plain, salt, 64).toString("hex")}`;
}

export function verifyPassword(plain: string, hash: string): boolean {
  const [scheme, salt, key] = hash.split("$");
  if (scheme !== "scrypt" || !salt || !key) return false;
  const actual = crypto.scryptSync(plain, salt, 64).toString("hex");
  return actual.length === key.length && crypto.timingSafeEqual(Buffer.from(actual), Buffer.from(key));
}

export function generateId(): string {
  return crypto.randomUUID();
}
