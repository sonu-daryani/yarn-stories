import { NextRequest, NextResponse } from "next/server";
import { isAllowedOrigin } from "@/lib/security";

/**
 * CORS and cross-site request protection for the API. Browsers always send Origin
 * on cross-site calls; server-to-server calls (such as webhooks) send none.
 */
export function proxy(request: NextRequest) {
  const origin = request.headers.get("origin");
  const crossSite = request.headers.get("sec-fetch-site") === "cross-site";

  if ((origin && !isAllowedOrigin(origin)) || (!origin && crossSite)) {
    return NextResponse.json({ error: "Origin not allowed" }, { status: 403 });
  }

  const response =
    request.method === "OPTIONS" ? new NextResponse(null, { status: 204 }) : NextResponse.next();

  if (origin) {
    response.headers.set("Access-Control-Allow-Origin", origin);
    response.headers.set("Access-Control-Allow-Credentials", "true");
    response.headers.set("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
    response.headers.set("Access-Control-Allow-Headers", "Content-Type");
  }
  response.headers.set("Vary", "Origin");
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export const config = { matcher: "/api/:path*" };
