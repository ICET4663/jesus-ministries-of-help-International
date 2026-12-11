"use server";

import { z } from "zod";
import { invalid, looksLikeSpam, text } from "@/lib/form-utils";
import { notifyStaff } from "@/lib/notify";
import { publicClient } from "@/lib/supabase/public";
import type { FormState } from "@/lib/types";

const NOT_CONNECTED: FormState = {
  ok: false,
  message:
    "The website is not yet connected to its database, so this form cannot be sent. Please call or WhatsApp the church instead.",
};

const FAILED: FormState = {
  ok: false,
  message: "Sorry, something went wrong while sending. Please try again, or call the church.",
};

const optionalEmail = z.email("Please enter a valid email address.").max(200).optional();

// ---------------------------------------------------------------------------
// Prayer requests (confidential)
// ---------------------------------------------------------------------------
const prayerSchema = z.object({
  name: z.string().max(120).optional(),
  contact: z.string().max(200).optional(),
  message: z
    .string("Please write your prayer request.")
    .min(5, "Please write a little more about your request.")
    .max(5000, "Please keep your request under 5,000 characters."),
});

export async function submitPrayerRequest(_: FormState, formData: FormData): Promise<FormState> {
  const ok: FormState = {
    ok: true,
    message:
      "Thank you. Your prayer request has been received and will be handled in confidence. We are standing with you in prayer.",
  };
  if (looksLikeSpam(formData)) return ok;
  const parsed = prayerSchema.safeParse({
    name: text(formData, "name"),
    contact: text(formData, "contact"),
    message: text(formData, "message"),
  });
  if (!parsed.success) return invalid(parsed.error);
  const db = publicClient();
  if (!db) return NOT_CONNECTED;
  const { error } = await db.from("prayer_requests").insert(parsed.data);
  if (error) {
    console.error("[prayer] insert failed", error);
    return FAILED;
  }
  await notifyStaff(
    "New prayer request received",
    ["A new prayer request has been submitted on the website.", "For confidentiality, the details are only shown in the dashboard."],
    "/admin/prayer-requests",
  );
  return ok;
}

// ---------------------------------------------------------------------------
// Contact form
// ---------------------------------------------------------------------------
const contactSchema = z
  .object({
    name: z.string("Please tell us your name.").min(1, "Please tell us your name.").max(120),
    email: optionalEmail,
    phone: z.string().max(40).optional(),
    subject: z.string().max(200).optional(),
    message: z
      .string("Please write your message.")
      .min(5, "Please write a little more.")
      .max(5000, "Please keep your message under 5,000 characters."),
  })
  .refine((v) => v.email || v.phone, {
    message: "Please give an email address or phone number so we can reply.",
    path: ["email"],
  });

export async function submitContact(_: FormState, formData: FormData): Promise<FormState> {
  const ok: FormState = { ok: true, message: "Thank you for reaching out. We will get back to you soon." };
  if (looksLikeSpam(formData)) return ok;
  const parsed = contactSchema.safeParse({
    name: text(formData, "name"),
    email: text(formData, "email"),
    phone: text(formData, "phone"),
    subject: text(formData, "subject"),
    message: text(formData, "message"),
  });
  if (!parsed.success) return invalid(parsed.error);
  const db = publicClient();
  if (!db) return NOT_CONNECTED;
  const { error } = await db.from("contact_messages").insert(parsed.data);
  if (error) {
    console.error("[contact] insert failed", error);
    return FAILED;
  }
  await notifyStaff(
    `New message from ${parsed.data.name}`,
    [`Subject: ${parsed.data.subject ?? "(none)"}`, "", parsed.data.message],
    "/admin/messages",
  );
  return ok;
}

