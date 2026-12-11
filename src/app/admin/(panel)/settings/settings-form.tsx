"use client";

import type { ReactNode } from "react";
import { MediaInput } from "@/components/admin/media-input";
import { Field, FormMessage, SubmitButton } from "@/components/forms/form-parts";
import { useForm } from "@/components/forms/use-form";
import type { SiteSettings } from "@/lib/types";
import { saveSettings } from "../../actions";

function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <fieldset className="rounded-2xl border border-wine-900/10 bg-white p-6 shadow-sm sm:p-8">
      <legend className="sr-only">{title}</legend>
      <h2 className="text-2xl font-semibold">{title}</h2>
      {description && <p className="mt-1 text-base text-ink-500">{description}</p>}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">{children}</div>
    </fieldset>
  );
}

const full = "lg:col-span-2";

export function SettingsForm({ s }: { s: SiteSettings }) {
  const { state, pending, formProps } = useForm(saveSettings);
  const e = state.errors ?? {};
  // Keep the visitor's edits after saving (the form only resets on success).
  return (
    <form {...formProps} onReset={(ev) => ev.preventDefault()} className="space-y-8">
      <Section title="Church identity">
        <Field label="Church name" name="church_name" defaultValue={s.church_name} required />
        <Field label="Also known as" name="short_name" defaultValue={s.short_name} required />
        <Field label="Tagline" name="tagline" defaultValue={s.tagline ?? ""} className={full} />
        <MediaInput name="logo_url" label="Logo" kind="image" folder="branding" defaultValue={s.logo_url} error={e.logo_url} hint="Square image works best. Leave empty to use the gold cross emblem." />
        <MediaInput name="hero_image_url" label="Home page background photo" kind="image" folder="branding" defaultValue={s.hero_image_url} error={e.hero_image_url} hint="A wide photo of worship or the auditorium. Shown softly behind the welcome text." />
      </Section>

      <Section title="Contact details" description="Shown in the footer, Contact page and Plan Your Visit page.">
        <Field as="textarea" label="Address" name="address" defaultValue={s.address ?? ""} rows={3} />
        <Field as="textarea" label="Phone numbers" name="phone_numbers" defaultValue={s.phone_numbers.join("\n")} rows={3} hint="One number per line." />
        <Field label="WhatsApp number" name="whatsapp_number" defaultValue={s.whatsapp_number ?? ""} hint="With country code, no + sign. e.g. 2348060860446" error={e.whatsapp_number} />
        <Field label="Email address" name="email" type="email" defaultValue={s.email ?? ""} error={e.email} />
        <Field label="Map location" name="map_query" defaultValue={s.map_query ?? ""} hint="The address as typed into Google Maps." className={full} />
        <Field as="textarea" label="Directions" name="directions" defaultValue={s.directions ?? ""} rows={3} hint="Landmarks and how to get there." className={full} />
      </Section>

      <Section title="Service times">
        <Field
          as="textarea"
          label="Services"
          name="service_times"
          className={full}
          rows={5}
          defaultValue={s.service_times.map((t) => [t.day, t.name, t.time].join(" | ")).join("\n")}
          hint="One service per line, as: Day | Service name | Time. Example: Sunday | Sunday Worship Service | 8:00 am"
        />
      </Section>

      <Section title="Social media" description="Paste the full link to each page. Leave blank to hide.">
        {(["facebook", "youtube", "instagram", "x", "tiktok"] as const).map((k) => (
          <Field
            key={k}
            label={k === "x" ? "X (Twitter)" : k[0].toUpperCase() + k.slice(1)}
            name={`social_${k}`}
            type="url"
            defaultValue={s.socials[k] ?? ""}
            placeholder="https://"
            error={e[`social_${k}`]}
          />
        ))}
      </Section>

      <Section title="About the church" description="Shown on the Home and About pages. Leave blank to show “To be provided”.">
        <Field as="textarea" label="History and background" name="history" defaultValue={s.history ?? ""} rows={8} className={full} />
        <Field as="textarea" label="Vision" name="vision" defaultValue={s.vision ?? ""} rows={4} />
        <Field as="textarea" label="Mission" name="mission" defaultValue={s.mission ?? ""} rows={4} />
        <Field
          as="textarea"
          label="Core values"
          name="core_values"
          className={full}
          rows={6}
          defaultValue={s.core_values.map((v) => [v.title, v.description].join(" | ")).join("\n")}
          hint="One value per line, as: Value | Short description"
        />
        <Field as="textarea" label="Statement of faith" name="statement_of_faith" defaultValue={s.statement_of_faith ?? ""} rows={10} className={full} />
      </Section>

      <Section title="Welcome message from the leadership">
        <Field label="Heading" name="welcome_title" defaultValue={s.welcome_title ?? ""} placeholder="Welcome from our Leadership" />
        <Field label="Signed by" name="welcome_signature" defaultValue={s.welcome_signature ?? ""} />
        <Field as="textarea" label="Message" name="welcome_message" defaultValue={s.welcome_message ?? ""} rows={8} className={full} />
      </Section>

      <Section title="Giving" description="Only enter account details that the church has verified.">
        <Field as="textarea" label="Giving introduction" name="giving_intro" defaultValue={s.giving_intro ?? ""} rows={4} className={full} />
        <Field
          as="textarea"
          label="Bank accounts"
          name="bank_accounts"
          className={full}
          rows={4}
          defaultValue={s.bank_accounts.map((a) => [a.bank, a.account_name, a.account_number, a.purpose].join(" | ")).join("\n")}
          hint="One account per line, as: Bank | Account name | Account number | Purpose (e.g. Tithes & Offerings)"
        />
      </Section>

      <div className="sticky bottom-0 z-10 -mx-4 space-y-3 border-t border-wine-900/10 bg-[#f7f3ee]/95 px-4 py-4 backdrop-blur sm:-mx-8 sm:px-8">
        <FormMessage state={state} />
        <SubmitButton pending={pending} pendingText="Saving…" className="btn-wine">
          Save church information
        </SubmitButton>
      </div>
    </form>
  );
}
