import { productPath } from "@/lib/product-url";
import type { MetadataRoute } from "next";
import { categories, products } from "@/data/products";
import { SITE_URL } from "@/lib/brand";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    "/shop",
    ...categories.map((c) => `/shop?category=${c.id}`),
    ...products.map(productPath),
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
  }));
}
