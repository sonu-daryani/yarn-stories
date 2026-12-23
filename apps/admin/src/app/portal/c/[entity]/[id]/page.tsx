import Link from "next/link";
import { notFound } from "next/navigation";
import { removeEntityAction, setStatusAction } from "@/app/actions/content";
import { categoryOptions, entityPage, formValues, productOptions } from "@/server/content-view";
import { q } from "@/server/db";
import { hasStatus } from "@/server/entities";
import { EntityForm } from "../EntityForm";

export default async function EditEntity({ params }: { params: Promise<{ entity: string; id: string }> }) {
  const p = await params;
  const { entity } = await entityPage(p.entity);
  const [row] = await q<Record<string, unknown>>(entity.loadSql, [p.id]);
  if (!row) notFound();
  const removeLabel = entity.remove === "disable" ? "Disable" : "Delete";
  const status = hasStatus(entity) ? String(row.status) : null;
  return (
    <>
      <div className="page-title row">
        <div><Link href={`/portal/c/${entity.key}`} className="back">← {entity.plural}</Link><h1>Edit {entity.label}</h1></div>
        {status && (
          <div className="title-actions">
            <span className={`status ${status === "PUBLISHED" ? "green" : status === "DRAFT" ? "gold" : "gray"}`}><i />{status.charAt(0) + status.slice(1).toLowerCase()}</span>
            <Link href={`/portal/c/${entity.key}/${p.id}/preview`} className="small-button outline">Preview</Link>
            <form action={setStatusAction}>
              <input type="hidden" name="entity" value={entity.key} /><input type="hidden" name="id" value={p.id} />
              <input type="hidden" name="status" value={status === "PUBLISHED" ? "DRAFT" : "PUBLISHED"} />
              <button className={`small-button ${status === "PUBLISHED" ? "outline" : "publish"}`}>{status === "PUBLISHED" ? "Unpublish" : "Publish"}</button>
            </form>
          </div>
        )}
      </div>
      <div className="stack">
        <section className="panel"><EntityForm entity={entity.key} label={entity.label} id={p.id} fields={entity.fields} values={formValues(entity, row)} categories={await categoryOptions()} products={await productOptions()} canPublish={hasStatus(entity)} published={status === "PUBLISHED"} /></section>
        <section className="panel danger-zone">
          <div><b>{removeLabel} this {entity.label}</b><p className="muted">{entity.remove === "disable" ? "It stops working at checkout. You can switch it on again by editing it." : entity.remove === "soft" ? "It is hidden everywhere. The record is kept." : "This cannot be undone."}</p></div>
          <form action={removeEntityAction}><input type="hidden" name="entity" value={entity.key} /><input type="hidden" name="id" value={p.id} /><button className="small-button danger">{removeLabel}</button></form>
        </section>
      </div>
    </>
  );
}
