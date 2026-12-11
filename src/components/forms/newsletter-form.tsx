"use client";

import { subscribeNewsletter } from "@/app/actions";
import { FormMessage, SpamGuard, SubmitButton } from "./form-parts";
import { useForm } from "./use-form";

export function NewsletterForm() {
  const { state, pending, formProps } = useForm(subscribeNewsletter);
  return (
    <form {...formProps} className="relative space-y-3">
      <SpamGuard />
      <div className="flex flex-col gap-3">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="Your email address"
          className="field border-cream-50/20 bg-cream-50/10 text-cream-50 placeholder:text-cream-100/60"
        />
        <SubmitButton pending={pending} className="btn-gold shrink-0" pendingText="Subscribing…">
          Subscribe
        </SubmitButton>
      </div>
      {state.message && (
        <div className="[&_div]:bg-cream-50">
          <FormMessage state={state} />
        </div>
      )}
    </form>
  );
}
