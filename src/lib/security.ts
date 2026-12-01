/** The only web origin allowed to call this site's API from a browser. */
export const ALLOWED_ORIGIN = "https://yarn-stories.vercel.app";

export function isAllowedOrigin(origin: string): boolean {
  if (origin === ALLOWED_ORIGIN) return true;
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
