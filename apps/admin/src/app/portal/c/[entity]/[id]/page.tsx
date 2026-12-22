import Link from "next/link";
import { notFound } from "next/navigation";
import { removeEntityAction } from "@/app/actions/content";
import { categoryOptions, entityPage, formValues } from "@/server/content-view";
import { q } from "@/server/db";
import { EntityForm } from "../EntityForm";

export default async function EditEntity({ params }: { params: Promise<{ entity: string; id: string }> }) {
  const p = await params;
  const { entity } = await entityPage(p.entity);
  const [row] = await q<Record<string, unknown>>(entity.loadSql, [p.id]);
  if (!row) notFound();
  const removeLabel = entity.remove === "disable" ? "Disable" : "Delete";
  return (
    <>
      <div className="page-title"><Link href={`/portal/c/${entity.key}`} className="back">← {entity.plural}</Link><h1>Edit {entity.label}</h1></div>
      <div className="stack">
        <section className="panel"><EntityForm entity={entity.key} label={entity.label} id={p.id} fields={entity.fields} values={formValues(entity, row)} categories={await categoryOptions()} /></section>
        <section className="panel danger-zone">
          <div><b>{removeLabel} this {entity.label}</b><p className="muted">{entity.remove === "disable" ? "It stops working at checkout. You can switch it on again by editing it." : entity.remove === "soft" ? "It is hidden everywhere. The record is kept." : "This cannot be undone."}</p></div>
          <form action={removeEntityAction}><input type="hidden" name="entity" value={entity.key} /><input type="hidden" name="id" value={p.id} /><button className="small-button danger">{removeLabel}</button></form>
        </section>
      </div>
    </>
  );
}
