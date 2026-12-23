import type { Product } from "@/data/products";
import { categories as staticCategories, products as staticProducts } from "@/data/products";
import { reels as staticReels, type Reel } from "@/data/reels";
import { heroSlides as staticSlides, type HeroSlide } from "@/components/hero/hero-data";
import { sitePages, type SitePage } from "@/data/pages";
import { dbQuery, dbSchema } from "@/lib/server/db";

// Everything the shop shows that the owner edits in the admin portal. Each reader
// returns only published rows. When a table has no rows at all (nothing imported yet)
// or the database cannot be reached, the built-in content is used so the site never
// goes blank. Once rows exist, the database is the only source.

// dbSchema is already quoted.
const T = (name: string) => `${dbSchema}.${name}`;

export type CatalogCategory = { id: string; name: string; icon?: string; count?: number };

type ProductRow = {
  id: string; legacy_cuid: string | null; name: string; description: string; category_slug: string | null;
  price_minor: number; compare_at_minor: number | null; badge: string | null; image_urls: string[];
};

const BADGES = ["new", "sale", "bestseller"] as const;

function toProduct(r: ProductRow): Product {
  const price = r.price_minor / 100;
  const was = r.compare_at_minor ? r.compare_at_minor / 100 : undefined;
  const images = r.image_urls ?? [];
  return {
    cuid: r.legacy_cuid ?? r.id,
    name: r.name,
    category: r.category_slug ?? "",
    price,
    originalPrice: was && was > price ? was : undefined,
    rating: 0,
    reviews: 0,
    image: images[0] ?? "",
    images: images.length > 1 ? images : undefined,
    description: r.description || undefined,
    badge: BADGES.find((b) => b === r.badge),
    source: "static",
  };
}

const PRODUCT_SELECT = `select p.id, p.legacy_cuid, p.name, p.description, c.slug as category_slug, p.price_minor,
  p.compare_at_minor, p.badge, p.image_urls
  from ${T("products")} p left join ${T("categories")} c on c.id = p.category_id`;

async function hasRows(table: string, where = "true"): Promise<boolean> {
  const [row] = await dbQuery<{ n: string }>(`select count(*) as n from ${T(table)} where ${where}`);
  return Number(row.n) > 0;
}

export async function getProducts(): Promise<Product[]> {
  try {
    if (!(await hasRows("products", "deleted_at is null"))) return staticProducts;
    const rows = await dbQuery<ProductRow>(
      `${PRODUCT_SELECT} where p.status = 'PUBLISHED' and p.deleted_at is null order by p.sort_order, p.created_at`,
    );
    return rows.map(toProduct);
  } catch (error) {
    console.error("content read failed, using built-in content:", error);
    return staticProducts;
  }
}

/** Looks up by the public id: the old storefront id for imported products, else the row id. */
export async function getProduct(cuid: string): Promise<Product | null> {
  try {
    if (!(await hasRows("products", "deleted_at is null"))) return staticProducts.find((p) => p.cuid === cuid) ?? null;
    const [row] = await dbQuery<ProductRow>(
      `${PRODUCT_SELECT} where (p.legacy_cuid = $1 or p.id = $1) and p.status = 'PUBLISHED' and p.deleted_at is null`,
      [cuid],
    );
    return row ? toProduct(row) : null;
  } catch (error) {
    console.error("content read failed, using built-in content:", error);
    return staticProducts.find((p) => p.cuid === cuid) ?? null;
  }
}

export async function getCategories(): Promise<CatalogCategory[]> {
  try {
    if (!(await hasRows("categories"))) return staticCategories;
    const rows = await dbQuery<{ slug: string; name: string; icon: string | null; count: string }>(
      `select c.slug, c.name, c.icon,
         (select count(*) from ${T("products")} p where p.category_id = c.id and p.status = 'PUBLISHED' and p.deleted_at is null) as count
       from ${T("categories")} c where c.status = 'PUBLISHED' order by c.sort_order, c.name`,
    );
    return rows.map((r) => ({ id: r.slug, name: r.name, icon: r.icon ?? undefined, count: Number(r.count) }));
  } catch (error) {
    console.error("content read failed, using built-in content:", error);
    return staticCategories;
  }
}

const withStaticProducts = (): Reel[] =>
  staticReels.map((r) => ({ ...r, product: staticProducts.find((p) => p.cuid === r.productCuid) }));

export async function getReels(): Promise<Reel[]> {
  try {
    if (!(await hasRows("reels"))) return withStaticProducts();
    const rows = await dbQuery<{ id: string; video_url: string; poster_url: string | null; caption: string | null; product_ref: string | null }>(
      `select r.id, v.url as video_url, po.url as poster_url, r.caption, r.product_ref
         from ${T("reels")} r join ${T("media_assets")} v on v.id = r.video_id
         left join ${T("media_assets")} po on po.id = r.poster_id
        where r.status = 'PUBLISHED' order by r.sort_order, r.created_at`,
    );
    const out: Reel[] = [];
    for (const r of rows) {
      const product = r.product_ref ? (await getProduct(r.product_ref)) ?? undefined : undefined;
      out.push({ id: r.id, videoUrl: r.video_url, posterUrl: r.poster_url ?? undefined, caption: r.caption ?? "", productCuid: product?.cuid, product });
    }
    return out;
  } catch (error) {
    console.error("content read failed, using built-in content:", error);
    return withStaticProducts();
  }
}

// The hero only ever uses these looks, so every class name is written out in full for Tailwind.
const GRADIENTS: Record<string, string> = {
  CREAM: "from-[#3b241e] via-[#5a352d] to-[#94464b]/90",
  ROSE: "from-[#5a1f2b] via-[#7a2d3b] to-[#b4505c]/90",
  SAGE: "from-[#1f3a2e] via-[#2f5442] to-[#5c8a6e]/90",
  DARK: "from-[#1a1210] via-[#2b1d19] to-[#4a2f29]",
};

