import type { Permission } from "./permissions";

// One description per content type. The generic editor, list and save code read
// these, so adding a field is one line here. Column names only ever come from this
// file, never from the request.

export type Option = { value: string; label: string };
export type FieldKind = "text" | "textarea" | "number" | "money" | "select" | "checkbox" | "datetime" | "images" | "media";

export type Field = {
  name: string;
  label: string;
  kind: FieldKind;
  col?: string; // database column when it differs from name
  required?: boolean;
  blank?: boolean; // NOT NULL text column: store '' instead of null
  max?: number;
  min?: number;
  help?: string;
  options?: Option[] | "categories" | "products";
  slugFrom?: string;
  wide?: boolean;
  upper?: boolean;
  accept?: "image" | "video"; // what the upload picker takes for media and images fields
};

export type Column = { key: string; label: string; fmt?: "money" | "date" | "status" | "bool" | "text" };

export type Entity = {
  key: string;
  label: string;
  plural: string;
  table: string;
  permission: Permission;
  titleField: string;
  fields: Field[];
  listSql: string;
  columns: Column[];
  loadSql: string; // $1 = id
  remove: "soft" | "hard" | "disable";
  hasUpdated: boolean; // updated_at + updated_by_id
  hasPublished?: boolean; // published_at
  createdByCol?: string;
  authorCol?: string;
  // Converts between the form's friendly units and the stored ones.
  toDb?: (values: Record<string, unknown>) => string | null;
  fromDb?: (row: Record<string, unknown>) => void;
};

const STATUS: Option[] = [
  { value: "DRAFT", label: "Draft (hidden)" },
  { value: "PUBLISHED", label: "Published" },
  { value: "ARCHIVED", label: "Archived" },
];

export const hasStatus = (e: Entity) => e.fields.some((f) => f.name === "status");

