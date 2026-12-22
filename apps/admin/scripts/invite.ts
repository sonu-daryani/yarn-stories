// Creates a one-time setup link for an admin account. This is how the first owner
// is created: whoever can run this script has database access, which is the root
// of trust. Later invites are made from the Team page.
//
//   DATABASE_URL=... NEXT_PUBLIC_ADMIN_URL=... npm run invite -- you@example.com OWNER
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { Client } from "pg";

const ROLES = ["OWNER", "ADMIN", "EDITOR", "SUPPORT"];
const [emailArg, roleArg = "OWNER", flag] = process.argv.slice(2);
const email = emailArg?.trim().toLowerCase();
const role = roleArg.toUpperCase();

if (!email || !email.includes("@") || !ROLES.includes(role)) {
  console.error("Usage: npm run invite -- <email> [OWNER|ADMIN|EDITOR|SUPPORT] [--allow-second-owner]");
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}

const base = (process.env.NEXT_PUBLIC_ADMIN_URL || "http://localhost:3000").replace(/\/$/, "");
async function main() {
const db = new Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
try {
  const existing = await db.query("select 1 from admin_users where email = $1", [email]);
  if (existing.rowCount) throw new Error(`${email} already has an account.`);

  if (role === "OWNER" && flag !== "--allow-second-owner") {
    const owners = await db.query("select count(*)::int as n from admin_users where role = 'OWNER' and is_active");
    if (owners.rows[0].n > 0) throw new Error("An active owner already exists. Pass --allow-second-owner to add another.");
  }

  const token = randomBytes(32).toString("base64url");
  await db.query("update admin_invites set expires_at = now() where email = $1 and used_at is null and expires_at > now()", [email]);
  await db.query(
    `insert into admin_invites (id, email, role, token_hash, expires_at)
     values ($1, $2, $3::"AdminRole", $4, now() + interval '48 hours')`,
    [randomUUID(), email, role, createHash("sha256").update(token).digest("hex")],
  );
  await db.query("insert into audit_log (id, action, target_type, diff) values ($1, 'admin.invited', 'admin_invite', $2)", [randomUUID(), JSON.stringify({ email, role, via: "script" })]);

  console.log(`\nSetup link for ${email} (${role}). It works once and expires in 48 hours:\n\n  ${base}/setup/${token}\n`);
} catch (err) {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
} finally {
  await db.end();
}
}

main();
