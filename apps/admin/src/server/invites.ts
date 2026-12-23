import "server-only";
import { randomUUID } from "node:crypto";
import { adminUrl } from "./config";
import { randomToken, sha256Hex } from "./crypto";
import { q } from "./db";

export const INVITE_HOURS = 48;

export type InviteRow = { id: string; email: string; role: string };

export async function findInvite(token: string): Promise<InviteRow | null> {
  const [row] = await q<InviteRow>(
    "select id, email, role from admin_invites where token_hash = $1 and used_at is null and expires_at > now()",
    [sha256Hex(token)],
  );
  return row ?? null;
}

// Returns the link once. Only the hash of the token is stored.
export async function createInvite(email: string, role: string, createdById: string | null): Promise<string> {
  const token = randomToken(32);
  // A newer invite replaces any unused older one for the same address.
  await q("update admin_invites set expires_at = now() where email = $1 and used_at is null and expires_at > now()", [email]);
  await q(
    `insert into admin_invites (id, email, role, token_hash, created_by_id, expires_at)
     values ($1, $2, $3::"AdminRole", $4, $5, now() + make_interval(hours => $6))`,
    [randomUUID(), email, role, sha256Hex(token), createdById, INVITE_HOURS],
  );
  return `${adminUrl()}/setup/${token}`;
}
