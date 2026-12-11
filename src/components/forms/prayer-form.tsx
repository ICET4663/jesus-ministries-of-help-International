"use client";

import { Lock } from "lucide-react";
import { submitPrayerRequest } from "@/app/actions";
import { Field, FormMessage, SpamGuard, SubmitButton } from "./form-parts";
import { useForm } from "./use-form";

export function PrayerForm() {
  const { state, pending, formProps } = useForm(submitPrayerRequest);
  const e = state.errors ?? {};
  return (
    <form {...formProps} className="relative space-y-5">
      <SpamGuard />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Your name" name="name" optional autoComplete="name" maxLength={120} error={e.name} />
        <Field
          label="Email or phone number"
          name="contact"
          optional
          maxLength={200}
          hint="Only if you would like someone to follow up with you."
          error={e.contact}
        />
      </div>
      <Field
        as="textarea"
        label="Your prayer request"
        name="message"
        required
        rows={7}
        maxLength={5000}
        placeholder="Share what you would like us to pray about…"
        error={e.message}
      />
      <div className="flex items-start gap-3 rounded-xl bg-gold-100 px-4 py-3 text-base text-ink-700">
        <Lock className="mt-1 size-5 shrink-0 text-gold-700" aria-hidden />
        <p>
          <strong className="text-ink-900">Your request is confidential.</strong> It goes only to authorised members
          of the church prayer team and is never published on this website.
        </p>
      </div>
      <FormMessage state={state} />
      <SubmitButton pending={pending}>Send prayer request</SubmitButton>
    </form>
  );
}
