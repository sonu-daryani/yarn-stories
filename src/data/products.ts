import { media } from "@/lib/media";
export type Product = {
  /** Public identifier used in links, the cart and structured data. */
  cuid: string;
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
const listedProducts: Product[] = [
  {
    cuid: "z9zgtdh8bq2dw8t5033z2es3",
    name: "Crochet Keychain Assortment",
    category: "keychains",
    price: 349,
    rating: 0,
    reviews: 0,
    image: media("/yarn/keychains-hd.jpg"),
    images: [media("/yarn/keychains-hd.jpg"), media("/yarn/keychains-life.jpg")],
    description:
      "A handful of little crochet charms: daisies, evil eyes, strawberries, bows and swiss rolls. Tell us which ones you would like in your set.",
    badge: "bestseller",
    source: "static",
  },
  {
    cuid: "har7l87gj011l5b0kpxzngqj",
    name: "Evil Eye Keychain",
    category: "keychains",
    price: 149,
    rating: 0,
    reviews: 0,
    image: media("/yarn/evil-eye-hd.jpg"),
    images: [media("/yarn/evil-eye-hd.jpg"), media("/yarn/evil-eye-life.jpg")],
    description:
      "A hand-crocheted evil eye charm in deep blue, white and turquoise for your keys or bag.",
    source: "static",
  },
  {
    cuid: "epzhki57lfsewq6jahmwg7h2",
    name: "Daisy Keychain",
    category: "keychains",
    price: 129,
    rating: 0,
    reviews: 0,
    image: media("/yarn/daisy-hd.jpg"),
    images: [media("/yarn/daisy-hd.jpg"), media("/yarn/daisy-life.jpg")],
    description:
      "A soft white daisy with a sunny yellow centre, crocheted by hand.",
    source: "static",
  },
  {
    cuid: "hundcs84lo1o1z2x9jw64bkv",
    name: "Strawberry Keychain",
    category: "keychains",
    price: 129,
    rating: 0,
    reviews: 0,
    image: media("/yarn/strawberry-hd.jpg"),
    images: [media("/yarn/strawberry-hd.jpg"), media("/yarn/strawberry-life.jpg")],
    description:
      "A plump red strawberry with tiny stitched seeds.",
    source: "static",
  },
  {
    cuid: "uebc3phk2rzknxvgbpbpivt6",
    name: "Mushroom Buddy Keychain",
    category: "keychains",
    price: 199,
    rating: 0,
    reviews: 0,
    image: media("/yarn/mushroom-hd.jpg"),
    images: [media("/yarn/mushroom-hd.jpg"), media("/yarn/mushroom-life.jpg")],
    description:
      "A tiny white friend under a red mushroom cap, ready to hang from your bag.",
    badge: "new",
    source: "static",
  },
  {
    cuid: "qsqdamzs94hfqb13kcglzesm",
    name: "Crochet Penguin Plushie",
    category: "plushies",
    price: 499,
    rating: 0,
    reviews: 0,
    image: media("/yarn/penguin-hd.jpg"),
    images: [media("/yarn/penguin-hd.jpg"), media("/yarn/penguin-life.jpg")],
    description:
      "A soft and cuddly handcrafted penguin. Every stitch tells a story.",
    badge: "bestseller",
    source: "static",
  },
  {
    cuid: "n6ge833gwr2fh1ujf0sojo1s",
    name: "Striped Muffler Gift Box",
    category: "accessories",
    price: 899,
    rating: 0,
    reviews: 0,
    image: media("/yarn/muffler-maroon-hd.jpg"),
    images: [media("/yarn/muffler-maroon-hd.jpg"), media("/yarn/muffler-maroon-life.jpg")],
    description:
      "A maroon and cream striped muffler with tassels, packed in a Yarn Stories gift box.",
    badge: "new",
    source: "static",
  },
  {
    cuid: "z4qe6op760dxa560pkswhila",
    name: "Black & Grey Muffler",
    category: "accessories",
    price: 699,
    rating: 0,
    reviews: 0,
    image: media("/yarn/muffler-black-hd.jpg"),
    images: [media("/yarn/muffler-black-hd.jpg"), media("/yarn/muffler-black-life.jpg")],
    description:
      "A soft, warm muffler in black with a grey fringed end. A thoughtful winter gift.",
    source: "static",
  },
  {
    cuid: "q6ejn6ups2p9th4hguiq2mak",
    name: "Lavender Flower Pouch",
    category: "accessories",
    price: 449,
    rating: 0,
    reviews: 0,
    image: media("/yarn/pouch-hd.jpg"),
    images: [media("/yarn/pouch-hd.jpg"), media("/yarn/pouch-life.jpg")],
    description:
      "A lavender crochet pouch with a puff-flower detail. Custom sizes available.",
    source: "static",
  },
  {
    cuid: "h40o2bolmp92t0kh1n4qb1tz",
    name: "Crochet Scrunchie",
    category: "accessories",
    price: 99,
    rating: 0,
    reviews: 0,
    image: media("/yarn/scrunchie-hd.jpg"),
    images: [media("/yarn/scrunchie-hd.jpg"), media("/yarn/scrunchie-life.jpg")],
    description:
      "A simple crochet hair tie for everyday wear.",
    source: "static",
  },
  {
    cuid: "mw46enl538kc0px9zsngjxx9",
    name: "Car Mirror Hanging Plant",
    category: "decor",
    price: 399,
    rating: 0,
    reviews: 0,
    image: media("/yarn/car-hanger-hd.jpg"),
    images: [media("/yarn/car-hanger-hd.jpg"), media("/yarn/car-hanger-life.jpg")],
    description:
      "A little trailing plant in a crochet pot, made to hang from your rear-view mirror.",
    badge: "bestseller",
    source: "static",
  },
  {
    cuid: "x8szweqq1mhu7zrdebu6t9nc",
    name: "Hanging Leaf Planter",
    category: "decor",
    price: 449,
    rating: 0,
    reviews: 0,
    image: media("/yarn/hanging-plants-hd.jpg"),
    images: [media("/yarn/hanging-plants-hd.jpg"), media("/yarn/hanging-plants-life.jpg")],
    description:
      "Evergreen crochet leaves spilling from a woven pot. No watering needed.",
    source: "static",
  },
];

/** The deepest discount allowed on any product. */
export const MAX_DISCOUNT_PERCENT = 70;

/**
 * Discounts in one place: the percentage off the marked price. Customers pay the list price above.
 * Remove a line (or set 0) to end a discount. Values above 70 are cut to 70.
 * These are sample discounts: set the ones the owner actually wants.
 */
const discountPercent: Record<string, number> = {
  z9zgtdh8bq2dw8t5033z2es3: 30, // Crochet Keychain Assortment
  har7l87gj011l5b0kpxzngqj: 20, // Evil Eye Keychain
  epzhki57lfsewq6jahmwg7h2: 25, // Daisy Keychain
  hundcs84lo1o1z2x9jw64bkv: 25, // Strawberry Keychain
  uebc3phk2rzknxvgbpbpivt6: 15, // Mushroom Buddy Keychain
  qsqdamzs94hfqb13kcglzesm: 40, // Crochet Penguin Plushie
  n6ge833gwr2fh1ujf0sojo1s: 50, // Striped Muffler Gift Box
  z4qe6op760dxa560pkswhila: 70, // Black & Grey Muffler
  q6ejn6ups2p9th4hguiq2mak: 30, // Lavender Flower Pouch
  h40o2bolmp92t0kh1n4qb1tz: 20, // Crochet Scrunchie
  mw46enl538kc0px9zsngjxx9: 35, // Car Mirror Hanging Plant
  x8szweqq1mhu7zrdebu6t9nc: 45, // Hanging Leaf Planter
};

/**
 * The catalogue the whole site uses. `price` is what customers pay and stays the listed price;
 * `originalPrice` is the higher marked price, set so the gap equals the discount percentage.
 */
export const products: Product[] = listedProducts.map((product) => {
  const percent = Math.min(MAX_DISCOUNT_PERCENT, Math.max(0, discountPercent[product.cuid] ?? 0));
  if (!percent) return product;
  // Rounded down to a whole rupee, so the shown discount never goes past the percentage.
  return { ...product, originalPrice: Math.floor((product.price * 100) / (100 - percent)) };
});
