import type { Metadata } from "next";
import { ShopClient } from "@/components/shop/ShopClient";
import { JsonLd } from "@/components/JsonLd";
import { categories, products } from "@/data/products";
import { brand } from "@/lib/brand";
import { breadcrumbs, itemList } from "@/lib/seo";

type Props = { searchParams: Promise<{ category?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { category } = await searchParams;
  const match = categories.find((c) => c.id === category);
  const title = match ? `Handmade crochet ${match.name.toLowerCase()}` : "Shop all crochet creations";
  const description = match
    ? `Shop handmade crochet ${match.name.toLowerCase()} from Yarn Stories. Made with love, one stitch at a time.`
    : "Browse handmade crochet keychains, plushies, mufflers, pouches and hanging plants from Yarn Stories.";
  const url = match ? `/shop?category=${match.id}` : "/shop";

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: brand.name,
      locale: "en_IN",
      url,
      title: `${title} | ${brand.name}`,
      description,
      images: [{ url: "/opengraph-image.jpg", width: 1200, height: 630 }],
    },
  };
}

export default async function ShopPage({ searchParams }: Props) {
  const { category } = await searchParams;
  const match = categories.find((c) => c.id === category);
  const listed = match ? products.filter((p) => p.category === match.id) : products;

  return (
    <>
      <JsonLd
        data={[
          breadcrumbs([
            ["Home", "/"],
            ["Shop", "/shop"],
          ]),
          itemList(listed),
        ]}
      />
      <ShopClient categoryFromUrl={match?.id ?? null} />
    </>
  );
}