export const ENTITIES: Record<string, Entity> = {
  products: {
    key: "products", label: "product", plural: "Products", table: "products", permission: "catalog.manage", titleField: "name",
    remove: "soft", hasUpdated: true,
    fields: [
      { name: "name", label: "Name", kind: "text", required: true, max: 140 },
      { name: "slug", label: "URL name", kind: "text", slugFrom: "name", max: 80, help: "Lowercase letters, numbers and dashes. Filled in from the name if left empty." },
      { name: "category_id", label: "Category", kind: "select", options: "categories" },
      { name: "price", label: "Price (₹)", kind: "money", col: "price_minor", required: true },
      { name: "compare_at", label: "Old price (₹)", kind: "money", col: "compare_at_minor", help: "Shown struck through when higher than the price." },
      { name: "badge", label: "Badge", kind: "text", max: 24, help: "For example bestseller or new." },
      { name: "stock", label: "In stock", kind: "number", min: 0, help: "Leave empty if you do not track stock." },
      { name: "sort_order", label: "Sort order", kind: "number", help: "Lower numbers come first." },
      { name: "status", label: "Status", kind: "select", options: STATUS, required: true },
      { name: "image_urls", label: "Photos", kind: "images", wide: true, help: "JPG, PNG or WebP, up to 10 MB each, up to 8. The first one is the main photo." },
      { name: "description", label: "Description", kind: "textarea", blank: true, max: 4000, wide: true },
    ],
    listSql: `select p.id, p.name, p.price_minor, p.badge, p.status::text as status, p.stock, c.name as category
                from products p left join categories c on c.id = p.category_id
               where p.deleted_at is null order by p.sort_order, p.name limit 500`,
    columns: [{ key: "name", label: "Product" }, { key: "category", label: "Category" }, { key: "price_minor", label: "Price", fmt: "money" }, { key: "stock", label: "Stock" }, { key: "status", label: "Status", fmt: "status" }],
    loadSql: "select * from products where id = $1 and deleted_at is null",
  },
  categories: {
    key: "categories", label: "category", plural: "Categories", table: "categories", permission: "catalog.manage", titleField: "name",
    remove: "hard", hasUpdated: true,
    fields: [
      { name: "name", label: "Name", kind: "text", required: true, max: 80 },
      { name: "slug", label: "URL name", kind: "text", slugFrom: "name", max: 80 },
      { name: "icon", label: "Icon", kind: "text", max: 8, help: "One emoji, shown next to the name." },
      { name: "parent_id", label: "Parent category", kind: "select", options: "categories" },
      { name: "sort_order", label: "Sort order", kind: "number" },
      { name: "status", label: "Status", kind: "select", options: STATUS, required: true },
      { name: "image_url", label: "Image", kind: "media", col: "image_id", wide: true },
      { name: "description", label: "Description", kind: "textarea", max: 1000, wide: true },
    ],
    listSql: `select c.id, c.name, c.icon, c.status::text as status, c.sort_order, (select count(*) from products p where p.category_id = c.id and p.deleted_at is null) as products
                from categories c order by c.sort_order, c.name limit 500`,
    columns: [{ key: "icon", label: "" }, { key: "name", label: "Category" }, { key: "products", label: "Products" }, { key: "sort_order", label: "Order" }, { key: "status", label: "Status", fmt: "status" }],
    loadSql: "select c.*, m.url as image_url from categories c left join media_assets m on m.id = c.image_id where c.id = $1",
  },
  coupons: {
    key: "coupons", label: "coupon", plural: "Coupons", table: "coupons", permission: "coupons.manage", titleField: "code",
    remove: "disable", hasUpdated: false, createdByCol: "created_by_id",
    fields: [
      { name: "code", label: "Code", kind: "text", required: true, max: 32, upper: true, help: "Letters, numbers, dash and underscore. Customers type this at checkout." },
      { name: "discount_type", label: "Discount type", kind: "select", required: true, options: [{ value: "PERCENT", label: "Percent off" }, { value: "FIXED", label: "Fixed amount off (₹)" }] },
      { name: "discount_value", label: "Discount value", kind: "number", required: true, min: 1, help: "Percent (1 to 100), or rupees for a fixed discount." },
      { name: "min_order", label: "Minimum order (₹)", kind: "money", col: "min_order_minor" },
      { name: "max_uses", label: "Total uses allowed", kind: "number", min: 1, help: "Leave empty for no limit." },
      { name: "starts_at", label: "Starts", kind: "datetime" },
      { name: "expires_at", label: "Expires", kind: "datetime" },
      { name: "is_active", label: "Active", kind: "checkbox" },
      { name: "description", label: "Note for the team", kind: "textarea", max: 300, wide: true },
    ],
    listSql: `select id, code, discount_type::text as discount_type, discount_value, used_count, max_uses, is_active, expires_at from coupons order by created_at desc limit 500`,
    columns: [{ key: "code", label: "Code" }, { key: "discount", label: "Discount" }, { key: "uses", label: "Used" }, { key: "expires_at", label: "Expires", fmt: "date" }, { key: "is_active", label: "Active", fmt: "bool" }],
    loadSql: "select * from coupons where id = $1",
    toDb: (v) => {
      if (v.discount_type === "PERCENT") {
        const n = Number(v.discount_value);
        if (!Number.isInteger(n) || n < 1 || n > 100) return "A percent discount must be a whole number from 1 to 100.";
      } else {
        const n = Number(v.discount_value);
        if (!Number.isInteger(n) || n < 1) return "A fixed discount must be a whole number of rupees.";
        v.discount_value = n * 100;
      }
      if (v.starts_at && v.expires_at && (v.expires_at as Date) <= (v.starts_at as Date)) return "The expiry must be after the start.";
      return null;
    },
    fromDb: (row) => {
      if (row.discount_type === "FIXED") row.discount_value = Number(row.discount_value) / 100;
    },
  },
  banners: {
    key: "banners", label: "banner", plural: "Banners", table: "banners", permission: "content.manage", titleField: "title",
    remove: "hard", hasUpdated: true, hasPublished: true,
    fields: [
      { name: "position", label: "Where it shows", kind: "select", required: true, options: [{ value: "HERO", label: "Home page hero" }, { value: "DEALS", label: "Deals strip" }] },
      { name: "theme", label: "Colour theme", kind: "select", required: true, options: [{ value: "CREAM", label: "Cream" }, { value: "ROSE", label: "Rose" }, { value: "SAGE", label: "Sage" }, { value: "DARK", label: "Dark" }] },
      { name: "eyebrow", label: "Small text above", kind: "text", max: 60 },
      { name: "title", label: "Headline", kind: "text", required: true, max: 120 },
      { name: "highlight", label: "Highlighted words", kind: "text", max: 60 },
      { name: "subtitle", label: "Sub-headline", kind: "textarea", max: 300, wide: true },
      { name: "image_url", label: "Image", kind: "media", col: "image_id", wide: true },
      { name: "image_alt", label: "Image description", kind: "text", max: 140 },
      { name: "cta_label", label: "Button text", kind: "text", max: 40 },
      { name: "cta_url", label: "Button link", kind: "text", max: 300, help: "A path like /shop or a full https link." },
      { name: "cta2_label", label: "Second button text", kind: "text", max: 40 },
      { name: "cta2_url", label: "Second button link", kind: "text", max: 300 },
      { name: "sort_order", label: "Sort order", kind: "number" },
      { name: "status", label: "Status", kind: "select", options: STATUS, required: true },
      { name: "ends_at", label: "Stop showing on", kind: "datetime" },
    ],
    listSql: `select id, title, position::text as position, status::text as status, sort_order, ends_at from banners order by position, sort_order limit 500`,
    columns: [{ key: "title", label: "Headline" }, { key: "position", label: "Position" }, { key: "ends_at", label: "Ends", fmt: "date" }, { key: "status", label: "Status", fmt: "status" }],
    loadSql: "select b.*, m.url as image_url from banners b left join media_assets m on m.id = b.image_id where b.id = $1",
  },
  reels: {
    key: "reels", label: "reel", plural: "Reels", table: "reels", permission: "content.manage", titleField: "caption",
    remove: "hard", hasUpdated: true,
    fields: [
      { name: "video_url", label: "Video", kind: "media", accept: "video", col: "video_id", required: true, wide: true, help: "MP4, WebM or MOV, up to 100 MB. Vertical 9:16 looks best. It plays muted on hover and with sound when opened." },
      { name: "poster_url", label: "Cover image", kind: "media", accept: "image", col: "poster_id", wide: true, help: "Shown before the video loads. The first frame is used when empty." },
      { name: "caption", label: "Caption", kind: "text", max: 120, wide: true },
      { name: "product_ref", label: "Shop this product", kind: "select", options: "products", help: "Adds a Shop button under the video." },
      { name: "sort_order", label: "Sort order", kind: "number" },
      { name: "status", label: "Status", kind: "select", options: STATUS, required: true },
    ],
    listSql: `select id, coalesce(caption, 'Untitled reel') as caption, status::text as status, sort_order from reels order by sort_order, created_at limit 500`,
    columns: [{ key: "caption", label: "Reel" }, { key: "sort_order", label: "Order" }, { key: "status", label: "Status", fmt: "status" }],
    loadSql: `select r.*, v.url as video_url, p.url as poster_url from reels r join media_assets v on v.id = r.video_id left join media_assets p on p.id = r.poster_id where r.id = $1`,
  },
  pages: {
    key: "pages", label: "page", plural: "Pages", table: "pages", permission: "content.manage", titleField: "title",
    remove: "soft", hasUpdated: true, hasPublished: true,
    fields: [
      { name: "title", label: "Title", kind: "text", required: true, max: 140 },
      { name: "slug", label: "URL name", kind: "text", slugFrom: "title", max: 80, help: "The page address is ksyarntales.com/this-name. Policy pages: privacy-policy, terms-and-conditions, shipping-policy, refund-and-return-policy." },
      { name: "status", label: "Status", kind: "select", options: STATUS, required: true },
      { name: "body", label: "Content", kind: "textarea", required: true, max: 60000, wide: true, help: "Markdown: # heading, **bold**, - list, [text](link)." },
      { name: "meta_title", label: "Search title", kind: "text", max: 70 },
      { name: "meta_description", label: "Search description", kind: "textarea", max: 170, wide: true },
    ],
    listSql: `select id, title, slug, status::text as status, updated_at from pages where deleted_at is null order by title limit 500`,
    columns: [{ key: "title", label: "Page" }, { key: "slug", label: "URL" }, { key: "updated_at", label: "Updated", fmt: "date" }, { key: "status", label: "Status", fmt: "status" }],
    loadSql: "select * from pages where id = $1 and deleted_at is null",
  },
  posts: {
    key: "posts", label: "blog post", plural: "Blog posts", table: "posts", permission: "content.manage", titleField: "title",
    remove: "soft", hasUpdated: true, hasPublished: true, authorCol: "author_id",
    fields: [
      { name: "title", label: "Title", kind: "text", required: true, max: 160 },
      { name: "slug", label: "URL name", kind: "text", slugFrom: "title", max: 80 },
      { name: "status", label: "Status", kind: "select", options: STATUS, required: true },
      { name: "image_url", label: "Cover image", kind: "media", col: "cover_id", wide: true },
      { name: "excerpt", label: "Short summary", kind: "textarea", max: 400, wide: true },
      { name: "body", label: "Story", kind: "textarea", required: true, max: 100000, wide: true, help: "Markdown: # heading, **bold**, - list, [text](link)." },
      { name: "meta_title", label: "Search title", kind: "text", max: 70 },
      { name: "meta_description", label: "Search description", kind: "textarea", max: 170, wide: true },
    ],
    listSql: `select p.id, p.title, p.slug, p.status::text as status, p.published_at, a.name as author
                from posts p left join admin_users a on a.id = p.author_id where p.deleted_at is null order by p.created_at desc limit 500`,
    columns: [{ key: "title", label: "Post" }, { key: "author", label: "Author" }, { key: "published_at", label: "Published", fmt: "date" }, { key: "status", label: "Status", fmt: "status" }],
    loadSql: "select p.*, m.url as image_url from posts p left join media_assets m on m.id = p.cover_id where p.id = $1 and p.deleted_at is null",
  },
};

