import { createHash } from "node:crypto";
import { hash, verify } from "@node-rs/argon2";

// Argon2id at the OWASP minimum: 19 MiB, 2 passes, 1 lane.
const OPTIONS = { memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;

export const hashPassword = (password: string) => hash(password, OPTIONS);

export async function verifyPassword(stored: string, password: string): Promise<boolean> {
  try {
    return await verify(stored, password);
  } catch {
    return false;
  }
}

// Unknown emails still pay for one hash, so response time does not reveal which
// accounts exist.
let dummy: Promise<string> | undefined;
export async function dummyVerify(password: string): Promise<void> {
  dummy ??= hashPassword("not-a-real-password-used-for-timing-only");
  await verifyPassword(await dummy, password);
}

export function passwordProblems(password: string, email: string): string[] {
  const problems: string[] = [];
  if (password.length < 12) problems.push("Use at least 12 characters.");
  if (password.length > 128) problems.push("Use at most 128 characters.");
  const local = email.split("@")[0]?.toLowerCase() ?? "";
  if (local.length >= 4 && password.toLowerCase().includes(local)) problems.push("Do not include your email name.");
  if (/^(.)\1+$/.test(password)) problems.push("Do not repeat one character.");
  return problems;
}

// Have I Been Pwned range API. Only the first 5 hex characters of the SHA-1 leave
// the server. If the service is down the check is skipped, not failed.
export async function isPwned(password: string): Promise<boolean> {
  if (process.env.ADMIN_SKIP_PWNED_CHECK === "1") return false;
  const sha1 = createHash("sha1").update(password).digest("hex").toUpperCase();
  try {
    const res = await fetch(`https://api.pwnedpasswords.com/range/${sha1.slice(0, 5)}`, {
      headers: { "Add-Padding": "true" },
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return false;
    const suffix = sha1.slice(5);
    return (await res.text()).split("\n").some((line) => {
      const [s, count] = line.trim().split(":");
      return s === suffix && Number(count) > 0;
    });
  } catch {
    return false;
  }
}
