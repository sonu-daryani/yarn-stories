import { media } from "@/lib/media";
export type HeroSlide = {
  id: string;
  eyebrow: string;
  title: string;
  highlight: string;
  description: string;
  image: string;
  imageAlt: string;
  ctaPrimary: { label: string; href: string };
  ctaSecondary: { label: string; href: string };
  accent: string;
  gradient: string;
};

export const heroSlides: HeroSlide[] = [
  {
    id: "welcome",
    eyebrow: "Welcome to Yarn Stories",
    title: "Made with love,",
    highlight: "one stitch at a time.",
    description:
      "Handmade crochet keychains, plushies, accessories and decor, plus custom orders made just for you.",
    image: media("/yarn/keychains-hd.jpg"),
    imageAlt: "A basket of crochet keychains",
    ctaPrimary: { label: "Shop Now", href: "/shop" },
    ctaSecondary: { label: "Custom Orders", href: "#custom" },
    accent: "from-rose-300/30",
    gradient: "from-[#3b241e] via-[#5a352d] to-[#94464b]/90",
  },
  {
    id: "gifts",
    eyebrow: "Gift Ready",
    title: "Warmth in",
    highlight: "every stitch.",
    description:
      "Cosy mufflers, packed with care. A thoughtful gift for the winter season.",
    image: media("/yarn/muffler-maroon-hd.jpg"),
    imageAlt: "Maroon striped muffler in a gift box",
    ctaPrimary: { label: "Shop Accessories", href: "/shop?category=accessories" },
    ctaSecondary: { label: "View All", href: "#products" },
    accent: "from-rose-300/30",
    gradient: "from-[#3b241e] via-[#5a352d] to-[#94464b]/90",
  },
  {
    id: "plushies",
    eyebrow: "Plushies",
    title: "Little friends,",
    highlight: "lots of love.",
    description:
      "Soft and cuddly crochet companions, handcrafted one at a time.",
    image: media("/yarn/penguin-hd.jpg"),
    imageAlt: "Crochet penguin plushie",
    ctaPrimary: { label: "Shop Plushies", href: "/shop?category=plushies" },
    ctaSecondary: { label: "Custom Orders", href: "#custom" },
    accent: "from-rose-300/30",
    gradient: "from-[#3b241e] via-[#5a352d] to-[#94464b]/90",
  },
];

export const heroStats = [
  { value: "100%", label: "Handmade" },
  { value: "Custom", label: "Orders welcome" },
  { value: "Gift", label: "Ready pieces" },
];
