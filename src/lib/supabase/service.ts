import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "../env";

/**
 * Service-role client. Bypasses Row Level Security, so it is used ONLY for
 * inviting staff accounts, after the caller has been verified as a super admin.
 * Returns null when SUPABASE_SERVICE_ROLE_KEY is not set.
 */
export function serviceClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!SUPABASE_URL || !key) return null;
  return createClient(SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
