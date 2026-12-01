import { products } from "@/data/products";
import { formatPrice } from "@/lib/brand";
import { ogCard, ogSize } from "@/lib/og/card";

export const alt = "Yarn Stories handmade crochet product";
export const size = ogSize;
export const contentType = "image/jpeg";

// Rendered at build time, so the photos do not have to be read on the server later.
export function generateStaticParams() {
  return products.map((p) => ({ id: p.id }));
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = products.find((p) => p.id === id) ?? products[0];
  // product.image may point at R2; the same file name exists under public/yarn.
  const file = product.image.split("/").pop();
  return ogCard({
    image: `yarn/${file}`,
    eyebrow: "Handmade crochet",
    title: product.name,
    footer: formatPrice(product.price),
  });
}
