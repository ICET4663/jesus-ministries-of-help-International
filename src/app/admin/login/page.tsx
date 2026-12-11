import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Notice } from "@/components/admin/admin-ui";
import { getStaff } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { LoginForm } from "../auth-forms";
import { AuthShell } from "../auth-shell";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  const sp = await searchParams;
  const reason = typeof sp.reason === "string" ? sp.reason : undefined;
  const next = typeof sp.next === "string" && sp.next.startsWith("/admin") ? sp.next : undefined;

  if (await getStaff()) redirect(next ?? "/admin");

  return (
    <AuthShell title="Staff sign in">
      {!isSupabaseConfigured && (
        <Notice>
          The dashboard is not connected to a database yet. Follow the Supabase setup steps in <strong>README.md</strong>{" "}
          to enable sign-in.
        </Notice>
      )}
      {reason === "no-access" && (
        <Notice>Please sign in with an account that has been given dashboard access.</Notice>
      )}
      {reason === "link-expired" && <Notice>That link has expired or was already used. Please request a new one.</Notice>}
      <LoginForm next={next} />
    </AuthShell>
  );
}
