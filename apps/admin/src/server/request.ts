import "server-only";
import { headers } from "next/headers";

// On Vercel x-forwarded-for is set by the platform, so the first hop is the client.
export async function requestMeta(): Promise<{ ip: string | null; ua: string | null }> {
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
  return { ip: ip ? ip.slice(0, 64) : null, ua: h.get("user-agent")?.slice(0, 300) ?? null };
}
