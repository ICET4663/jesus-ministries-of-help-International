"use client";

import Link from "next/link";
import { Field, FormMessage, SubmitButton } from "@/components/forms/form-parts";
import { useForm } from "@/components/forms/use-form";
import { requestPasswordReset, signIn } from "./actions";

export function LoginForm({ next }: { next?: string }) {
  const { state, pending, formProps } = useForm(signIn);
  const e = state.errors ?? {};
  return (
    <form {...formProps} className="space-y-5">
      {next && <input type="hidden" name="next" value={next} />}
      <Field label="Email" name="email" type="email" autoComplete="email" required error={e.email} />
      <Field label="Password" name="password" type="password" autoComplete="current-password" required error={e.password} />
      <FormMessage state={state} />
      <SubmitButton pending={pending} pendingText="Signing in…" className="btn-wine w-full">
        Sign in
      </SubmitButton>
      <p className="text-center text-base">
        <Link href="/admin/forgot-password" className="font-semibold text-wine-700 hover:underline">
          Forgot your password?
        </Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const { state, pending, formProps } = useForm(requestPasswordReset);
  return (
    <form {...formProps} className="space-y-5">
      <Field label="Email" name="email" type="email" autoComplete="email" required error={state.errors?.email} />
      <FormMessage state={state} />
      <SubmitButton pending={pending} className="btn-wine w-full">
        Send reset link
      </SubmitButton>
      <p className="text-center text-base">
        <Link href="/admin/login" className="font-semibold text-wine-700 hover:underline">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
