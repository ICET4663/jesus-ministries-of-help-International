import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "../env";

let client: SupabaseClient | null = null;

/**
 * Cookie-free client for reading public content and accepting visitor
 * submissions. Row Level Security decides what it may read or insert.
 * Returns null when Supabase has not been configured yet.
 */
export function publicClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  client ??= createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}
