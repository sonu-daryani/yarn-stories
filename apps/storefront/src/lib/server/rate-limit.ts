/**
 * Slows password guessing and signup spam. Counts are kept in memory, so each
 * server instance counts separately; use a shared store for a strict limit.
 */
const hits = new Map<string, { count: number; resetAt: number }>();

export function clientAddress(request: Request): string {
  // Vercel sets x-real-ip itself; x-forwarded-for can be supplied by the caller elsewhere.
  const forwarded = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0].trim() || "unknown";
}

/** `who` is an address or an account, so changing addresses does not reset an account's count. */
export function rateLimited(bucket: string, who: string, limit = 10, windowMs = 10 * 60 * 1000): boolean {
  const key = `${bucket}:${who}`;
  const now = Date.now();
  if (hits.size > 5000) hits.clear();

  const entry = hits.get(key);
  if (!entry || entry.resetAt < now) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  entry.count += 1;
  return entry.count > limit;
}
