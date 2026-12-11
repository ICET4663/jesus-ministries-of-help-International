import type { Metadata } from "next";
import { AdminHeader } from "@/components/admin/admin-ui";
import { requireStaff } from "@/lib/auth";
import { DEFAULT_SETTINGS } from "@/lib/defaults";
import { serverClient } from "@/lib/supabase/server";
import type { SiteSettings } from "@/lib/types";
import { SettingsForm } from "./settings-form";

export const metadata: Metadata = { title: "Church Information" };

export default async function SettingsPage() {
  await requireStaff("admin");
  const supabase = await serverClient();
  const { data } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
  // Fields never saved before fall back to the starter values.
  const s = { ...DEFAULT_SETTINGS } as Record<string, unknown>;
  for (const [k, v] of Object.entries(data ?? {})) if (v !== null && k in DEFAULT_SETTINGS) s[k] = v;
  const savedSocials = (s.socials ?? {}) as Record<string, string>;
  s.socials = { ...DEFAULT_SETTINGS.socials };
  for (const [k, v] of Object.entries(savedSocials)) if (v) (s.socials as Record<string, string>)[k] = v;

  return (
    <>
      <AdminHeader
        title="Church Information"
        description="Contact details, service times, about-the-church text, giving details and branding. Changes appear on the website immediately."
      />
      <SettingsForm s={s as SiteSettings} />
    </>
  );
}
