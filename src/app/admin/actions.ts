"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { coerceRow } from "@/lib/admin/coerce";
import { getResource } from "@/lib/admin/resources";
import { requireStaff } from "@/lib/auth";
import { TAGS } from "@/lib/data";
import { SITE_URL, isSupabaseConfigured } from "@/lib/env";
import { invalid, text } from "@/lib/form-utils";
import { serverClient } from "@/lib/supabase/server";
import { serviceClient } from "@/lib/supabase/service";
import type { AppRole, FormState } from "@/lib/types";

const SAVE_FAILED: FormState = { ok: false, message: "Could not save. Please try again." };

function safeNext(next: string | undefined) {
  return next && next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin";
}

// ===========================================================================
// Authentication
// ===========================================================================
export async function signIn(_: FormState, formData: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) {
    return { ok: false, message: "The website is not connected to Supabase yet. See the setup guide in README.md." };
  }
  const parsed = z
    .object({
      email: z.email("Please enter your email address."),
      password: z.string("Please enter your password.").min(1, "Please enter your password."),
    })
    .safeParse({ email: text(formData, "email"), password: formData.get("password") });
  if (!parsed.success) return invalid(parsed.error);

  const supabase = await serverClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error || !data.user) return { ok: false, message: "Incorrect email or password." };

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  if (!profile?.role) {
    await supabase.auth.signOut();
    return {
      ok: false,
      message: "Your account has not been given dashboard access yet. Please ask the church's Super Admin.",
    };
  }
  redirect(safeNext(text(formData, "next")));
}

