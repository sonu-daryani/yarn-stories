import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shop all crochet creations",
  description: "Browse handmade crochet keychains, plushies, mufflers, pouches and hanging plants from Yarn Stories.",
  alternates: { canonical: "/shop" },
  openGraph: {
    type: "website",
    siteName: "Yarn Stories",
    locale: "en_IN",
    url: "/shop",
    title: "Shop all crochet creations | Yarn Stories",
    description: "Browse handmade crochet keychains, plushies, mufflers, pouches and hanging plants from Yarn Stories.",
    images: ["/opengraph-image"],
  },
};

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return children;
}
