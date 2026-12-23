import Link from "next/link";
import { importCatalogAction } from "@/app/actions/content";
import { entityPage } from "@/server/content-view";
import { q } from "@/server/db";
import { can } from "@/server/permissions";
import { formatDate, formatMoney } from "@/server/format";
import type { Column } from "@/server/entities";

const STATUS_TONE: Record<string, string> = { PUBLISHED: "green", DRAFT: "gold", ARCHIVED: "gray" };

function cell(col: Column, row: Record<string, unknown>) {
  if (col.key === "discount") return row.discount_type === "PERCENT" ? `${row.discount_value}% off` : `${formatMoney(Number(row.discount_value) / 100)} off`;
  if (col.key === "uses") return row.max_uses ? `${row.used_count} of ${row.max_uses}` : String(row.used_count);
  const v = row[col.key];
  if (v === null || v === undefined || v === "") return "—";
  switch (col.fmt) {
    case "money": return formatMoney(Number(v) / 100);
    case "date": return formatDate(v as string);
    case "bool": return v ? "Yes" : "No";
    case "status": return <span className={`status ${STATUS_TONE[String(v)] ?? "gray"}`}><i />{String(v).charAt(0) + String(v).slice(1).toLowerCase()}</span>;
    default: return String(v);
  }
}

export default async function EntityList({ params, searchParams }: { params: Promise<{ entity: string }>; searchParams: Promise<{ saved?: string; published?: string; imported?: string; other?: string }> }) {
  const { entity, me } = await entityPage((await params).entity);
  const sp = await searchParams;
  const rows = await q<Record<string, unknown>>(entity.listSql);
  return (
    <>
      <div className="page-title row">
        <div><h1>{entity.plural}</h1></div>
        <div className="title-actions">
          {["products", "reels", "banners", "pages"].includes(entity.key) && can(me.role, "catalog.manage") && (
            <form action={importCatalogAction}><button className="small-button" title="Copies the shop's built-in products, categories, reels, home banners and policy pages into the admin. Safe to repeat.">Import current shop content</button></form>
          )}
          <Link href={`/portal/c/${entity.key}/new`} className="primary-button inline">+ New {entity.label}</Link>
        </div>
      </div>
      {sp.saved && <div className="form-ok">Saved. Anything still marked Draft is hidden from the shop until you publish it.</div>}
      {sp.published && <div className="form-ok">Published. It shows on the shop within a minute.</div>}
      {sp.imported && <div className="form-ok">Imported {sp.imported} new product{sp.imported === "1" ? "" : "s"} and {sp.other ?? 0} reels, banners and pages.</div>}
      <section className="panel">
        <div className="table-scroll"><table>
          <thead><tr>{entity.columns.map((c) => <th key={c.key}>{c.label.toUpperCase()}</th>)}<th /></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={String(r.id)}>
                {entity.columns.map((c, i) => <td key={c.key}>{i === 0 ? <Link className="row-link" href={`/portal/c/${entity.key}/${r.id}`}>{cell(c, r)}</Link> : cell(c, r)}</td>)}
                <td className="right"><Link className="small-button" href={`/portal/c/${entity.key}/${r.id}`}>Edit</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <div className="empty">Nothing here yet. {["products", "reels", "banners", "pages"].includes(entity.key) ? "Use Import current shop content to bring in what the shop shows today, or add one." : `Add your first ${entity.label}.`}</div>}
        </div>
      </section>
    </>
  );
}
