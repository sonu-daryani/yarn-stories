import type { Product } from "@/data/products";

export function ProductReviews({ product }: { product: Product }) {
  return (
    <p className="text-sm text-brand-muted">
      Written reviews for {product.name} are not available yet.
    </p>
  );
}
