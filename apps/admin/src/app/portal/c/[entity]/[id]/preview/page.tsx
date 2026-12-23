/* eslint-disable @next/next/no-img-element -- previews show arbitrary pasted links, so next/image cannot be used */
import Link from "next/link";
import { notFound } from "next/navigation";
import { setStatusAction } from "@/app/actions/content";
import { entityPage } from "@/server/content-view";
import { q } from "@/server/db";
import { hasStatus } from "@/server/entities";
import { formatMoney } from "@/server/format";
import { Markdown } from "@/lib/markdown";

type Row = Record<string, unknown>;
const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));

// A close copy of how each item looks on the shop. It reads the saved record, so
// unsaved edits are not shown: use Save and preview on the form.
function Body({ entity, row }: { entity: string; row: Row }) {
  switch (entity) {
    case "products": {
      const images = (row.image_urls as string[]) ?? [];
      const price = Number(row.price_minor) / 100;
      const was = row.compare_at_minor ? Number(row.compare_at_minor) / 100 : 0;
      return (
        <div className="pv-product">
          <div className="pv-card">
            <div className="pv-img">{images[0] ? <img src={images[0]} alt="" /> : <span>No photo</span>}{row.badge ? <em className="pv-badge">{str(row.badge)}</em> : null}</div>
            <div className="pv-card-body"><b>{str(row.name)}</b><div className="pv-price">{formatMoney(price)}{was > price && <s>{formatMoney(was)}</s>}</div></div>
          </div>
          <div className="pv-detail">
            <h2>{str(row.name)}</h2>
            <div className="pv-price big">{formatMoney(price)}{was > price && <s>{formatMoney(was)}</s>}</div>
            <p>{str(row.description) || "No description yet."}</p>
            <div className="pv-thumbs">{images.map((u) => <img key={u} src={u} alt="" />)}</div>
            <button type="button" className="primary-button" disabled>Add to cart</button>
          </div>
        </div>
      );
    }
    case "categories":
      return <div className="pv-pill"><span>{str(row.icon) || "•"}</span><b>{str(row.name)}</b></div>;
    case "banners": {
      const theme = str(row.theme).toLowerCase();
      return (
        <div className={`pv-hero ${theme}`}>
          <div className="pv-hero-text">
            {row.eyebrow ? <small>{str(row.eyebrow)}</small> : null}
            <h2>{str(row.title)} {row.highlight ? <i>{str(row.highlight)}</i> : null}</h2>
            {row.subtitle ? <p>{str(row.subtitle)}</p> : null}
            <div className="pv-ctas">{row.cta_label ? <span className="pv-cta">{str(row.cta_label)}</span> : null}{row.cta2_label ? <span className="pv-cta ghost">{str(row.cta2_label)}</span> : null}</div>
          </div>
          {row.image_url ? <img src={str(row.image_url)} alt={str(row.image_alt)} /> : null}
        </div>
      );
    }
    case "reels":
      return (
        <div className="pv-reel">
          <video src={`${str(row.video_url)}#t=0.1`} poster={str(row.poster_url) || undefined} controls muted playsInline preload="metadata" />
          <p>{str(row.caption)}</p>
        </div>
      );
    case "coupons":
      return <div className="pv-pill"><b>{str(row.code)}</b><span>{row.discount_type === "PERCENT" ? `${row.discount_value}% off` : `${formatMoney(Number(row.discount_value) / 100)} off`}</span></div>;
    default:
      return <article className="pv-article"><h1>{str(row.title)}</h1><div className="prose"><Markdown source={str(row.body)} /></div></article>;
  }
}

export default async function Preview({ params, searchParams }: { params: Promise<{ entity: string; id: string }>; searchParams: Promise<{ published?: string; unpublished?: string }> }) {
  const p = await params;
  const sp = await searchParams;
  const { entity } = await entityPage(p.entity);
  const [row] = await q<Row>(entity.loadSql, [p.id]);
  if (!row) notFound();
  const status = hasStatus(entity) ? str(row.status) : null;
  const live = status === "PUBLISHED";
  return (
    <>
      <div className="page-title row">
        <div><Link href={`/portal/c/${entity.key}/${p.id}`} className="back">← Back to editing</Link><h1>Preview</h1></div>
        {status && (
          <div className="title-actions">
            <span className={`status ${live ? "green" : status === "DRAFT" ? "gold" : "gray"}`}><i />{status.charAt(0) + status.slice(1).toLowerCase()}</span>
            <form action={setStatusAction}>
              <input type="hidden" name="entity" value={entity.key} /><input type="hidden" name="id" value={p.id} />
              <input type="hidden" name="status" value={live ? "DRAFT" : "PUBLISHED"} />
              <button className={`small-button ${live ? "outline" : "publish"}`}>{live ? "Unpublish" : "Publish"}</button>
            </form>
          </div>
        )}
      </div>
      {sp.published && <div className="form-ok">Published. It shows on the shop within a minute.</div>}
      {sp.unpublished && <div className="form-ok">Unpublished. It is hidden from the shop again.</div>}
      <div className={`pv-note ${live ? "live" : ""}`}>{live ? "This is live on the shop." : "Not live yet. Customers cannot see this until you publish it."}</div>
      <section className="panel pv-stage"><Body entity={entity.key} row={row} /></section>
    </>
  );
}
