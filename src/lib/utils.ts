const TZ = "Africa/Lagos";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Today's date (YYYY-MM-DD) in Nigeria. */
export function todayInLagos(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(now);
}

function parseDate(iso: string) {
  // Dates are stored as plain YYYY-MM-DD; noon UTC avoids timezone day shifts.
  return new Date(`${iso.slice(0, 10)}T12:00:00Z`);
}

export function formatDate(iso: string | null | undefined, opts?: Intl.DateTimeFormatOptions) {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
    ...opts,
  }).format(parseDate(iso));
}

export function formatDateRange(start: string, end?: string | null) {
  if (!end || end.slice(0, 10) === start.slice(0, 10)) return formatDate(start);
  const s = parseDate(start);
  const e = parseDate(end);
  const sameYear = s.getUTCFullYear() === e.getUTCFullYear();
  const sameMonth = sameYear && s.getUTCMonth() === e.getUTCMonth();
  if (sameMonth) {
    return `${s.getUTCDate()}–${formatDate(end)}`;
  }
  if (sameYear) {
    return `${formatDate(start, { year: undefined })} – ${formatDate(end)}`;
  }
  return `${formatDate(start)} – ${formatDate(end)}`;
}

export function dateParts(iso: string) {
  const d = parseDate(iso);
  return {
    day: String(d.getUTCDate()),
    month: new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" }).format(d),
    year: String(d.getUTCFullYear()),
  };
}

export function formatDateTime(iso: string | null | undefined) {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: TZ,
  }).format(new Date(iso));
}

/** Extracts the video id from any common YouTube URL format. */
export function youtubeId(url: string | null | undefined) {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.hostname === "youtu.be") return u.pathname.slice(1) || null;
    if (u.hostname.endsWith("youtube.com") || u.hostname.endsWith("youtube-nocookie.com")) {
      if (u.searchParams.get("v")) return u.searchParams.get("v");
      const m = u.pathname.match(/\/(?:embed|shorts|live|v)\/([\w-]{6,})/);
      if (m) return m[1];
    }
  } catch {
    // fall through
  }
  return /^[\w-]{11}$/.test(url) ? url : null;
}

/** "08060860446" -> "+234 806 086 0446" */
export function displayPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("0")) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  }
  return phone;
}

/** Phone number in international format for tel: links. */
export function telHref(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("0")) return `tel:+234${digits.slice(1)}`;
  return `tel:${phone.startsWith("+") ? "+" : ""}${digits}`;
}

export function whatsappHref(number: string | null | undefined, text?: string) {
  if (!number) return null;
  let digits = number.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("0")) digits = `234${digits.slice(1)}`;
  const q = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${digits}${q}`;
}

export function mapsEmbedSrc(query: string) {
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
}

export function mapsDirectionsHref(query: string) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`;
}

export function truncate(text: string | null | undefined, max = 160) {
  if (!text) return "";
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}

/** Removes characters that have special meaning in PostgREST filter strings. */
export function sanitizeSearch(q: string) {
  return q.replace(/[,()%*\\:."']/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
}
