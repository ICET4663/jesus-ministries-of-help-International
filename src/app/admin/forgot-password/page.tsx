import type { Metadata } from "next";
import { ForgotPasswordForm } from "../auth-forms";
import { AuthShell } from "../auth-shell";

export const metadata: Metadata = { title: "Reset password" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell title="Reset your password">
      <p className="mb-6 text-center text-base text-ink-700">
        Enter your staff email address and we will send you a link to choose a new password.
      </p>
      <ForgotPasswordForm />
    </AuthShell>
  );
}
