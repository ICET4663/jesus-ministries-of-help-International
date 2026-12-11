"use client";

import { registerForEvent } from "@/app/actions";
import { Field, FormMessage, SpamGuard, SubmitButton } from "./form-parts";
import { useForm } from "./use-form";

export function RsvpForm({ eventId }: { eventId: string }) {
  const { state, pending, formProps } = useForm(registerForEvent);
  const e = state.errors ?? {};
  return (
    <form {...formProps} className="relative space-y-5">
      <SpamGuard />
      <input type="hidden" name="event_id" value={eventId} />
      <Field label="Full name" name="full_name" required autoComplete="name" maxLength={120} error={e.full_name} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Phone number" name="phone" type="tel" autoComplete="tel" maxLength={40} error={e.phone} />
        <Field label="Email" name="email" type="email" autoComplete="email" maxLength={200} error={e.email} />
      </div>
      <Field
        label="Number of people attending"
        name="attendees"
        type="number"
        min={1}
        max={50}
        defaultValue={1}
        inputMode="numeric"
        error={e.attendees}
      />
      <Field as="textarea" label="Anything we should know?" name="notes" optional rows={3} maxLength={1000} error={e.notes} />
      {e.event_id && <p className="text-sm text-wine-600">{e.event_id}</p>}
      <FormMessage state={state} />
      <SubmitButton pending={pending} pendingText="Registering…">
        Register
      </SubmitButton>
    </form>
  );
}
