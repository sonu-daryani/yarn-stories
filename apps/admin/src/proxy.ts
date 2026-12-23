import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/server/cookie-names";

// The bucket the browser uploads to. Only the origin goes in the policy.
const uploadOrigin = (() => {
  try {
    return process.env.R2_ENDPOINT ? new URL(process.env.R2_ENDPOINT).origin : "";
  } catch {
    return "";
  }
})();

const canonicalHost = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_ADMIN_URL ?? "").host;
  } catch {
    return null;
  }
})();

function csp(nonce: string): string {
  const dev = process.env.NODE_ENV === "development";
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
    `style-src 'self' 'nonce-${nonce}'`,
    `img-src 'self' data: blob: https:${dev ? " http://localhost:*" : ""}`,
    "font-src 'self'",
    // R2's own hostnames are always allowed, so uploads do not depend on this value being read at the edge.
    `connect-src 'self' https://*.r2.cloudflarestorage.com${uploadOrigin ? ` ${uploadOrigin}` : ""}`,
    `media-src 'self' blob: https:${dev ? " http://localhost:*" : ""}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(dev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const host = request.headers.get("host") ?? "";

  // Only the real admin hostname serves the portal. The *.vercel.app alias of this
  // project redirects there instead of being a second front door.
  if (process.env.VERCEL_ENV === "production" && canonicalHost && host !== canonicalHost) {
    return NextResponse.redirect(`https://${canonicalHost}${pathname}${search}`, 308);
  }

  // Optimistic check only: it saves a render for visitors with no cookie at all.
  // The cookie can be stale, so this never sends anyone away from /login; the pages
  // and actions do the real check against the database.
  const hasCookie = request.cookies.has(SESSION_COOKIE);
  if (pathname.startsWith("/portal") && !hasCookie) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const policy = csp(nonce);
  const headers = new Headers(request.headers);
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", policy);

  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export const config = {
  matcher: [{ source: "/((?!_next/static|_next/image|favicon.ico).*)", missing: [{ type: "header", key: "next-router-prefetch" }, { type: "header", key: "purpose", value: "prefetch" }] }],
};
