"use client";

import { Field, FormMessage, SubmitButton } from "@/components/forms/form-parts";
import { useForm } from "@/components/forms/use-form";
import { updateAccount } from "../../actions";

export function AccountForm({ name }: { name: string }) {
  const { state, pending, formProps } = useForm(updateAccount);
  const e = state.errors ?? {};
  return (
    <form {...formProps} className="space-y-5">
      <Field label="Your name" name="full_name" defaultValue={name} autoComplete="name" error={e.full_name} />
      <Field
        label="New password"
        name="password"
        type="password"
        autoComplete="new-password"
        optional
        hint="At least 8 characters. Leave blank to keep your current password."
        error={e.password}
      />
      <Field label="Confirm new password" name="confirm" type="password" autoComplete="new-password" optional error={e.confirm} />
      <FormMessage state={state} />
      <SubmitButton pending={pending} pendingText="Saving…" className="btn-wine">
        Save
      </SubmitButton>
    </form>
  );
}
