import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { brand, formatPrice, SITE_DESCRIPTION } from "@/lib/brand";
import { PageShell } from "@/components/PageShell";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbs, productSchema } from "@/lib/seo";
import { ProductDetail } from "@/components/product/ProductDetail";
import { getCatalog, getProductById, pickRelated } from "@/lib/products/catalog";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) return { title: "Product not found" };

  const title = `${product.name} (${formatPrice(product.price)})`;
  const description = product.description ?? SITE_DESCRIPTION;
  return {
    title,
    description,
    alternates: { canonical: `/product/${product.id}` },
    openGraph: {
      type: "website",
      siteName: brand.name,
      locale: "en_IN",
      url: `/product/${product.id}`,
      title,
      description,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  const catalog = await getCatalog();
  const related = pickRelated(catalog, product);

  return (
    <PageShell>
      <JsonLd
        data={[
          productSchema(product),
          breadcrumbs([
            ["Home", "/"],
            ["Shop", "/shop"],
            [product.name, `/product/${product.id}`],
          ]),
        ]}
      />
      <ProductDetail product={product} related={related} />
    </PageShell>
  );
}