type BannerRow = {
  id: string; eyebrow: string | null; title: string; highlight: string | null; subtitle: string | null;
  image_url: string | null; image_alt: string | null; cta_label: string | null; cta_url: string | null;
  cta2_label: string | null; cta2_url: string | null; theme: string;
};

async function liveBanners(position: "HERO" | "DEALS"): Promise<BannerRow[] | null> {
  if (!(await hasRows("banners", `position = '${position}'`))) return null;
  return dbQuery<BannerRow>(
    `select b.id, b.eyebrow, b.title, b.highlight, b.subtitle, m.url as image_url, b.image_alt, b.cta_label, b.cta_url,
            b.cta2_label, b.cta2_url, b.theme::text as theme
       from ${T("banners")} b left join ${T("media_assets")} m on m.id = b.image_id
      where b.position = '${position}' and b.status = 'PUBLISHED' and (b.ends_at is null or b.ends_at > now())
      order by b.sort_order, b.created_at`,
  );
}

export async function getHeroSlides(): Promise<HeroSlide[]> {
  try {
    const rows = await liveBanners("HERO");
    if (!rows) return staticSlides;
    if (!rows.length) return [];
    return rows.map((b) => ({
      id: b.id,
      eyebrow: b.eyebrow ?? "",
      title: b.title,
      highlight: b.highlight ?? "",
      description: b.subtitle ?? "",
      image: b.image_url ?? staticSlides[0].image,
      imageAlt: b.image_alt ?? b.title,
      ctaPrimary: { label: b.cta_label || "Shop now", href: b.cta_url || "/shop" },
      ctaSecondary: { label: b.cta2_label || "Custom orders", href: b.cta2_url || "#custom" },
      accent: "from-rose-300/30",
      gradient: GRADIENTS[b.theme] ?? GRADIENTS.CREAM,
    }));
  } catch (error) {
    console.error("content read failed, using built-in content:", error);
    return staticSlides;
  }
}

export type DealsContent = { eyebrow: string; title: string; highlight: string; text: string; image: string; imageAlt: string; label: string; href: string | null };

/** The custom-orders strip. Null means use the built-in wording. */
export async function getDeals(): Promise<DealsContent | null> {
  try {
    const [b] = (await liveBanners("DEALS")) ?? [];
    if (!b) return null;
    return {
      eyebrow: b.eyebrow ?? "", title: b.title, highlight: b.highlight ?? "", text: b.subtitle ?? "",
      image: b.image_url ?? "", imageAlt: b.image_alt ?? "", label: b.cta_label ?? "", href: b.cta_url,
    };
  } catch (error) {
    console.error("content read failed, using built-in content:", error);
    return null;
  }
}

// Shop pages (privacy policy and so on). A page published in the admin portal wins over the
// built-in text with the same URL name; slugs that were never added there fall back.
export async function getPage(slug: string): Promise<SitePage | null> {
  const builtIn = sitePages.find((p) => p.slug === slug) ?? null;
  try {
    const [row] = await dbQuery<{ slug: string; title: string; body: string; meta_description: string | null }>(
      `select slug, title, body, meta_description from ${T("pages")} where slug = $1 and status = 'PUBLISHED' and deleted_at is null`,
      [slug],
    );
    if (row) return { slug: row.slug, title: row.title, body: row.body, metaDescription: row.meta_description ?? builtIn?.metaDescription ?? "" };
    // Unpublished or removed in the admin on purpose: do not fall back to the built-in text.
    const [hidden] = await dbQuery<{ n: string }>(`select count(*) as n from ${T("pages")} where slug = $1`, [slug]);
    return Number(hidden.n) > 0 ? null : builtIn;
  } catch (error) {
    console.error("content read failed, using built-in content:", error);
    return builtIn;
  }
}

/** Slugs of every page that is live, for the sitemap. */
export async function getPageSlugs(): Promise<string[]> {
  const slugs = new Set(sitePages.map((p) => p.slug));
  try {
    for (const r of await dbQuery<{ slug: string; status: string; deleted_at: Date | null }>(`select slug, status::text, deleted_at from ${T("pages")}`)) {
      if (r.status === "PUBLISHED" && !r.deleted_at) slugs.add(r.slug);
      else slugs.delete(r.slug);
    }
  } catch (error) {
    console.error("content read failed, using built-in content:", error);
  }
  return [...slugs];
}

/** Pages linked from the footer: everything live, built-in order first, then the rest by title. */
export async function getFooterPages(): Promise<{ slug: string; title: string }[]> {
  const builtIn = sitePages.map((p) => ({ slug: p.slug, title: p.title.replace("Frequently asked questions", "FAQ") }));
  try {
    const rows = await dbQuery<{ slug: string; title: string; status: string; deleted_at: Date | null }>(`select slug, title, status::text, deleted_at from ${T("pages")}`);
    const bySlug = new Map(builtIn.map((p) => [p.slug, p]));
    for (const r of rows) {
      if (r.status === "PUBLISHED" && !r.deleted_at) bySlug.set(r.slug, { slug: r.slug, title: r.title });
      else bySlug.delete(r.slug);
    }
    const order = builtIn.map((p) => p.slug);
    return [...bySlug.values()].sort((a, b) => {
      const ia = order.indexOf(a.slug), ib = order.indexOf(b.slug);
      return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib) || a.title.localeCompare(b.title);
    });
  } catch (error) {
    console.error("content read failed, using built-in content:", error);
    return builtIn;
  }
}
