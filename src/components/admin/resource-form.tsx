"use client";

import Link from "next/link";
import { Field, FormMessage, SubmitButton } from "@/components/forms/form-parts";
import { useForm } from "@/components/forms/use-form";
import { toLagosInput } from "@/lib/admin/coerce";
import type { FieldDef } from "@/lib/admin/resources";
import type { FormState } from "@/lib/types";
import { cn } from "@/lib/utils";
import { MediaInput } from "./media-input";

type Props = {
  fields: FieldDef[];
  values: Record<string, unknown> | null;
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  cancelHref: string;
  folder: string;
  submitLabel: string;
};

function initial(f: FieldDef, values: Props["values"]) {
  const v = values ? values[f.name] : f.defaultValue;
  if (v === null || v === undefined) return f.type === "checkbox" ? false : "";
  if (f.type === "tags" && Array.isArray(v)) return v.join(", ");
  if (f.type === "datetime") return toLagosInput(String(v));
  return v as string | number | boolean;
}

export function ResourceForm({ fields, values, action, cancelHref, folder, submitLabel }: Props) {
  const { state, pending, formProps } = useForm(action);
  const e = state.errors ?? {};

  return (
    <form {...formProps} className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        {fields.map((f) => {
          const value = initial(f, values);
          const span = f.half ? "" : "lg:col-span-2";
          const hint = f.hint;

          if (f.type === "image" || f.type === "audio") {
            return (
              <div key={f.name} className={span}>
                <MediaInput
                  name={f.name}
                  label={f.label}
                  kind={f.type}
                  defaultValue={String(value)}
                  required={f.required}
                  hint={hint}
                  error={e[f.name]}
                  folder={folder}
                />
              </div>
            );
          }
          if (f.type === "checkbox") {
            return (
              <div key={f.name} className={span}>
                <label className="flex min-h-12 cursor-pointer items-start gap-3 rounded-xl border border-ink-500/20 bg-white px-4 py-3">
                  <input
                    type="checkbox"
                    name={f.name}
                    defaultChecked={Boolean(value)}
                    className="mt-1 size-5 shrink-0 accent-wine-700"
                  />
                  <span>
                    <span className="block text-base font-semibold">{f.label}</span>
                    {hint && <span className="block text-sm text-ink-500">{hint}</span>}
                  </span>
                </label>
              </div>
            );
          }
          if (f.type === "select" && f.options) {
            return (
              <Field key={f.name} label={f.label} name={f.name} hint={hint} error={e[f.name]} className={span}>
                <select id={`f-${f.name}`} name={f.name} defaultValue={String(value)} className="field">
                  {Object.entries(f.options).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </Field>
            );
          }
          if (f.type === "textarea" || f.type === "longtext") {
            return (
              <Field
                key={f.name}
                as="textarea"
                label={f.label}
                name={f.name}
                hint={hint}
                error={e[f.name]}
                defaultValue={String(value)}
                rows={f.type === "longtext" ? 10 : 3}
                maxLength={f.maxLength}
                required={f.required}
                className={span}
              />
            );
          }
          const type =
            f.type === "date" ? "date" : f.type === "datetime" ? "datetime-local" : f.type === "number" ? "number" : f.type === "url" ? "url" : "text";
          return (
            <Field
              key={f.name}
              label={f.label + (f.required ? " *" : "")}
              name={f.name}
              type={type}
              hint={hint}
              error={e[f.name]}
              defaultValue={String(value)}
              maxLength={f.maxLength}
              className={cn(span)}
              placeholder={f.type === "slug" ? "created-from-the-title" : undefined}
            />
          );
        })}
      </div>
      <FormMessage state={state} />
      <div className="sticky bottom-0 -mx-6 flex flex-wrap gap-3 border-t border-wine-900/10 bg-white/95 px-6 py-4 backdrop-blur sm:-mx-8 sm:px-8">
        <SubmitButton pending={pending} pendingText="Saving…" className="btn-wine">
          {submitLabel}
        </SubmitButton>
        <Link href={cancelHref} className="btn-outline">
          Cancel
        </Link>
      </div>
    </form>
  );
}
