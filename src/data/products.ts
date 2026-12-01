import { media } from "@/lib/media";
export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviews: number;
  image: string;
  /** Additional gallery images; falls back to a single derived-angle gallery when omitted. */
  images?: string[];
  description?: string;
  badge?: "new" | "sale" | "bestseller";
  /** CJ Dropshipping product ID */
  cjPid?: string;
  /** CJ variant ID (required for fulfillment) */
  cjVid?: string;
  /** CJ SKU / SPU */
  cjSku?: string;
  source?: "static" | "cj";
};

export const categories = [
  { id: "keychains", name: "Keychains", icon: "🔑", count: 5 },
  { id: "plushies", name: "Plushies", icon: "🧸", count: 1 },
  { id: "accessories", name: "Accessories", icon: "🎀", count: 4 },
  { id: "decor", name: "Home & Car Decor", icon: "🪴", count: 2 },
];

// PLACEHOLDER PRICES (in rupees): replace with the shop owner's real price list.
// Ratings stay at 0 until real customer reviews exist; the UI hides them.
export const products: Product[] = [
  {
    id: "1",
    name: "Crochet Keychain Assortment",
    category: "keychains",
    price: 349,
    rating: 0,
    reviews: 0,
    image: media("/yarn/keychains.jpg"),
    description:
      "A handful of little crochet charms: daisies, evil eyes, strawberries, bows and swiss rolls. Tell us which ones you would like in your set.",
    badge: "bestseller",
    source: "static",
  },
  {
    id: "2",
    name: "Evil Eye Keychain",
    category: "keychains",
    price: 149,
    rating: 0,
    reviews: 0,
    image: media("/yarn/evil-eye.jpg"),
    images: [media("/yarn/evil-eye.jpg"), media("/yarn/keychains.jpg")],
    description:
      "A hand-crocheted evil eye charm in deep blue, white and turquoise for your keys or bag.",
    source: "static",
  },
  {
    id: "3",
    name: "Daisy Keychain",
    category: "keychains",
    price: 129,
    rating: 0,
    reviews: 0,
    image: media("/yarn/daisy.jpg"),
    images: [media("/yarn/daisy.jpg"), media("/yarn/keychains.jpg")],
    description:
      "A soft white daisy with a sunny yellow centre, crocheted by hand.",
    source: "static",
  },
  {
    id: "4",
    name: "Strawberry Keychain",
    category: "keychains",
    price: 129,
    rating: 0,
    reviews: 0,
    image: media("/yarn/strawberry.jpg"),
    images: [media("/yarn/strawberry.jpg"), media("/yarn/keychains.jpg")],
    description:
      "A plump red strawberry with tiny stitched seeds.",
    source: "static",
  },
  {
    id: "5",
    name: "Mushroom Buddy Keychain",
    category: "keychains",
    price: 199,
    rating: 0,
    reviews: 0,
    image: media("/yarn/mushroom.jpg"),
    description:
      "A tiny white friend under a red mushroom cap, ready to hang from your bag.",
    badge: "new",
    source: "static",
  },
  {
    id: "6",
    name: "Crochet Penguin Plushie",
    category: "plushies",
    price: 499,
    rating: 0,
    reviews: 0,
    image: media("/yarn/penguin.jpg"),
    images: [media("/yarn/penguin.jpg"), media("/yarn/penguin-card.jpg")],
    description:
      "A soft and cuddly handcrafted penguin. Every stitch tells a story.",
    badge: "bestseller",
    source: "static",
  },
  {
    id: "7",
    name: "Striped Muffler Gift Box",
    category: "accessories",
    price: 899,
    rating: 0,
    reviews: 0,
    image: media("/yarn/muffler-maroon.jpg"),
    description:
      "A maroon and cream striped muffler with tassels, packed in a Yarn Stories gift box.",
    badge: "new",
    source: "static",
  },
  {
    id: "8",
    name: "Black & Grey Muffler",
    category: "accessories",
    price: 699,
    rating: 0,
    reviews: 0,
    image: media("/yarn/muffler-black.jpg"),
    images: [media("/yarn/muffler-black.jpg"), media("/yarn/muffler-black-card.jpg")],
    description:
      "A soft, warm muffler in black with a grey fringed end. A thoughtful winter gift.",
    source: "static",
  },
  {
    id: "9",
    name: "Lavender Flower Pouch",
    category: "accessories",
    price: 449,
    rating: 0,
    reviews: 0,
    image: media("/yarn/pouch.jpg"),
    images: [media("/yarn/pouch.jpg"), media("/yarn/pouch-card.jpg")],
    description:
      "A lavender crochet pouch with a puff-flower detail. Custom sizes available.",
    source: "static",
  },
  {
    id: "10",
    name: "Crochet Scrunchie",
    category: "accessories",
    price: 99,
    rating: 0,
    reviews: 0,
    image: media("/yarn/scrunchie.jpg"),
    description:
      "A simple crochet hair tie for everyday wear.",
    source: "static",
  },
  {
    id: "11",
    name: "Car Mirror Hanging Plant",
    category: "decor",
    price: 399,
    rating: 0,
    reviews: 0,
    image: media("/yarn/car-hanger.jpg"),
    images: [media("/yarn/car-hanger.jpg"), media("/yarn/car-hanger-full.jpg")],
    description:
      "A little trailing plant in a crochet pot, made to hang from your rear-view mirror.",
    badge: "bestseller",
    source: "static",
  },
  {
    id: "12",
    name: "Hanging Leaf Planter",
    category: "decor",
    price: 449,
    rating: 0,
    reviews: 0,
    image: media("/yarn/hanging-plants.jpg"),
    images: [media("/yarn/hanging-plants.jpg"), media("/yarn/hanging-plants-wide.jpg")],
    description:
      "Evergreen crochet leaves spilling from a woven pot. No watering needed.",
    source: "static",
  },
];
