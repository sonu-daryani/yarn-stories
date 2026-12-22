import "server-only";

export type Config = { databaseUrl: string; mfaKey: Buffer; sessionSecret: Buffer };

let cached: Config | null | undefined;

// Returns null unless all three values are present and the right size. Every
// entry point treats null as "portal closed", so a missing variable never
// results in a weaker login.
export function config(): Config | null {
  if (cached !== undefined) return cached;
  const databaseUrl = process.env.DATABASE_URL;
  const mfaKey = Buffer.from(process.env.ADMIN_MFA_KEY ?? "", "base64");
  const sessionSecret = Buffer.from(process.env.ADMIN_SESSION_SECRET ?? "", "base64");
  cached = databaseUrl && mfaKey.length === 32 && sessionSecret.length >= 32 ? { databaseUrl, mfaKey, sessionSecret } : null;
  return cached;
}

export const adminUrl = () => (process.env.NEXT_PUBLIC_ADMIN_URL || "http://localhost:3000").replace(/\/$/, "");
