import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { isSupabaseConfigured } from "./env";
import { serverClient } from "./supabase/server";
import type { AppRole } from "./types";

export type Staff = {
  id: string;
  email: string;
  name: string;
  role: AppRole;
};

const RANK: Record<AppRole, number> = { editor: 1, admin: 2, super_admin: 3 };

export const ROLE_LABELS: Record<AppRole, string> = {
  super_admin: "Super Admin",
  admin: "Administrator",
  editor: "Content Editor",
};

export function hasRole(role: AppRole | null | undefined, min: AppRole) {
  return Boolean(role && RANK[role] >= RANK[min]);
}

/** The signed-in user, if they have dashboard access. Cached per request. */
export const getStaff = cache(async (): Promise<Staff | null> => {
  // Always evaluate per request, never at build time.
  await connection();
  if (!isSupabaseConfigured) return null;
  const supabase = await serverClient();
  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile?.role) return null;
  return {
    id: user.id,
    email: user.email ?? "",
    name: profile.full_name || user.email || "Staff member",
    role: profile.role as AppRole,
  };
});

/**
 * Use at the top of every admin page and server action. Redirects visitors
 * who are signed out, have no role, or have a lower role than required.
 */
export async function requireStaff(min: AppRole = "editor"): Promise<Staff> {
  const staff = await getStaff();
  if (!staff) redirect("/admin/login?reason=no-access");
  if (!hasRole(staff.role, min)) redirect("/admin?denied=1");
  return staff;
}
