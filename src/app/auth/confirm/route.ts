import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { serverClient } from "@/lib/supabase/server";

/**
 * Handles links in Supabase emails (staff invitations and password resets).
 * The email templates must point here; see README.md → "Email templates".
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next") ?? "/admin/account";
  const next = nextParam.startsWith("/admin") ? nextParam : "/admin";

  const supabase = await serverClient();
  let ok = false;
  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    ok = !error;
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;
  }

  const target = ok ? `${next}${next.includes("?") ? "&" : "?"}welcome=1` : "/admin/login?reason=link-expired";
  return NextResponse.redirect(new URL(target, origin));
}