// ───────── parsing, shared by the save action and the tests ─────────

export const slugify = (text: string) =>
  text.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

export function parseMoney(input: string): number | null | "bad" {
  const t = input.trim().replace(/,/g, "");
  if (!t) return null;
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(t)) return "bad";
  return Math.round(Number(t) * 100);
}

// A datetime-local value has no zone. The shop works in India, so it is read as IST.
export function parseLocalDate(input: string): Date | null | "bad" {
  const t = input.trim();
  if (!t) return null;
  const d = new Date(`${t.length === 16 ? `${t}:00` : t}+05:30`);
  return Number.isNaN(d.getTime()) ? "bad" : d;
}

export function formatLocalDate(value: unknown): string {
  if (!value) return "";
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(value as string));
  const g = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  return `${g("year")}-${g("month")}-${g("day")}T${g("hour")}:${g("minute")}`;
}

export const isSafeUrl = (u: string) => /^https:\/\/[^\s]+$/.test(u) && u.length <= 500;
export const isSafeLink = (u: string) => (/^\/[^\s/\\][^\s]*$/.test(u) || u === "/" || isSafeUrl(u)) && u.length <= 300;

// First URL segments the storefront already serves, so a page with one of these names could never be reached.
export const RESERVED_PAGE_SLUGS = new Set(["shop", "products", "account", "checkout", "login", "api", "sitemap-xml", "robots-txt", "manifest-webmanifest", "icon", "apple-icon", "_next"]);

