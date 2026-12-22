import "server-only";
import { cookies } from "next/headers";
import { config } from "./config";
import { sign, verifySigned } from "./crypto";
import { PENDING_COOKIE } from "./cookie-names";

// Between the password step and the authenticator step the browser holds only a
// signed, five minute pointer to the account. It is not a session.
const LABEL = "mfa-pending";
const TTL_SECONDS = 300;

export async function setPending(adminId: string): Promise<void> {
  const cfg = config();
  if (!cfg) return;
  (await cookies()).set(PENDING_COOKIE, sign(cfg.sessionSecret, LABEL, { a: adminId }, TTL_SECONDS), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: TTL_SECONDS,
  });
}

export async function readPending(): Promise<string | null> {
  const cfg = config();
  const raw = (await cookies()).get(PENDING_COOKIE)?.value;
  if (!cfg || !raw) return null;
  const data = verifySigned<{ a: string }>(cfg.sessionSecret, LABEL, raw);
  return data?.a ?? null;
}

export async function clearPending(): Promise<void> {
  (await cookies()).delete(PENDING_COOKIE);
}
