import { cookies } from "next/headers";
import crypto from "crypto";
import {
  readDb,
  type StoredUser,
  hashPassword,
  verifyPassword,
  writeDb,
} from "./db";

const SESSION_COOKIE = "yarn_stories_session";
const SESSION_TTL_DAYS = 7;
const DUMMY_HASH = hashPassword("no-account-with-this-email");

/**
 * Stateless HMAC-signed session cookie. Payload is `<userId>.<expiry>`,
 * signed with SESSION_SECRET. In a real app you'd use a KV/Redis store.
 */
function getSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") {
    // A known fallback would let anyone forge a session.
    throw new Error("SESSION_SECRET is not set");
  }
  return "dev-only-insecure-secret";
}

function sign(payload: string): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");
}

/** The signature covers the user's session version, so logging out voids earlier cookies. */
export function createSessionToken(userId: string, version: number): string {
  const expiry = Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000;
  const payload = `${userId}.${expiry}`;
  return `${payload}.${sign(`${payload}.${version}`)}`;
}

async function userFromToken(token: string): Promise<StoredUser | null> {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [userId, expiryStr, signature] = parts;
  const expiry = Number(expiryStr);
  if (!Number.isFinite(expiry) || Date.now() > expiry) return null;
  const user = (await readDb()).users.find((u) => u.id === userId);
  if (!user) return null;
  const expected = Buffer.from(sign(`${userId}.${expiryStr}.${user.sessionVersion ?? 0}`));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) return null;
  return user;
}

export async function setSessionCookie(userId: string): Promise<void> {
  const version = (await readDb()).users.find((u) => u.id === userId)?.sessionVersion ?? 0;
  const store = await cookies();
  store.set(SESSION_COOKIE, createSessionToken(userId, version), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_DAYS * 24 * 60 * 60,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const user = await getCurrentUser();
  if (user) {
    await writeDb((db) => {
      const stored = db.users.find((u) => u.id === user.id);
      if (stored) stored.sessionVersion = (stored.sessionVersion ?? 0) + 1;
    });
  }
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<StoredUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  return token ? userFromToken(token) : null;
}

export async function getCurrentUserId(): Promise<string | null> {
  const user = await getCurrentUser();
  return user?.id ?? null;
}

export async function authenticate(
  email: string,
  password: string
): Promise<StoredUser | null> {
  const db = await readDb();
  const normalized = email.trim().toLowerCase();
  const user = db.users.find((u) => u.email === normalized);
  // Unknown emails do the same hashing work, so response time does not reveal who has an account.
  const valid = verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  return user && valid ? user : null;
}
