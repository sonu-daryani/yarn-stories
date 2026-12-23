import "server-only";
import { notFound } from "next/navigation";
import { requirePermission } from "./dal";
import { q } from "./db";
import { ENTITIES, formatLocalDate, type Entity, type Option } from "./entities";
import type { SessionAdmin } from "./session";

export async function entityPage(key: string): Promise<{ entity: Entity; me: SessionAdmin }> {
  const entity = ENTITIES[key];
  if (!entity) notFound();
  const me = await requirePermission(entity.permission);
  return { entity, me };
}

export async function categoryOptions(): Promise<Option[]> {
  return q<Option>("select id as value, name as label from categories order by sort_order, name");
}

// Public product ids (what the shop uses in links), for the reel's product picker.
export async function productOptions(): Promise<Option[]> {
  return q<Option>("select coalesce(legacy_cuid, id) as value, name as label from products where deleted_at is null order by name");
}

// Turns a database row into the strings the form inputs expect.
export function formValues(entity: Entity, source: Record<string, unknown>): Record<string, string | boolean> {
  const row = { ...source };
  entity.fromDb?.(row);
  const out: Record<string, string | boolean> = {};
  for (const f of entity.fields) {
    const v = row[f.kind === "media" ? f.name : f.col ?? f.name];
    if (v === null || v === undefined) { out[f.name] = f.kind === "checkbox" ? false : ""; continue; }
    if (f.kind === "checkbox") out[f.name] = Boolean(v);
    else if (f.kind === "money") out[f.name] = (Number(v) / 100).toFixed(2).replace(/\.00$/, "");
    else if (f.kind === "datetime") out[f.name] = formatLocalDate(v);
    else if (f.kind === "images") out[f.name] = (v as string[]).join("\n");
    else out[f.name] = String(v);
  }
  return out;
}

// Starting values for a new record.
export function blankValues(entity: Entity): Record<string, string | boolean> {
  const out: Record<string, string | boolean> = {};
  for (const f of entity.fields) {
    if (f.kind === "checkbox") out[f.name] = f.name === "is_active";
    else if (f.name === "status") out[f.name] = "DRAFT";
    else if (f.kind === "select" && f.required && Array.isArray(f.options)) out[f.name] = f.options[0].value;
    else out[f.name] = "";
  }
  return out;
}
