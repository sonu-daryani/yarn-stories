"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveEntityAction, type ContentState } from "@/app/actions/content";
import type { Field, Option } from "@/server/entities";
import { MediaInput } from "./MediaInput";
import { RichText } from "./RichText";

type Props = {
  entity: string;
  label: string;
  id: string | null;
  fields: Field[];
  values: Record<string, string | boolean>;
  categories: Option[];
  products?: Option[];
  canPublish?: boolean;
  published?: boolean;
};

export function EntityForm({ entity, label, id, fields, values, categories, products = [], canPublish = false, published = false }: Props) {
  const [state, action, pending] = useActionState<ContentState, FormData>(saveEntityAction, {});
  // After a failed save, show what the user typed instead of the stored values.
  const typed = state.values;
  return (
    <form action={action} className="entity-form">
      <input type="hidden" name="entity" value={entity} />
      {id && <input type="hidden" name="id" value={id} />}
      {state.error && <div className="form-error wide" role="alert">{state.error}</div>}
      {fields.map((f) => {
        const options = f.options === "categories" ? categories.filter((c) => c.value !== id) : f.options === "products" ? products : f.options;
        const v = typed ? (f.kind === "checkbox" ? typed[f.name] === "on" : typed[f.name]) : values[f.name];
        if (f.kind === "richtext") {
          return (
            <div key={f.name} className={`field ${f.wide ? "wide" : ""}`}>
              <span>{f.label}{f.required && <b className="req"> *</b>}</span>
              <RichText name={f.name} value={String(v ?? "")} />
              {f.help && <small>{f.help}</small>}
            </div>
          );
        }
        if (f.kind === "media" || f.kind === "images") {
          return (
            <div key={f.name} className={`field ${f.wide ? "wide" : ""}`}>
              <span>{f.label}{f.required && <b className="req"> *</b>}</span>
              <MediaInput name={f.name} value={String(v ?? "")} multiple={f.kind === "images"} accept={f.accept ?? "image"} required={f.required} />
              {f.help && <small>{f.help}</small>}
            </div>
          );
        }
        return (
          <label key={f.name} className={`field ${f.wide ? "wide" : ""} ${f.kind === "checkbox" ? "check" : ""}`}>
            {f.kind === "checkbox" ? (
              <>
                <input type="checkbox" name={f.name} defaultChecked={Boolean(v)} />
                <span>{f.label}</span>
              </>
            ) : (
              <>
                <span>{f.label}{f.required && <b className="req"> *</b>}</span>
                {f.kind === "textarea" ? (
                  <textarea name={f.name} defaultValue={String(v ?? "")} rows={f.name === "body" ? 14 : 4} maxLength={f.max} required={f.required} />
                ) : f.kind === "select" ? (
                  <select name={f.name} defaultValue={String(v ?? "")} required={f.required}>
                    {!f.required && <option value="">None</option>}
                    {options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                ) : f.kind === "datetime" ? (
                  <input type="datetime-local" name={f.name} defaultValue={String(v ?? "")} />
                ) : (
                  <input
                    name={f.name}
                    type={f.kind === "number" ? "number" : "text"}
                    inputMode={f.kind === "money" ? "decimal" : undefined}
                    defaultValue={String(v ?? "")}
                    maxLength={f.max}
                    min={f.min}
                    required={f.required}
                    autoComplete="off"
                  />
                )}
                {f.help && <small>{f.help}</small>}
              </>
            )}
          </label>
        );
      })}
      <div className="form-actions wide">
        <button className="primary-button" disabled={pending}>{pending ? "Saving…" : id ? "Save changes" : canPublish ? "Save as draft" : `Create ${label}`}</button>
        {canPublish && <button name="intent" value="preview" className="small-button outline" disabled={pending}>Save and preview</button>}
        {canPublish && !published && <button name="intent" value="publish" className="small-button publish" disabled={pending}>Publish</button>}
        <Link href={`/portal/c/${entity}`} className="small-button">Cancel</Link>
      </div>
    </form>
  );
}
