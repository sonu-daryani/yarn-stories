import type { NextConfig } from "next";
import { ALLOWED_ORIGIN } from "./src/lib/security";
import { legacyProductIds } from "./src/data/legacy-ids";

// Allow next/image to optimise files served from the R2 public address.
const mediaHost = process.env.NEXT_PUBLIC_MEDIA_BASE_URL
  ? new URL(process.env.NEXT_PUBLIC_MEDIA_BASE_URL).hostname
  : null;

const dev = process.env.NODE_ENV !== "production";
const mediaOrigin = mediaHost ? ` https://${mediaHost}` : "";

// Next.js needs inline scripts without per-request nonces; development also needs eval and websockets.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob:${mediaOrigin}`,
  `media-src 'self'${mediaOrigin}`,
  "font-src 'self' data:",
  `connect-src 'self'${dev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Replaces the host's default "*" on pages and files; the API is handled in src/proxy.ts.
      { source: "/((?!api/).*)", headers: [{ key: "Access-Control-Allow-Origin", value: ALLOWED_ORIGIN }] },
    ];
  },
  // Links shared before products had a cuid.
  async redirects() {
    return Object.entries(legacyProductIds).map(([id, cuid]) => ({
      source: `/product/${id}`,
      destination: `/products/${cuid}`,
      permanent: true,
    }));
  },
  reactCompiler: true,
  images: {
    remotePatterns: [
      ...(mediaHost ? [{ protocol: "https" as const, hostname: mediaHost }] : []),
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "cf.cjdropshipping.com" },
      { protocol: "https", hostname: "cc-west-usa.oss-us-west-1.aliyuncs.com" },
      { protocol: "https", hostname: "oss-cf.cjdropshipping.com" },
    ],
  },
};

export default nextConfig;
