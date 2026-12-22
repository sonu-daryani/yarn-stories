// Relative import: next.config.ts loads this file, where the "@/" alias does not resolve.
import { SITE_URL } from "./brand";

// CORS_ALLOWED_ORIGINS is a comma-separated list of full origins, for example
// "https://ksyarntales.com,https://www.ksyarntales.com". The first one is sent as
// the Access-Control-Allow-Origin header on pages. If it is unset, the origins are
// derived from SITE_URL.
const siteHost = new URL(SITE_URL).host.replace(/^www\./, "");
const fromEnv = (process.env.CORS_ALLOWED_ORIGINS ?? "")
  .split(",")
  .map((o) => o.trim().replace(/\/$/, ""))
  .filter(Boolean);
const origins = fromEnv.length ? fromEnv : [`https://${siteHost}`, `https://www.${siteHost}`];

export const ALLOWED_ORIGIN = origins[0];
const ALLOWED_ORIGINS = new Set(origins);

export function isAllowedOrigin(origin: string): boolean {
  if (ALLOWED_ORIGINS.has(origin)) return true;
  // Local development only; never true in a production build.
  return process.env.NODE_ENV !== "production" && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
}

/** Accepts only paths on this site, so a link cannot send people elsewhere after sign-in. */
export function safeRedirectPath(value: string | null, fallback = "/account"): string {
  if (!value || !value.startsWith("/") || /^\/[/\\]/.test(value) || /[\u0000-\u001f]/.test(value)) {
    return fallback;
  }
  return value;
}
