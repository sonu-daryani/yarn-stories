/**
 * Product images, section images and reels. Set NEXT_PUBLIC_MEDIA_BASE_URL to the
 * R2 folder printed by `npm run upload:media`; without it the copies in public/ are used.
 */
const base = (process.env.NEXT_PUBLIC_MEDIA_BASE_URL ?? "").replace(/\/$/, "");

export function media(path: `/${string}`): string {
  return `${base}${path}`;
}
