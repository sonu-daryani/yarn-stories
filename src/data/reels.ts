import { media } from "@/lib/media";
export type Reel = {
  id: string;
  videoUrl: string;
  /** Still shown before the video loads; the first video frame is used when omitted. */
  posterUrl?: string;
  caption: string;
  productId?: string;
};

const video = (code: string) => media(`/reels/${code}.mp4`);

export const reels: Reel[] = [
  { id: "r1", videoUrl: video("DgR530GoTz7"), posterUrl: media("/yarn/keychains-hd.jpg"), caption: "Daisies, evil eyes, strawberries and more", productId: "1" },
  { id: "r2", videoUrl: video("DgIQOaPIqWP"), posterUrl: media("/yarn/muffler-maroon-hd.jpg"), caption: "A muffler, gift boxed", productId: "7" },
  { id: "r3", videoUrl: video("Df7sB9RIeKD"), posterUrl: media("/yarn/muffler-black-hd.jpg"), caption: "Warmth in every stitch", productId: "8" },
  { id: "r4", videoUrl: video("DgNpYUMonkK"), posterUrl: media("/yarn/scrunchie-hd.jpg"), caption: "Crochet scrunchie", productId: "10" },
  { id: "r5", videoUrl: video("DgDNERAIwS4"), posterUrl: media("/yarn/yarn-basket.jpg"), caption: "Behind the yarn" },
  { id: "r6", videoUrl: video("DfukeMho6Rt"), caption: "Work in progress" },
];