export type Parsed = { values: Record<string, unknown>; error?: string };

export function parseForm(entity: Entity, get: (name: string) => string, categoryIds: Set<string>): Parsed {
  const values: Record<string, unknown> = {};
  for (const f of entity.fields) {
    const raw = get(f.name);
    const label = f.label;
    if (f.kind === "checkbox") { values[f.name] = raw === "on" || raw === "1"; continue; }
    if (f.kind === "images") {
      const urls = raw.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      if (urls.length > 8) return { values, error: `${label}: at most 8 links.` };
      if (urls.some((u) => !isSafeUrl(u))) return { values, error: `${label}: every line must be a full https link.` };
      values[f.name] = urls;
      continue;
    }
    let text = raw.trim();
    if (f.kind === "textarea" || f.kind === "text" || f.kind === "media") {
      if (f.max && text.length > f.max) return { values, error: `${label} is too long (${f.max} characters at most).` };
    }
    if (f.upper) text = text.toUpperCase();
    if (!text) {
      if (f.required) return { values, error: `${label} is required.` };
      // sort_order is NOT NULL in every table that has it; empty means "first".
      values[f.name] = f.blank ? "" : f.name === "sort_order" ? 0 : null;
      continue;
    }
    switch (f.kind) {
      case "text": case "textarea": values[f.name] = text; break;
      case "media":
        if (!isSafeUrl(text)) return { values, error: `${label} must be a full https link.` };
        values[f.name] = text;
        break;
      case "number": {
        const n = Number(text);
        if (!Number.isInteger(n) || Math.abs(n) > 2_000_000_000) return { values, error: `${label} must be a whole number.` };
        if (f.min !== undefined && n < f.min) return { values, error: `${label} must be at least ${f.min}.` };
        values[f.name] = n;
        break;
      }
      case "money": {
        const m = parseMoney(text);
        if (m === "bad") return { values, error: `${label} must be an amount like 349 or 349.50.` };
        values[f.name] = m;
        break;
      }
      case "datetime": {
        const d = parseLocalDate(text);
        if (d === "bad") return { values, error: `${label} is not a valid date.` };
        values[f.name] = d;
        break;
      }
      case "select": {
        if (f.options === "categories") {
          if (!categoryIds.has(text)) return { values, error: `${label}: choose one from the list.` };
        } else if (f.options === "products") {
          // Stored as the shop's public product id; a product that was removed later just shows no link.
          if (text.length > 64) return { values, error: `${label}: choose one from the list.` };
        } else if (!f.options?.some((o) => o.value === text)) return { values, error: `${label}: choose one from the list.` };
        values[f.name] = text;
        break;
      }
    }
    if (f.name.endsWith("_url") && f.kind === "text" && !isSafeLink(text)) return { values, error: `${label} must be a path like /shop or a full https link.` };
    if (f.name === "code" && !/^[A-Z0-9_-]{3,32}$/.test(text)) return { values, error: "The code can use letters, numbers, dash and underscore (3 to 32 characters)." };
  }
  const slugField = entity.fields.find((f) => f.slugFrom);
  const reservedSlug = entity.key === "pages" && slugField ? slugify(String(values[slugField.name] || values[slugField.slugFrom!] || "")) : "";
  if (reservedSlug && RESERVED_PAGE_SLUGS.has(reservedSlug)) return { values, error: `"${reservedSlug}" is used by the shop itself. Pick another URL name.` };
  if (slugField) {
    const given = String(values[slugField.name] ?? "");
    const slug = slugify(given || String(values[slugField.slugFrom!] ?? ""));
    if (!slug) return { values, error: "Could not make a URL name. Type one in." };
    values[slugField.name] = slug;
  }
  const problem = entity.toDb?.(values);
  if (problem) return { values, error: problem };
  return { values };
}
