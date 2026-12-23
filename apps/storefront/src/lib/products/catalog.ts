import type { Product } from "@/data/products";
import { getProduct, getProducts } from "@/lib/server/content";

/** Everything for sale, as published in the admin portal. */
export async function getCatalog(): Promise<Product[]> {
  return getProducts();
}

export async function getProductByCuid(cuid: string): Promise<Product | null> {
  return getProduct(cuid);
}

/** Same-category products first, backfilled with the rest of the catalog. */
export function pickRelated(
  catalog: Product[],
  product: Product,
  limit = 4
): Product[] {
  const others = catalog.filter((p) => p.cuid !== product.cuid);
  const sameCategory = others.filter((p) => p.category === product.category);
  const rest = others.filter((p) => p.category !== product.category);
  return [...sameCategory, ...rest].slice(0, limit);
}
