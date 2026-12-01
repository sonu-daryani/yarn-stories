/**
 * Slows password guessing and signup spam. Counts are kept in memory, so each
 * server instance counts separately; use a shared store for a strict limit.
 */
const hits = new Map<string, { count: number; resetAt: number }>();

export function rateLimited(request: Request, bucket: string, limit = 10, windowMs = 10 * 60 * 1000): boolean {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const key = `${bucket}:${ip}`;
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
