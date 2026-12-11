import type { z } from "zod";
import type { FormState } from "./types";

/** Turns zod issues into { field: message } for display beside each input. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}

export function invalid(error: z.ZodError): FormState {
  return { ok: false, message: "Please check the highlighted fields.", errors: fieldErrors(error) };
}

/**
 * Simple bot protection: a hidden "website" field humans never fill in, and a
 * timestamp showing how long the form was open. Bots get a fake success.
 */
export function looksLikeSpam(formData: FormData) {
  if (String(formData.get("website") ?? "").trim() !== "") return true;
  const started = Number(formData.get("_started"));
  if (Number.isFinite(started) && started > 0 && Date.now() - started < 2500) return true;
  return false;
}

/** Reads a text field, returning undefined for blank values. */
export function text(formData: FormData, name: string) {
  const v = formData.get(name);
  if (typeof v !== "string") return undefined;
  const t = v.trim();
  return t === "" ? undefined : t;
}
