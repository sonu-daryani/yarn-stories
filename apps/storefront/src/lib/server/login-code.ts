import crypto from "crypto";
import { dbQuery, dbSchema } from "./db";
import { getSecret } from "./session";

const CODE_MINUTES = 10;
const MAX_ATTEMPTS = 5;

export const codeMinutes = CODE_MINUTES;

/** Email codes are on once the login_codes migration is applied and LOGIN_EMAIL_OTP=1 is set. */
export const loginCodesEnabled = () => process.env.LOGIN_EMAIL_OTP === "1";

// Keyed with the session secret and the code's own id, so a leaked table is useless
// for guessing codes offline and a hash cannot be reused for another code.
function hashCode(id: string, code: string): string {
  return crypto.createHmac("sha256", getSecret()).update(`login-code.${id}.${code}`).digest("hex");
}

/** Makes a six-digit code for a user and returns it with the id the browser must send back. */
export async function issueLoginCode(userId: string): Promise<{ id: string; code: string }> {
  const id = crypto.randomBytes(16).toString("hex");
  const code = crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
  // A newer code replaces older unused ones, and old rows are cleared as we go.
  await dbQuery(`UPDATE ${dbSchema}.login_codes SET used_at = now() WHERE user_id = $1 AND used_at IS NULL`, [userId]);
  await dbQuery(`DELETE FROM ${dbSchema}.login_codes WHERE created_at < now() - interval '1 day'`);
  await dbQuery(
    `INSERT INTO ${dbSchema}.login_codes (id, user_id, code_hash, expires_at)
     VALUES ($1, $2, $3, now() + make_interval(mins => $4))`,
    [id, userId, hashCode(id, code), CODE_MINUTES]
  );
  return { id, code };
}

/** Returns the user id when the code is right, unused and fresh. Counts every wrong try. */
export async function redeemLoginCode(id: string, code: string): Promise<string | null> {
  if (!/^[0-9a-f]{32}$/.test(id) || !/^\d{6}$/.test(code)) return null;
  // Counting before comparing means parallel guesses cannot beat the attempt limit.
  const [row] = await dbQuery<{ user_id: string; code_hash: string }>(
    `UPDATE ${dbSchema}.login_codes SET attempts = attempts + 1
     WHERE id = $1 AND used_at IS NULL AND expires_at > now() AND attempts < $2
     RETURNING user_id, code_hash`,
    [id, MAX_ATTEMPTS]
  );
  if (!row) return null;
  const given = Buffer.from(hashCode(id, code));
  const stored = Buffer.from(row.code_hash);
  if (given.length !== stored.length || !crypto.timingSafeEqual(given, stored)) return null;
  const used = await dbQuery(
    `UPDATE ${dbSchema}.login_codes SET used_at = now() WHERE id = $1 AND used_at IS NULL RETURNING id`,
    [id]
  );
  return used.length === 1 ? row.user_id : null;
}
