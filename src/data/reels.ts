export type Reel = {
  id: string;
  videoUrl: string;
  /** Still shown before the video loads; the first video frame is used when omitted. */
  posterUrl?: string;
  caption: string;
  productId?: string;
};

// Set NEXT_PUBLIC_REELS_BASE_URL to the R2 folder after `npm run upload:reels`.
// Until then the copies in public/reels are served by the site itself.
const base = (process.env.NEXT_PUBLIC_REELS_BASE_URL || "/reels").replace(/\/$/, "");
const video = (code: string) => `${base}/${code}.mp4`;

export const reels: Reel[] = [
  { id: "r1", videoUrl: video("DgR530GoTz7"), posterUrl: "/yarn/keychains.jpg", caption: "Daisies, evil eyes, strawberries and more", productId: "1" },
  { id: "r2", videoUrl: video("DgIQOaPIqWP"), posterUrl: "/yarn/muffler-maroon.jpg", caption: "A muffler, gift boxed", productId: "7" },
  { id: "r3", videoUrl: video("Df7sB9RIeKD"), posterUrl: "/yarn/muffler-black.jpg", caption: "Warmth in every stitch", productId: "8" },
  { id: "r4", videoUrl: video("DgNpYUMonkK"), posterUrl: "/yarn/scrunchie.jpg", caption: "Crochet scrunchie", productId: "10" },
  { id: "r5", videoUrl: video("DgDNERAIwS4"), posterUrl: "/yarn/yarn-basket.jpg", caption: "Behind the yarn" },
  { id: "r6", videoUrl: video("DfukeMho6Rt"), caption: "Work in progress" },
];
