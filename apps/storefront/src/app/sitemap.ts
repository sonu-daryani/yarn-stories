import { productPath } from "@/lib/product-url";
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/brand";
import { getCategories, getPageSlugs, getProducts } from "@/lib/server/content";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products, pages] = await Promise.all([getCategories(), getProducts(), getPageSlugs()]);
  return [
    "/",
    "/shop",
    ...categories.map((c) => `/shop?category=${c.id}`),
    ...products.map(productPath),
    ...pages.map((slug) => `/${slug}`),
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
  }));
}
