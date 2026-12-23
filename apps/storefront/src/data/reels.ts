import { media } from "@/lib/media";
import type { Product } from "@/data/products";
export type Reel = {
  id: string;
  videoUrl: string;
  /** Still shown before the video loads; the first video frame is used when omitted. */
  posterUrl?: string;
  caption: string;
  productCuid?: string;
  /** The linked product, filled in by the server so the player needs no catalogue. */
  product?: Product;
};

const video = (code: string) => media(`/reels/${code}.mp4`);

export const reels: Reel[] = [
  { id: "r1", videoUrl: video("DgR530GoTz7"), posterUrl: media("/yarn/keychains-hd.jpg"), caption: "Daisies, evil eyes, strawberries and more", productCuid: "z9zgtdh8bq2dw8t5033z2es3" },
  { id: "r2", videoUrl: video("DgIQOaPIqWP"), posterUrl: media("/yarn/muffler-maroon-hd.jpg"), caption: "A muffler, gift boxed", productCuid: "n6ge833gwr2fh1ujf0sojo1s" },
  { id: "r3", videoUrl: video("Df7sB9RIeKD"), posterUrl: media("/yarn/muffler-black-hd.jpg"), caption: "Warmth in every stitch", productCuid: "z4qe6op760dxa560pkswhila" },
  { id: "r4", videoUrl: video("DgNpYUMonkK"), posterUrl: media("/yarn/scrunchie-hd.jpg"), caption: "Crochet scrunchie", productCuid: "h40o2bolmp92t0kh1n4qb1tz" },
  { id: "r5", videoUrl: video("DgDNERAIwS4"), posterUrl: media("/yarn/yarn-basket.jpg"), caption: "Behind the yarn" },
  { id: "r6", videoUrl: video("DfukeMho6Rt"), caption: "Work in progress" },
];
