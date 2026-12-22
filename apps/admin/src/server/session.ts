import "server-only";
import { randomUUID } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { randomToken, sha256Hex } from "./crypto";
import { SESSION_COOKIE } from "./cookie-names";
import { exec, q } from "./db";

const ABSOLUTE_HOURS = 12;
const IDLE_MINUTES = 30;

export type SessionAdmin = {
  sessionId: string;
  adminId: string;
  email: string;
  name: string;
  role: string;
};

export async function startSession(adminId: string, ip: string | null, userAgent: string | null): Promise<void> {
  const token = randomToken(32);
  // Only the hash is stored, so a database read does not give anyone a usable cookie.
  await exec(
    `insert into admin_sessions (id, admin_id, token_hash, ip, user_agent, expires_at, reauth_at)
     values ($1, $2, $3, $4, $5, now() + make_interval(hours => $6), now())`,
    [randomUUID(), adminId, sha256Hex(token), ip, userAgent, ABSOLUTE_HOURS],
  );
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: ABSOLUTE_HOURS * 3600,
  });
}

// Checked against the database on every request: a revoked or expired session
// stops working immediately.
export const currentSession = cache(async (): Promise<SessionAdmin | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const [row] = await q<{ session_id: string; admin_id: string; email: string; name: string; role: string; stale: boolean }>(
    `select s.id as session_id, a.id as admin_id, a.email, a.name, a.role,
            s.last_seen_at < now() - interval '60 seconds' as stale
       from admin_sessions s join admin_users a on a.id = s.admin_id
      where s.token_hash = $1 and s.revoked_at is null and s.expires_at > now()
        and s.last_seen_at > now() - make_interval(mins => $2) and a.is_active`,
    [sha256Hex(token), IDLE_MINUTES],
  );
  if (!row) return null;
  if (row.stale) await exec("update admin_sessions set last_seen_at = now() where id = $1", [row.session_id]);
  return { sessionId: row.session_id, adminId: row.admin_id, email: row.email, name: row.name, role: row.role };
});

export async function endCurrentSession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await exec("update admin_sessions set revoked_at = now() where token_hash = $1 and revoked_at is null", [sha256Hex(token)]);
  jar.delete(SESSION_COOKIE);
}

export const revokeSession = (adminId: string, sessionId: string) =>
  exec("update admin_sessions set revoked_at = now() where id = $1 and admin_id = $2 and revoked_at is null", [sessionId, adminId]);

export const revokeAllSessions = (adminId: string, exceptSessionId?: string) =>
  exec("update admin_sessions set revoked_at = now() where admin_id = $1 and revoked_at is null and id <> $2", [adminId, exceptSessionId ?? ""]);
