/** Product URLs look like /products/crochet-penguin-plushie-<cuid>. The cuid identifies the product. */
type Named = { name: string; cuid: string };

export function productSlug({ name, cuid }: Named): string {
  const words = name
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return words ? `${words}-${cuid}` : cuid;
}

export function productPath(product: Named): string {
  return `/products/${productSlug(product)}`;
}

/** The part after the last hyphen. */
export function cuidFromSlug(slug: string): string {
  return slug.slice(slug.lastIndexOf("-") + 1);
}