export async function signOut() {
  if (isSupabaseConfigured) {
    const supabase = await serverClient();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}

export async function requestPasswordReset(_: FormState, formData: FormData): Promise<FormState> {
  const done: FormState = {
    ok: true,
    message: "If that email belongs to a staff account, a password reset link is on its way. Please check your inbox.",
  };
  if (!isSupabaseConfigured) return { ok: false, message: "The website is not connected to Supabase yet." };
  const parsed = z.object({ email: z.email("Please enter a valid email address.") }).safeParse({ email: text(formData, "email") });
  if (!parsed.success) return invalid(parsed.error);
  const supabase = await serverClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${SITE_URL}/auth/confirm?next=/admin/account`,
  });
  if (error) console.error("[auth] reset failed", error.message);
  return done;
}

export async function updateAccount(_: FormState, formData: FormData): Promise<FormState> {
  const staff = await requireStaff();
  const parsed = z
    .object({
      full_name: z.string().max(120).optional(),
      password: z.string().min(8, "Use at least 8 characters.").max(72).optional(),
      confirm: z.string().optional(),
    })
    .refine((v) => !v.password || v.password === v.confirm, { message: "The passwords do not match.", path: ["confirm"] })
    .safeParse({
      full_name: text(formData, "full_name"),
      password: (formData.get("password") as string) || undefined,
      confirm: (formData.get("confirm") as string) || undefined,
    });
  if (!parsed.success) return invalid(parsed.error);
  const supabase = await serverClient();
  if (parsed.data.full_name !== undefined) {
    const { error } = await supabase.from("profiles").update({ full_name: parsed.data.full_name }).eq("id", staff.id);
    if (error) return SAVE_FAILED;
  }
  if (parsed.data.password) {
    const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
    if (error) return { ok: false, message: `Could not change the password: ${error.message}` };
  }
  refresh();
  return { ok: true, message: "Your account has been updated." };
}

// ===========================================================================
// Generic content (events, sermons, gallery, announcements, ministries, leaders)
// ===========================================================================
export async function saveResource(key: string, id: string | null, _: FormState, formData: FormData): Promise<FormState> {
  await requireStaff("editor");
  const res = getResource(key);
  if (!res) return { ok: false, message: "Unknown content type." };

  const { row, errors } = coerceRow(res.fields, formData);
  if (Object.keys(errors).length) return { ok: false, message: "Please check the highlighted fields.", errors };

  const supabase = await serverClient();
  const query = id ? supabase.from(res.table).update(row).eq("id", id) : supabase.from(res.table).insert(row);
  const { error } = await query;
  if (error) {
    console.error(`[admin] save ${key} failed`, error);
    if (error.code === "23505") {
      return {
        ok: false,
        message: "That web address is already used by another item.",
        errors: { slug: "Please choose a different web address." },
      };
    }
    return SAVE_FAILED;
  }
  updateTag(res.tag);
  redirect(`/admin/${key}?saved=1`);
}

export async function deleteResource(key: string, id: string) {
  await requireStaff("editor");
  const res = getResource(key);
  if (!res) return;
  const supabase = await serverClient();
  const { error } = await supabase.from(res.table).delete().eq("id", id);
  if (error) console.error(`[admin] delete ${key} failed`, error);
  updateTag(res.tag);
  redirect(`/admin/${key}?deleted=1`);
}

/** Saves several gallery photos already uploaded to storage. */
export async function addGalleryPhotos(urls: string[], category: string, takenOn: string | null) {
  await requireStaff("editor");
  const cleaned = urls.filter((u) => /^https:\/\//.test(u)).slice(0, 100);
  if (!cleaned.length) return { ok: false, message: "No photos to save." };
  const supabase = await serverClient();
  const { error } = await supabase.from("gallery_images").insert(
    cleaned.map((image_url) => ({
      image_url,
      category,
      taken_on: takenOn && /^\d{4}-\d{2}-\d{2}$/.test(takenOn) ? takenOn : null,
    })),
  );
  if (error) {
    console.error("[admin] gallery bulk insert failed", error);
    return { ok: false, message: "Could not save the photos. Please try again." };
  }
  updateTag(TAGS.gallery);
  return { ok: true, message: `${cleaned.length} photo${cleaned.length === 1 ? "" : "s"} added to the gallery.` };
}

// ===========================================================================
// Testimonies
// ===========================================================================
export async function moderateTestimony(id: string, decision: "approve" | "reject" | "feature" | "unfeature" | "delete") {
  const staff = await requireStaff("editor");
  const supabase = await serverClient();

  if (decision === "delete") {
    const { data } = await supabase.from("testimonies").select("image_path").eq("id", id).maybeSingle();
    if (data?.image_path) await supabase.storage.from("submissions").remove([data.image_path]);
    await supabase.from("testimonies").delete().eq("id", id);
  } else if (decision === "approve") {
    const { data: t } = await supabase.from("testimonies").select("image_path, image_url").eq("id", id).maybeSingle();
    let image_url = t?.image_url ?? null;
    // Copy the visitor's private photo into the public media bucket.
    if (t?.image_path && !image_url) {
      const { data: file } = await supabase.storage.from("submissions").download(t.image_path);
      if (file) {
        const dest = `testimonies/${t.image_path.split("/").pop()}`;
        const { error } = await supabase.storage.from("media").upload(dest, file, { upsert: true, contentType: file.type });
        if (!error) image_url = supabase.storage.from("media").getPublicUrl(dest).data.publicUrl;
      }
    }
    await supabase
      .from("testimonies")
      .update({ status: "approved", image_url, reviewed_at: new Date().toISOString(), reviewed_by: staff.id })
      .eq("id", id);
  } else if (decision === "reject") {
    await supabase
      .from("testimonies")
      .update({ status: "rejected", featured: false, reviewed_at: new Date().toISOString(), reviewed_by: staff.id })
      .eq("id", id);
  } else {
    await supabase.from("testimonies").update({ featured: decision === "feature" }).eq("id", id);
  }
  updateTag(TAGS.testimonies);
  refresh();
}

// ===========================================================================
// Prayer requests & messages (admins only)
// ===========================================================================
const PRAYER_STATUSES = ["new", "praying", "answered", "closed"] as const;
const MESSAGE_STATUSES = ["new", "read", "replied", "archived"] as const;

export async function updatePrayerRequest(id: string, _: FormState, formData: FormData): Promise<FormState> {
  await requireStaff("admin");
  const status = text(formData, "status");
  if (!status || !PRAYER_STATUSES.includes(status as (typeof PRAYER_STATUSES)[number])) {
    return { ok: false, message: "Invalid status." };
  }
  const notes = text(formData, "notes")?.slice(0, 5000) ?? null;
  const supabase = await serverClient();
  const { error } = await supabase.from("prayer_requests").update({ status, notes }).eq("id", id);
  if (error) return SAVE_FAILED;
  refresh();
  return { ok: true, message: "Saved." };
}

export async function deletePrayerRequest(id: string) {
  await requireStaff("admin");
  const supabase = await serverClient();
  await supabase.from("prayer_requests").delete().eq("id", id);
  redirect("/admin/prayer-requests?deleted=1");
}

export async function setMessageStatus(id: string, status: string) {
  await requireStaff("admin");
  if (!MESSAGE_STATUSES.includes(status as (typeof MESSAGE_STATUSES)[number])) return;
  const supabase = await serverClient();
  await supabase.from("contact_messages").update({ status }).eq("id", id);
  refresh();
}

export async function deleteMessage(id: string) {
  await requireStaff("admin");
  const supabase = await serverClient();
  await supabase.from("contact_messages").delete().eq("id", id);
  refresh();
}

export async function deleteRegistration(id: string) {
  await requireStaff("editor");
  const supabase = await serverClient();
  await supabase.from("event_registrations").delete().eq("id", id);
  refresh();
}

export async function deleteSubscriber(id: string) {
  await requireStaff("admin");
  const supabase = await serverClient();
  await supabase.from("newsletter_subscribers").delete().eq("id", id);
  refresh();
}

// ===========================================================================
// Site settings (admins only)
// ===========================================================================
function lines(value: string | undefined) {
  return (value ?? "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
}

function pipeRows(value: string | undefined, keys: string[]) {
  return lines(value).map((line) => {
    const parts = line.split("|").map((p) => p.trim());
    return Object.fromEntries(keys.map((k, i) => [k, parts[i] ?? ""]));
  });
}

function httpsOrNull(v: string | undefined) {
  if (!v) return null;
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:" ? v : null;
  } catch {
    return null;
  }
}

export async function saveSettings(_: FormState, formData: FormData): Promise<FormState> {
  await requireStaff("admin");
  const t = (k: string) => text(formData, k) ?? null;

  const errors: Record<string, string> = {};
  const whatsapp = (text(formData, "whatsapp_number") ?? "").replace(/\D/g, "");
  if (whatsapp && (whatsapp.length < 10 || whatsapp.length > 15)) {
    errors.whatsapp_number = "Enter the number with country code, e.g. 2348060860446.";
  }
  const email = text(formData, "email");
  if (email && !z.email().safeParse(email).success) errors.email = "Please enter a valid email address.";

  const socials: Record<string, string> = {};
  for (const k of ["facebook", "youtube", "instagram", "x", "tiktok"]) {
    const v = text(formData, `social_${k}`);
    if (!v) continue;
    const ok = httpsOrNull(v);
    if (!ok) errors[`social_${k}`] = "Please paste the full link starting with https://";
    else socials[k] = ok;
  }
  for (const k of ["hero_image_url", "logo_url"]) {
    const v = text(formData, k);
    if (v && !httpsOrNull(v)) errors[k] = "Please upload an image or paste a full link.";
  }
  if (Object.keys(errors).length) return { ok: false, message: "Please check the highlighted fields.", errors };

  const row = {
    church_name: t("church_name") ?? "Jesus Ministries of Help International",
    short_name: t("short_name") ?? "House of Help",
    tagline: t("tagline"),
    address: t("address"),
    phone_numbers: lines(text(formData, "phone_numbers")).slice(0, 6),
    whatsapp_number: whatsapp || null,
    email: email ?? null,
    service_times: pipeRows(text(formData, "service_times"), ["day", "name", "time"]),
    socials,
    map_query: t("map_query"),
    directions: t("directions"),
    welcome_title: t("welcome_title"),
    welcome_message: t("welcome_message"),
    welcome_signature: t("welcome_signature"),
    history: t("history"),
    vision: t("vision"),
    mission: t("mission"),
    core_values: pipeRows(text(formData, "core_values"), ["title", "description"]),
    statement_of_faith: t("statement_of_faith"),
    giving_intro: t("giving_intro"),
    bank_accounts: pipeRows(text(formData, "bank_accounts"), ["bank", "account_name", "account_number", "purpose"]),
    hero_image_url: t("hero_image_url"),
    logo_url: t("logo_url"),
  };

  const supabase = await serverClient();
  const { error } = await supabase.from("site_settings").update(row).eq("id", 1);
  if (error) {
    console.error("[admin] settings save failed", error);
    return SAVE_FAILED;
  }
  updateTag(TAGS.settings);
  return { ok: true, message: "Settings saved. The website has been updated." };
}

// ===========================================================================
// Staff accounts (super admins only)
// ===========================================================================
const ROLES: AppRole[] = ["super_admin", "admin", "editor"];

export async function setUserRole(userId: string, role: string) {
  const staff = await requireStaff("super_admin");
  if (userId === staff.id) return; // cannot change your own role
  const value = role === "none" ? null : ROLES.includes(role as AppRole) ? role : undefined;
  if (value === undefined) return;
  const supabase = await serverClient();
  await supabase.from("profiles").update({ role: value }).eq("id", userId);
  refresh();
}

export async function inviteStaff(_: FormState, formData: FormData): Promise<FormState> {
  await requireStaff("super_admin");
  const parsed = z
    .object({
      email: z.email("Please enter a valid email address."),
      full_name: z.string().max(120).optional(),
      role: z.enum(["super_admin", "admin", "editor"], "Please choose a role."),
    })
    .safeParse({ email: text(formData, "email"), full_name: text(formData, "full_name"), role: text(formData, "role") });
  if (!parsed.success) return invalid(parsed.error);

  const admin = serviceClient();
  if (!admin) {
    return {
      ok: false,
      message:
        "Inviting from the dashboard needs SUPABASE_SERVICE_ROLE_KEY. Alternatively, invite the person from the Supabase dashboard (Authentication → Users), then set their role here.",
    };
  }
  const { data, error } = await admin.auth.admin.inviteUserByEmail(parsed.data.email, {
    redirectTo: `${SITE_URL}/auth/confirm?next=/admin/account`,
    data: { full_name: parsed.data.full_name ?? "" },
  });
  if (error || !data.user) {
    return { ok: false, message: `Could not send the invitation: ${error?.message ?? "unknown error"}` };
  }
  const { error: roleError } = await admin
    .from("profiles")
    .upsert({ id: data.user.id, email: parsed.data.email, full_name: parsed.data.full_name ?? "", role: parsed.data.role });
  if (roleError) return { ok: false, message: "The invitation was sent, but the role could not be set. Set it below." };
  return { ok: true, message: `Invitation sent to ${parsed.data.email}.` };
}
