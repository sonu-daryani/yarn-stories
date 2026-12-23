"use server";

import { createHash, randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { audit } from "@/server/audit";
import { requirePermission } from "@/server/dal";
import { exec, q, tx } from "@/server/db";
import { ENTITIES, hasStatus, parseForm, slugify, type Entity } from "@/server/entities";
import { requestMeta } from "@/server/request";

export type ContentState = { error?: string; values?: Record<string, string> };

function entityFor(key: string): Entity {
  const entity = ENTITIES[key];
  if (!entity) throw new Error("Unknown content type");
  return entity;
}

// A pasted image link becomes a media_assets row so banners, posts and categories
// can keep their image_id foreign keys. Real uploads replace this later.
async function mediaIdFor(url: string, adminId: string): Promise<string> {
  const key = `external/${createHash("sha256").update(url).digest("hex")}`;
  const filename = decodeURIComponent(url.split("?")[0].split("/").pop() || "image").slice(0, 120);
  const [row] = await q<{ id: string }>(
    `insert into media_assets (id, filename, storage_key, url, mime_type, size_bytes, status, uploaded_by_id)
     values ($1, $2, $3, $4, 'image/external', 0, 'READY', $5)
     on conflict (storage_key) do update set url = excluded.url
     returning id`,
    [randomUUID(), filename, key, url, adminId],
  );
  return row.id;
}

async function queueRevalidation(entity: Entity) {
  // The storefront reads this queue once it serves content from the database.
  await exec("insert into revalidation_outbox (id, tags) values ($1, $2)", [randomUUID(), [entity.key]]);
}

export async function saveEntityAction(_: ContentState, form: FormData): Promise<ContentState> {
  const entity = entityFor(String(form.get("entity") ?? ""));
  const me = await requirePermission(entity.permission);
  const { ip } = await requestMeta();
  const id = String(form.get("id") ?? "") || null;
  // Sent back with any error so the form keeps what was typed.
  const typed: Record<string, string> = Object.fromEntries(entity.fields.map((f) => [f.name, String(form.get(f.name) ?? "")]));
  const fail = (error: string): ContentState => ({ error, values: typed });

  const categoryIds = new Set((await q<{ id: string }>("select id from categories")).map((r) => r.id));
  const { values, error } = parseForm(entity, (n) => String(form.get(n) ?? ""), categoryIds);
  if (error) return fail(error);
  if (entity.key === "categories" && id && values.parent_id === id) return fail("A category cannot be its own parent.");

  // Resolve image links to media rows before building the statement.
  for (const f of entity.fields) {
    if (f.kind === "media") values[f.name] = values[f.name] ? await mediaIdFor(String(values[f.name]), me.adminId) : null;
  }

  const cols: string[] = [];
  const vals: unknown[] = [];
  for (const f of entity.fields) {
    cols.push(f.col ?? f.name);
    vals.push(values[f.name] ?? null);
  }
  const intent = String(form.get("intent") ?? "");
  if (intent === "publish" && hasStatus(entity)) values.status = "PUBLISHED";
  const published = values.status === "PUBLISHED";
  let savedId = id;

  try {
    if (id) {
      const sets = cols.map((c, i) => `"${c}" = $${i + 1}`);
      if (entity.hasUpdated) sets.push("updated_at = now()", `updated_by_id = $${vals.length + 1}`);
      if (entity.hasPublished && published) sets.push("published_at = coalesce(published_at, now())");
      const params = [...vals, ...(entity.hasUpdated ? [me.adminId] : []), id];
      const changed = await exec(
        `update ${entity.table} set ${sets.join(", ")} where id = $${params.length}${entity.remove === "soft" ? " and deleted_at is null" : ""}`,
        params,
      );
      if (changed !== 1) return fail("That record no longer exists.");
      await audit({ action: `${entity.key}.updated`, actorId: me.adminId, targetType: entity.table, targetId: id, ip });
    } else {
      const newId = randomUUID();
      savedId = newId;
      const allCols = ["id", ...cols];
      const allVals: unknown[] = [newId, ...vals];
      const ph = allVals.map((_, i) => `$${i + 1}`);
      if (entity.hasUpdated) {
        allCols.push("updated_at", "updated_by_id");
        allVals.push(me.adminId);
        ph.push("now()", `$${allVals.length}`);
      }
      if (entity.hasPublished && published) {
        allCols.push("published_at");
        ph.push("now()");
      }
      if (entity.createdByCol) {
        allCols.push(entity.createdByCol);
        allVals.push(me.adminId);
        ph.push(`$${allVals.length}`);
      }
      if (entity.authorCol) {
        allCols.push(entity.authorCol);
        allVals.push(me.adminId);
        ph.push(`$${allVals.length}`);
      }
      await exec(`insert into ${entity.table} (${allCols.map((c) => `"${c}"`).join(", ")}) values (${ph.join(", ")})`, allVals);
      await audit({ action: `${entity.key}.created`, actorId: me.adminId, targetType: entity.table, targetId: newId, ip });
    }
  } catch (err) {
    if ((err as { code?: string })?.code === "23505") return fail("That URL name or code is already used. Pick another.");
    throw err;
  }

  await queueRevalidation(entity);
  revalidatePath(`/portal/c/${entity.key}`);
  if (intent === "preview" && savedId) redirect(`/portal/c/${entity.key}/${savedId}/preview`);
  redirect(`/portal/c/${entity.key}?${published && intent === "publish" ? "published" : "saved"}=1`);
}

// Publish or take a record offline without touching its other fields.
export async function setStatusAction(form: FormData): Promise<void> {
  const entity = entityFor(String(form.get("entity") ?? ""));
  const me = await requirePermission(entity.permission);
  const { ip } = await requestMeta();
  const id = String(form.get("id") ?? "");
  const status = String(form.get("status") ?? "");
  if (!id || !hasStatus(entity) || !["DRAFT", "PUBLISHED"].includes(status)) return;

  const sets = ["status = $1"];
  if (entity.hasPublished && status === "PUBLISHED") sets.push("published_at = coalesce(published_at, now())");
  if (entity.hasUpdated) sets.push("updated_at = now()", "updated_by_id = $3");
  const params: unknown[] = [status, id, ...(entity.hasUpdated ? [me.adminId] : [])];
  await exec(`update ${entity.table} set ${sets.join(", ")} where id = $2${entity.remove === "soft" ? " and deleted_at is null" : ""}`, params);

  await audit({ action: status === "PUBLISHED" ? `${entity.key}.published` : `${entity.key}.unpublished`, actorId: me.adminId, targetType: entity.table, targetId: id, ip });
  await queueRevalidation(entity);
  revalidatePath(`/portal/c/${entity.key}`);
  redirect(`/portal/c/${entity.key}/${id}/preview?${status === "PUBLISHED" ? "published" : "unpublished"}=1`);
}

export async function removeEntityAction(form: FormData): Promise<void> {
  const entity = entityFor(String(form.get("entity") ?? ""));
  const me = await requirePermission(entity.permission);
  const { ip } = await requestMeta();
  const id = String(form.get("id") ?? "");
  if (!id) return;

  if (entity.remove === "soft") await exec(`update ${entity.table} set deleted_at = now() where id = $1`, [id]);
  else if (entity.remove === "hard") await exec(`delete from ${entity.table} where id = $1`, [id]);
  else await exec(`update ${entity.table} set is_active = false where id = $1`, [id]);

  await audit({ action: `${entity.key}.removed`, actorId: me.adminId, targetType: entity.table, targetId: id, ip });
  await queueRevalidation(entity);
  revalidatePath(`/portal/c/${entity.key}`);
  redirect(`/portal/c/${entity.key}`);
}

type CatalogResponse = {
  categories: { id: string; name: string; icon?: string }[];
};
type SiteContent = {
  reels: { videoUrl: string; posterUrl: string | null; caption: string; productCuid: string | null }[];
  pages?: { slug: string; title: string; body: string; metaDescription: string }[];
  slides: { eyebrow: string; title: string; highlight: string; description: string; image: string; imageAlt: string; ctaPrimary: { label: string; href: string }; ctaSecondary: { label: string; href: string } }[];
};
type ProductResponse = {
  products: { cuid: string; name: string; category: string; price: string | number; originalPrice?: string | number; image?: string; images?: string[]; description?: string; badge?: string }[];
};

// One-time copy of the storefront's current catalog into the products table.
// Safe to repeat: rows are matched on the storefront's own product id.
export async function importCatalogAction(): Promise<void> {
  const me = await requirePermission("catalog.manage");
  const { ip } = await requestMeta();
  const base = (process.env.STOREFRONT_URL || "https://ksyarntales.com").replace(/\/$/, "");
  const get = <T>(path: string) => fetch(`${base}${path}`, { cache: "no-store", signal: AbortSignal.timeout(15000) }).then((r) => r.json() as Promise<T>);
  const [cats, prods, site] = await Promise.all([
    get<CatalogResponse>("/api/categories"),
    get<ProductResponse>("/api/cj/products?size=100"),
    get<SiteContent>("/api/site-content").catch(() => ({ reels: [], slides: [] }) as SiteContent),
  ]);
  const abs = (u: string) => (/^https?:/.test(u) ? u : `${base}${u.startsWith("/") ? "" : "/"}${u}`);

  let added = 0;
  let addedOther = 0;
  const reelMedia: [string, string | null][] = [];
  for (const r of site.reels ?? []) reelMedia.push([abs(r.videoUrl), r.posterUrl ? abs(r.posterUrl) : null]);
  const reelIds = await Promise.all(reelMedia.map(async ([v, p]) => [await mediaIdFor(v, me.adminId), p ? await mediaIdFor(p, me.adminId) : null] as const));
  const slideImages = await Promise.all((site.slides ?? []).map((s) => mediaIdFor(abs(s.image), me.adminId)));
  await tx(async (c) => {
    for (const [i, r] of (site.reels ?? []).entries()) {
      const [videoId, posterId] = reelIds[i];
      const res = await c.query(
        `insert into reels (id, video_id, poster_id, caption, product_ref, sort_order, status, updated_at, updated_by_id)
         select $1, $2, $3, $4, $5, $6, 'PUBLISHED', now(), $7
          where not exists (select 1 from reels where video_id = $2)`,
        [randomUUID(), videoId, posterId, r.caption.slice(0, 120), r.productCuid, i, me.adminId],
      );
      addedOther += res.rowCount ?? 0;
    }
    for (const p of site.pages ?? []) {
      const res = await c.query(
        `insert into pages (id, slug, title, body, meta_description, status, published_at, updated_at, updated_by_id)
         values ($1, $2, $3, $4, $5, 'PUBLISHED', now(), now(), $6) on conflict (slug) do nothing`,
        [randomUUID(), p.slug.slice(0, 80), p.title.slice(0, 140), p.body.slice(0, 60000), p.metaDescription.slice(0, 170), me.adminId],
      );
      addedOther += res.rowCount ?? 0;
    }
    for (const [i, s] of (site.slides ?? []).entries()) {
      const res = await c.query(
        `insert into banners (id, position, eyebrow, title, highlight, subtitle, image_id, image_alt, cta_label, cta_url, cta2_label, cta2_url, theme, sort_order, status, published_at, updated_at, updated_by_id)
         select $1, 'HERO', $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'CREAM', $12, 'PUBLISHED', now(), now(), $13
          where not exists (select 1 from banners where position = 'HERO' and title = $3 and highlight = $4)`,
        [randomUUID(), s.eyebrow.slice(0, 60), s.title.slice(0, 120), s.highlight.slice(0, 60), s.description.slice(0, 300), slideImages[i], s.imageAlt.slice(0, 140), s.ctaPrimary.label.slice(0, 40), s.ctaPrimary.href.slice(0, 300), s.ctaSecondary.label.slice(0, 40), s.ctaSecondary.href.slice(0, 300), i, me.adminId],
      );
      addedOther += res.rowCount ?? 0;
    }
    let order = 0;
    for (const cat of cats.categories ?? []) {
      await c.query(
        `insert into categories (id, name, slug, icon, sort_order, status, updated_at, updated_by_id)
         values ($1, $2, $1, $3, $4, 'PUBLISHED', now(), $5) on conflict (id) do nothing`,
        [cat.id.slice(0, 60), String(cat.name).slice(0, 80), cat.icon?.slice(0, 8) ?? null, order++, me.adminId],
      );
    }
    order = 0;
    for (const p of prods.products ?? []) {
      const price = Math.round(Number(p.price) * 100);
      if (!p.cuid || !p.name || !Number.isFinite(price) || price < 0) continue;
      const original = p.originalPrice ? Math.round(Number(p.originalPrice) * 100) : null;
      const images = [...new Set([p.image, ...(p.images ?? [])].filter((u): u is string => !!u && /^https:\/\//.test(u)))].slice(0, 8);
      const res = await c.query(
        `insert into products (id, legacy_cuid, slug, name, description, category_id, price_minor, compare_at_minor, badge, image_urls, status, sort_order, updated_at, updated_by_id)
         values ($1, $2, $3, $4, $5, (select id from categories where id = $6), $7, $8, $9, $10, 'PUBLISHED', $11, now(), $12)
         on conflict (legacy_cuid) do nothing`,
        [randomUUID(), p.cuid, `${slugify(p.name)}-${p.cuid.slice(0, 5)}`, String(p.name).slice(0, 140), String(p.description ?? "").slice(0, 4000), p.category, price, original && original > price ? original : null, p.badge ? String(p.badge).slice(0, 24) : null, images, order++, me.adminId],
      );
      added += res.rowCount ?? 0;
    }
  });
  await audit({ action: "products.imported", actorId: me.adminId, ip, diff: { added, reelsAndBanners: addedOther } });
  for (const k of ["products", "categories", "reels", "banners", "pages"]) revalidatePath(`/portal/c/${k}`);
  redirect(`/portal/c/products?imported=${added}&other=${addedOther}`);
}
