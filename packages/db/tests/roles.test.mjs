// Applies every migration to an in-memory Postgres (PGlite) and checks what each
// app role can and cannot do. Migrations are read from disk in order, so a new
// migration is covered as soon as it exists. A table added without grants shows
// up here when a case for it is added.
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";

const migrationsDir = fileURLToPath(new URL("../prisma/migrations/", import.meta.url));
const db = new PGlite();

before(async () => {
  const names = readdirSync(migrationsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort((a, b) => parseInt(a) - parseInt(b));
  for (const name of names) {
    await db.exec(readFileSync(`${migrationsDir}${name}/migration.sql`, "utf8"));
  }
  // updated_at has no database default: Prisma fills it in from the client.
  await db.exec(`
    insert into users(id, name, email, password_hash) values ('u1', 'A', 'a@x.io', 'h');
    insert into admin_users(id, email, name, password_hash, updated_at) values ('a1', 'o@x.io', 'O', 'h', now());
    insert into audit_log(id, action) values ('l1', 'seed');
    insert into orders(id, user_id, order_number, total, items, client_ref) values ('o0', 'u1', 'KS-0', 5, 1, 'c0');
  `);
});

async function run(role, sql) {
  await db.exec(`set role ${role}`);
  try {
    await db.query(sql);
    return { ok: true };
  } catch (err) {
    return { ok: false, message: err.message };
  } finally {
    await db.exec("reset role");
  }
}

const S = "ks_storefront";
const A = "ks_admin";

const allowed = [
  [S, "select * from users where email = 'a@x.io'"],
  [S, "insert into users(id, name, email, password_hash) values ('u2', 'B', 'b@x.io', 'h')"],
  [S, "update users set name = 'Z', session_version = session_version + 1 where id = 'u1'"],
  [S, "insert into orders(id, user_id, order_number, status, total, items, client_ref) values ('o1', 'u1', 'KS-1', 'Pending', 10, 1, 'c1')"],
  [S, "update orders set total = 12, items = 2 where id = 'o1'"],
  [S, "select * from addresses"],
  [S, "delete from wishlist_items where user_id = 'u1'"],
  [A, "select id, name, email, created_at from users"],
  [A, "select * from orders"],
  [A, "update orders set payment_status = 'PAID', paid_at = now(), status = 'Processing' where id = 'o0'"],
  [A, "insert into banners(id, title, updated_at) values ('b1', 'Hi', now())"],
  [A, "insert into products(id, slug, name, price_minor, updated_at) values ('p1', 'daisy', 'Daisy', 34900, now())"],
  [A, "update products set deleted_at = now() where id = 'p1'"],
  [A, "insert into coupons(id, code, discount_type, discount_value) values ('c1', 'WELCOME10', 'PERCENT', 10)"],
  [S, "select id, slug, price_minor from products where status = 'PUBLISHED' and deleted_at is null"],
  [A, "insert into audit_log(id, action) values ('l2', 'login')"],
  [A, "select * from audit_log"],
  [S, "insert into login_codes(id, user_id, code_hash, expires_at) values ('lc1', 'u1', 'hash', now() + interval '10 minutes')"],
  [S, "update login_codes set attempts = attempts + 1, used_at = now() where id = 'lc1'"],
  [S, "select user_id, code_hash from login_codes where id = 'lc1'"],
  [S, "delete from login_codes where created_at < now() - interval '1 day'"],
];

const denied = [
  // The shop only reads content. Every content table is written from the admin portal.
  ...["products", "categories", "banners", "reels", "media_assets", "pages", "posts", "coupons"].flatMap((t) => [
    [S, `insert into ${t} default values`],
    [S, `delete from ${t}`],
  ]),
  [S, "update products set price_minor = 1"],
  [S, "update categories set name = 'x'"],
  [S, "update banners set title = 'x'"],
  [S, "update reels set caption = 'x'"],
  [S, "update orders set payment_status = 'PAID' where id = 'o0'"],
  [S, "update orders set status = 'Delivered' where id = 'o0'"],
  [S, "delete from orders"],
  [S, "select * from admin_users"],
  [S, "select * from audit_log"],
  [S, "select * from crm_notes"],
  [S, "update banners set title = 'x'"],
  [S, "insert into products(id, slug, name, price_minor, updated_at) values ('p2', 'x', 'X', 1, now())"],
  [S, "update products set price_minor = 1"],
  [A, "delete from products"],
  [A, "delete from coupons"],
  [S, "create table x(a int)"],
  [A, "select * from users"],
  [A, "select password_hash from users"],
  [A, "select session_version from users"],
  [A, "update users set name = 'x'"],
  [A, "update orders set total = 1"],
  [A, "delete from orders"],
  [A, "update audit_log set action = 'x'"],
  [A, "delete from audit_log"],
  [A, "truncate audit_log"],
  [A, "delete from admin_users"],
  [A, "drop table banners"],
  [A, "create table x(a int)"],
  // A code can be counted and marked used, but its hash and expiry cannot be rewritten.
  [S, "update login_codes set code_hash = 'x' where id = 'lc1'"],
  [S, "update login_codes set expires_at = now() + interval '1 year' where id = 'lc1'"],
  [A, "select * from login_codes"],
];

for (const [role, sql] of allowed) {
  test(`${role} can: ${sql}`, async () => {
    const r = await run(role, sql);
    assert.ok(r.ok, r.message);
  });
}

for (const [role, sql] of denied) {
  test(`${role} cannot: ${sql}`, async () => {
    const r = await run(role, sql);
    assert.equal(r.ok, false, "statement was allowed");
    assert.match(r.message, /permission denied|must be owner/i);
  });
}
