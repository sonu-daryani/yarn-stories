import { productPath } from "@/lib/product-url";
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/brand";
import { getCategories, getProducts } from "@/lib/server/content";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);
  return [
    "/",
    "/shop",
    ...categories.map((c) => `/shop?category=${c.id}`),
    ...products.map(productPath),
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
  }));
}
