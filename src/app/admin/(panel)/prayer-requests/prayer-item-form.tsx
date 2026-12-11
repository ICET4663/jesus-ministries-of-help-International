"use client";

import { useActionState, useId } from "react";
import { SubmitButton } from "@/components/forms/form-parts";
import { initialFormState, type FormState } from "@/lib/types";

const STATUSES = { new: "New", praying: "Praying", answered: "Answered", closed: "Closed" };

export function PrayerItemForm({
  action,
  status,
  notes,
}: {
  action: (s: FormState, fd: FormData) => Promise<FormState>;
  status: string;
  notes: string | null;
}) {
  const [state, formAction, pending] = useActionState(action, initialFormState);
  const id = useId();
  return (
    <form action={formAction} className="grid gap-3 sm:grid-cols-[12rem_1fr_auto] sm:items-start">
      <div>
        <label className="sr-only" htmlFor={`${id}-status`}>
          Status
        </label>
        <select id={`${id}-status`} name="status" defaultValue={status} className="field py-2">
          {Object.entries(STATUSES).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="sr-only" htmlFor={`${id}-notes`}>
          Private notes
        </label>
        <textarea id={`${id}-notes`} name="notes" defaultValue={notes ?? ""} rows={1} placeholder="Private notes for the prayer team" className="field py-2" maxLength={5000} />
      </div>
      <div className="flex items-center gap-3">
        <SubmitButton pending={pending} pendingText="Saving…" className="btn-wine min-h-11 py-2">
          Save
        </SubmitButton>
        {state.message && (
          <span role="status" className={state.ok ? "text-sm text-emerald-800" : "text-sm text-wine-700"}>
            {state.message}
          </span>
        )}
      </div>
    </form>
  );
}
