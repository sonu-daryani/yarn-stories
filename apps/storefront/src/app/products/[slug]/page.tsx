import { cuidFromSlug, productPath, productSlug } from "@/lib/product-url";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { brand, formatPrice, SITE_DESCRIPTION } from "@/lib/brand";
import { PageShell } from "@/components/PageShell";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbs, productSchema } from "@/lib/seo";
import { ProductDetail } from "@/components/product/ProductDetail";
import { getCatalog, getProductByCuid, pickRelated } from "@/lib/products/catalog";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductByCuid(cuidFromSlug(slug));
  if (!product) return { title: "Product not found" };

  const title = `${product.name} (${formatPrice(product.price)})`;
  const description = product.description ?? SITE_DESCRIPTION;
  return {
    title,
    description,
    alternates: { canonical: productPath(product) },
    openGraph: {
      type: "website",
      siteName: brand.name,
      locale: "en_IN",
      url: productPath(product),
      title,
      description,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductByCuid(cuidFromSlug(slug));

  if (!product) {
    notFound();
  }

  // One address per product: an outdated or hand-typed name goes to the current one.
  if (slug !== productSlug(product)) {
    permanentRedirect(productPath(product));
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
            [product.name, productPath(product)],
          ]),
        ]}
      />
      <ProductDetail product={product} related={related} />
    </PageShell>
  );
}
