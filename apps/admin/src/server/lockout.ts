import "server-only";
import { q } from "./db";

const WINDOW_MINUTES = 15;
const MAX_FAILURES_PER_IP = 20;

// Per-address limit, counted from the audit log so it works across serverless instances.
export async function tooManyAttempts(ip: string | null): Promise<boolean> {
  if (!ip) return false;
  const [row] = await q<{ n: string }>(
    `select count(*) as n from audit_log
     where ip = $1 and action in ('login.failed', 'mfa.failed') and created_at > now() - make_interval(mins => $2)`,
    [ip, WINDOW_MINUTES],
  );
  return Number(row?.n ?? 0) >= MAX_FAILURES_PER_IP;
}

// Per-account lockout. Five failures lock the account for 1 minute, doubling with
// each further failure up to 15 minutes. A password failure and an MFA failure
// count toward the same total.
export async function recordFailure(adminId: string): Promise<void> {
  await q(
    `update admin_users set
       failed_count = failed_count + 1,
       locked_until = case when failed_count + 1 >= 5
         then now() + make_interval(mins => least(15, power(2, failed_count + 1 - 5)::int))
         else locked_until end,
       updated_at = now()
     where id = $1`,
    [adminId],
  );
}

export async function clearFailures(adminId: string): Promise<void> {
  await q("update admin_users set failed_count = 0, locked_until = null, updated_at = now() where id = $1", [adminId]);
}
