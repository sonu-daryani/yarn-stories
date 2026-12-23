import Link from "next/link";
import { blankValues, categoryOptions, entityPage, productOptions } from "@/server/content-view";
import { hasStatus } from "@/server/entities";
import { EntityForm } from "../EntityForm";

export default async function NewEntity({ params }: { params: Promise<{ entity: string }> }) {
  const { entity } = await entityPage((await params).entity);
  return (
    <>
      <div className="page-title"><Link href={`/portal/c/${entity.key}`} className="back">← {entity.plural}</Link><h1>New {entity.label}</h1></div>
      <section className="panel"><EntityForm entity={entity.key} label={entity.label} id={null} fields={entity.fields} values={blankValues(entity)} categories={await categoryOptions()} products={await productOptions()} canPublish={hasStatus(entity)} /></section>
    </>
  );
}
