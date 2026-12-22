import "server-only";
import { config } from "./config";
import { open } from "./crypto";
import { exec, q } from "./db";
import { verifyTotp } from "./totp";

export type MfaRow = { mfa_secret_enc: string | null; last_totp_step: string | null };

// Marks the step as used in the same statement that checks it, so two requests
// carrying one code cannot both succeed.
export async function consumeTotp(adminId: string, code: string): Promise<boolean> {
  const cfg = config();
  if (!cfg) return false;
  const [row] = await q<MfaRow>("select mfa_secret_enc, last_totp_step from admin_users where id = $1 and is_active", [adminId]);
  if (!row?.mfa_secret_enc) return false;
  const secret = open(cfg.mfaKey, row.mfa_secret_enc, `mfa:${adminId}`);
  if (!secret) return false;
  const result = verifyTotp(secret, code, row.last_totp_step === null ? null : Number(row.last_totp_step));
  if (!result.ok) return false;
  const updated = await exec(
    "update admin_users set last_totp_step = $2 where id = $1 and (last_totp_step is null or last_totp_step < $2)",
    [adminId, result.step],
  );
  return updated === 1;
}