// ---------------------------------------------------------------------------
// Testimonies (held for approval)
// ---------------------------------------------------------------------------
const testimonySchema = z.object({
  name: z.string().max(120).optional(),
  title: z
    .string("Please give your testimony a title.")
    .min(3, "Please give your testimony a title.")
    .max(200),
  body: z
    .string("Please share your testimony.")
    .min(20, "Please share a little more of your testimony (at least 20 characters).")
    .max(5000, "Please keep your testimony under 5,000 characters."),
  // Uploaded directly from the browser into the private "submissions" bucket.
  image_path: z
    .string()
    .regex(/^testimonies\/[\w-]+\.(jpe?g|png|webp)$/i, "The image upload was not valid.")
    .optional(),
});

export async function submitTestimony(_: FormState, formData: FormData): Promise<FormState> {
  const ok: FormState = {
    ok: true,
    message:
      "Thank you for sharing what God has done! Your testimony will appear on the website once it has been reviewed.",
  };
  if (looksLikeSpam(formData)) return ok;
  const parsed = testimonySchema.safeParse({
    name: text(formData, "name"),
    title: text(formData, "title"),
    body: text(formData, "body"),
    image_path: text(formData, "image_path"),
  });
  if (!parsed.success) return invalid(parsed.error);
  const db = publicClient();
  if (!db) return NOT_CONNECTED;
  const { error } = await db.from("testimonies").insert(parsed.data);
  if (error) {
    console.error("[testimony] insert failed", error);
    return FAILED;
  }
  await notifyStaff(
    "New testimony awaiting approval",
    [`Title: ${parsed.data.title}`, `From: ${parsed.data.name ?? "Anonymous"}`],
    "/admin/testimonies",
  );
  return ok;
}

// ---------------------------------------------------------------------------
// Event registration / RSVP
// ---------------------------------------------------------------------------
const rsvpSchema = z
  .object({
    event_id: z.uuid("This event is not open for registration."),
    full_name: z.string("Please enter your full name.").min(2, "Please enter your full name.").max(120),
    phone: z.string().max(40).optional(),
    email: optionalEmail,
    attendees: z.coerce
      .number("Please enter how many people are coming.")
      .int()
      .min(1, "At least 1 person.")
      .max(50, "For groups larger than 50, please call the church."),
    notes: z.string().max(1000).optional(),
  })
  .refine((v) => v.email || v.phone, {
    message: "Please give a phone number or email address.",
    path: ["phone"],
  });

export async function registerForEvent(_: FormState, formData: FormData): Promise<FormState> {
  const ok: FormState = {
    ok: true,
    message: "You are registered! We look forward to welcoming you. Come expecting, leave rejoicing!",
  };
  if (looksLikeSpam(formData)) return ok;
  const parsed = rsvpSchema.safeParse({
    event_id: text(formData, "event_id"),
    full_name: text(formData, "full_name"),
    phone: text(formData, "phone"),
    email: text(formData, "email"),
    attendees: text(formData, "attendees") ?? "1",
    notes: text(formData, "notes"),
  });
  if (!parsed.success) return invalid(parsed.error);
  const db = publicClient();
  if (!db) return NOT_CONNECTED;
  const { error } = await db.from("event_registrations").insert(parsed.data);
  if (error) {
    console.error("[rsvp] insert failed", error);
    // RLS rejects registrations for closed or past events.
    if (error.code === "42501") {
      return { ok: false, message: "Registration for this event is closed." };
    }
    return FAILED;
  }
  return ok;
}

// ---------------------------------------------------------------------------
// Newsletter
// ---------------------------------------------------------------------------
export async function subscribeNewsletter(_: FormState, formData: FormData): Promise<FormState> {
  const ok: FormState = { ok: true, message: "Thank you for subscribing! God bless you." };
  if (looksLikeSpam(formData)) return ok;
  const parsed = z
    .object({ email: z.email("Please enter a valid email address.").max(200) })
    .safeParse({ email: text(formData, "email")?.toLowerCase() });
  if (!parsed.success) return invalid(parsed.error);
  const db = publicClient();
  if (!db) return NOT_CONNECTED;
  const { error } = await db.from("newsletter_subscribers").insert(parsed.data);
  // 23505 = already subscribed; treat as success without revealing it.
  if (error && error.code !== "23505") {
    console.error("[newsletter] insert failed", error);
    return FAILED;
  }
  return ok;
}
