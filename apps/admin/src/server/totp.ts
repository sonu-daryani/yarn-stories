import * as OTPAuth from "otpauth";

const ISSUER = "KS Yarn Tales Admin";
const PERIOD = 30;

export const newTotpSecret = () => new OTPAuth.Secret({ size: 20 }).base32;

function totpFor(secretBase32: string, label: string) {
  // SHA-1 and 6 digits are what every authenticator app supports.
  return new OTPAuth.TOTP({
    issuer: ISSUER,
    label,
    algorithm: "SHA1",
    digits: 6,
    period: PERIOD,
    secret: OTPAuth.Secret.fromBase32(secretBase32),
  });
}

export const totpUri = (secretBase32: string, email: string) => totpFor(secretBase32, email).toString();

export function currentTotp(secretBase32: string, now = Date.now()): string {
  return totpFor(secretBase32, "x").generate({ timestamp: now });
}

// Accepts the previous, current and next 30 second step to allow for clock drift.
// A step at or below lastStep was already used, so a captured code cannot be replayed.
export function verifyTotp(
  secretBase32: string,
  code: string,
  lastStep: number | null,
  now = Date.now(),
): { ok: true; step: number } | { ok: false } {
  const token = code.replace(/\s/g, "");
  if (!/^\d{6}$/.test(token)) return { ok: false };
  const delta = totpFor(secretBase32, "x").validate({ token, timestamp: now, window: 1 });
  if (delta === null) return { ok: false };
  const step = Math.floor(now / 1000 / PERIOD) + delta;
  if (lastStep !== null && step <= lastStep) return { ok: false };
  return { ok: true, step };
}
