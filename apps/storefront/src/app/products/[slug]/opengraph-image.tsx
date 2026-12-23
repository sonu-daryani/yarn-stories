import { cuidFromSlug, productSlug } from "@/lib/product-url";
import { getProduct, getProducts } from "@/lib/server/content";
import { formatPrice } from "@/lib/brand";
import { ogCard, ogSize } from "@/lib/og/card";

export const alt = "Yarn Stories handmade crochet product";
export const size = ogSize;
export const contentType = "image/jpeg";

// Rendered at build time, so the photos do not have to be read on the server later.
export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: productSlug(p) }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cuid = cuidFromSlug(slug);
  const product = (await getProduct(cuid)) ?? (await getProducts())[0];
  // The card is drawn from a copy under public/yarn. Photos added in the admin portal
  // have none, so those cards use the shop's default photo.
  const file = product.image.split("/").pop();
  const card = (image: string) =>
    ogCard({ image, eyebrow: "Handmade crochet", title: product.name, footer: formatPrice(product.price) });
  try {
    return await card(`yarn/${file}`);
  } catch {
    return card("yarn/keychains-hd.jpg");
  }
}
