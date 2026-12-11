import type { FieldDef } from "./resources";
import { slugify } from "../utils";

const LAGOS_OFFSET = "+01:00"; // Nigeria does not observe daylight saving time.

/** ISO timestamp -> value for <input type="datetime-local"> in Lagos time. */
export function toLagosInput(iso: string | null | undefined) {
  if (!iso) return "";
  const d = new Date(new Date(iso).getTime() + 60 * 60 * 1000);
  return d.toISOString().slice(0, 16);
}

export function fromLagosInput(local: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local)) return null;
  return new Date(`${local}:00${LAGOS_OFFSET}`).toISOString();
}

function isUrl(v: string) {
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Converts submitted form values into a database row, validating each field
 * according to its definition. Returns the row or a map of field errors.
 */
export function coerceRow(fields: FieldDef[], formData: FormData) {
  const row: Record<string, unknown> = {};
  const errors: Record<string, string> = {};

  for (const f of fields) {
    const raw = formData.get(f.name);
    const str = typeof raw === "string" ? raw.trim() : "";

    switch (f.type) {
      case "checkbox":
        row[f.name] = formData.get(f.name) === "on";
        continue;
      case "number": {
        if (str === "") {
          row[f.name] = typeof f.defaultValue === "number" ? f.defaultValue : 0;
        } else if (!/^-?\d+$/.test(str)) {
          errors[f.name] = "Please enter a whole number.";
        } else {
          row[f.name] = Number(str);
        }
        continue;
      }
      case "date":
        if (str && !/^\d{4}-\d{2}-\d{2}$/.test(str)) errors[f.name] = "Please choose a valid date.";
        row[f.name] = str || null;
        break;
      case "datetime": {
        const iso = str ? fromLagosInput(str) : null;
        if (str && !iso) errors[f.name] = "Please choose a valid date and time.";
        row[f.name] = iso;
        break;
      }
      case "select":
        if (str && f.options && !Object.hasOwn(f.options, str)) errors[f.name] = "Please choose an option from the list.";
        row[f.name] = str || (f.defaultValue as string) || null;
        break;
      case "tags":
        row[f.name] = Array.from(
          new Set(
            str
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean)
              .map((t) => t.slice(0, 40)),
          ),
        ).slice(0, 20);
        continue;
      case "url":
      case "image":
      case "audio":
        if (str && !isUrl(str)) errors[f.name] = "Please enter a full web address starting with https://";
        row[f.name] = str || null;
        break;
      case "slug": {
        const source = f.from ? String(formData.get(f.from) ?? "") : "";
        const slug = slugify(str || source);
        if (!slug) errors[f.name] = "Please enter a web address using letters and numbers.";
        row[f.name] = slug;
        continue;
      }
      default:
        if (f.maxLength && str.length > f.maxLength) errors[f.name] = `Please keep this under ${f.maxLength} characters.`;
        row[f.name] = str || null;
    }

    if (f.required && (row[f.name] === null || row[f.name] === "")) {
      errors[f.name] = `${f.label} is required.`;
    }
  }

  // Cross-field checks
  if (row.start_date && row.end_date && String(row.end_date) < String(row.start_date)) {
    errors.end_date = "The end date cannot be before the start date.";
  }
  if (row.starts_at && row.ends_at && String(row.ends_at) <= String(row.starts_at)) {
    errors.ends_at = "This must be after the “Show from” time.";
  }

  return { row, errors };
}
