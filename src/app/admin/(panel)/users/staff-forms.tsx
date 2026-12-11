"use client";

import { Field, FormMessage, SubmitButton } from "@/components/forms/form-parts";
import { useForm } from "@/components/forms/use-form";
import { inviteStaff } from "../../actions";

export function InviteForm({ enabled }: { enabled: boolean }) {
  const { state, pending, formProps } = useForm(inviteStaff);
  const e = state.errors ?? {};
  return (
    <form {...formProps} className="grid gap-4 md:grid-cols-[1fr_1fr_14rem_auto] md:items-end">
      <Field label="Email" name="email" type="email" required error={e.email} />
      <Field label="Full name" name="full_name" optional error={e.full_name} />
      <Field label="Role" name="role" error={e.role}>
        <select id="f-role" name="role" defaultValue="editor" className="field">
          <option value="editor">Content Editor</option>
          <option value="admin">Administrator</option>
          <option value="super_admin">Super Admin</option>
        </select>
      </Field>
      <SubmitButton pending={pending} pendingText="Sending…" className="btn-wine" disabled={!enabled}>
        Send invitation
      </SubmitButton>
      {state.message && (
        <div className="md:col-span-4">
          <FormMessage state={state} />
        </div>
      )}
    </form>
  );
}
