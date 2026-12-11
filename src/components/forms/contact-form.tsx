"use client";

import { submitContact } from "@/app/actions";
import { Field, FormMessage, SpamGuard, SubmitButton } from "./form-parts";
import { useForm } from "./use-form";

export function ContactForm() {
  const { state, pending, formProps } = useForm(submitContact);
  const e = state.errors ?? {};
  return (
    <form {...formProps} className="relative space-y-5">
      <SpamGuard />
      <Field label="Full name" name="name" required autoComplete="name" maxLength={120} error={e.name} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Email" name="email" type="email" autoComplete="email" maxLength={200} error={e.email} />
        <Field label="Phone number" name="phone" type="tel" autoComplete="tel" maxLength={40} error={e.phone} />
      </div>
      <p className="-mt-2 text-sm text-ink-500">Please give at least one way for us to reply.</p>
      <Field label="Subject" name="subject" optional maxLength={200} error={e.subject} />
      <Field as="textarea" label="Message" name="message" required rows={6} maxLength={5000} error={e.message} />
      <FormMessage state={state} />
      <SubmitButton pending={pending}>Send message</SubmitButton>
    </form>
  );
}
