import { productPath } from "@/lib/product-url";
import type { Product } from "@/data/products";
import { brand, SITE_DESCRIPTION, SITE_URL } from "@/lib/brand";

/** schema.org data. Ratings and stock levels are left out until they are real. */
const absolute = (url: string) => (url.startsWith("http") ? url : `${SITE_URL}${url}`);

export const store = {
  "@context": "https://schema.org",
  "@type": "OnlineStore",
  name: brand.name,
  url: SITE_URL,
  logo: absolute("/yarn/mark-dark.png"),
  description: SITE_DESCRIPTION,
  email: brand.email,
  telephone: `+${brand.whatsappNumber}`,
  sameAs: [brand.instagramUrl],
};

export const productSchema = (product: Product) => ({
  "@context": "https://schema.org",
  "@type": "Product",
  name: product.name,
  description: product.description,
  image: absolute(product.image),
  sku: product.cuid,
  brand: { "@type": "Brand", name: brand.name },
  offers: {
    "@type": "Offer",
    url: `${SITE_URL}${productPath(product)}`,
    price: product.price,
    priceCurrency: "INR",
  },
});

export const breadcrumbs = (items: [string, string][]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: `${SITE_URL}${path}`,
  })),
});

export const itemList = (list: Product[]) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  itemListElement: list.map((p, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: p.name,
    url: `${SITE_URL}${productPath(p)}`,
  })),
});
