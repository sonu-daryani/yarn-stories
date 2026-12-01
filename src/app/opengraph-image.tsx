import { ogCard, ogSize } from "@/lib/og/card";

export const alt = "Yarn Stories, handmade crochet made with love";
export const size = ogSize;
export const contentType = "image/jpeg";

export default function Image() {
  return ogCard({
    image: "yarn/keychains-hd.jpg",
    eyebrow: "Handmade crochet",
    title: "Made with love, one stitch at a time.",
    footer: "Keychains, plushies and custom orders",
  });
}
