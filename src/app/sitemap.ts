import type { MetadataRoute } from "next";
import { products } from "@/data/products";
import { SITE_URL } from "@/lib/brand";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/shop", ...products.map((p) => `/product/${p.id}`)].map((path) => ({
    url: `${SITE_URL}${path}`,
  }));
}
