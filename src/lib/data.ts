import { cacheLife, cacheTag } from "next/cache";
import { DEFAULT_LEADERS, DEFAULT_SETTINGS, SAMPLE_EVENTS, SAMPLE_MINISTRIES } from "./defaults";
import { publicClient } from "./supabase/public";
import type {
  Announcement,
  ChurchEvent,
  GalleryImage,
  Leader,
  Ministry,
  Sermon,
  SiteSettings,
  Testimony,
} from "./types";
import { todayInLagos } from "./utils";

/** Cache tags. Admin actions call updateTag() with these after a change. */
export const TAGS = {
  settings: "settings",
  events: "events",
  sermons: "sermons",
  gallery: "gallery",
  ministries: "ministries",
  leaders: "leaders",
  testimonies: "testimonies",
  announcements: "announcements",
} as const;

function onError(what: string, error: unknown) {
  console.error(`[data] Failed to load ${what}:`, error);
  // Do not keep a failed result for long.
  cacheLife("seconds");
}

export async function getSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag(TAGS.settings);
  cacheLife("hours");
  const db = publicClient();
  if (!db) return DEFAULT_SETTINGS;
  const { data, error } = await db.from("site_settings").select("*").eq("id", 1).maybeSingle();
  if (error) onError("settings", error);
  if (!data) return DEFAULT_SETTINGS;
  const merged = { ...DEFAULT_SETTINGS } as Record<string, unknown>;
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    const value = (data as Record<string, unknown>)[key];
    if (value !== null && value !== undefined) merged[key] = value;
  }
  // Social links saved as blank fall back to the starter links.
  const savedSocials = (merged.socials ?? {}) as Record<string, string>;
  merged.socials = { ...DEFAULT_SETTINGS.socials };
  for (const [k, v] of Object.entries(savedSocials)) if (v) (merged.socials as Record<string, string>)[k] = v;
  return merged as SiteSettings;
}

export async function getEvents(): Promise<{ upcoming: ChurchEvent[]; past: ChurchEvent[] }> {
  "use cache";
  cacheTag(TAGS.events);
  cacheLife("hours");
  const db = publicClient();
  let events: ChurchEvent[] = SAMPLE_EVENTS;
  if (db) {
    const { data, error } = await db
      .from("events")
      .select("*")
      .eq("published", true)
      .order("start_date", { ascending: true });
    if (error) onError("events", error);
    events = (data as ChurchEvent[] | null) ?? [];
  }
  const today = todayInLagos();
  const upcoming = events.filter((e) => (e.end_date ?? e.start_date) >= today);
  const past = events.filter((e) => (e.end_date ?? e.start_date) < today).reverse();
  return { upcoming, past };
}

export async function getEvent(slug: string): Promise<{ event: ChurchEvent; isPast: boolean } | null> {
  "use cache";
  cacheTag(TAGS.events);
  cacheLife("hours");
  const db = publicClient();
  let event: ChurchEvent | null = null;
  if (!db) {
    event = SAMPLE_EVENTS.find((e) => e.slug === slug) ?? null;
  } else {
    const { data, error } = await db
      .from("events")
      .select("*")
      .eq("slug", slug)
      .eq("published", true)
      .maybeSingle();
    if (error) onError(`event ${slug}`, error);
    event = data as ChurchEvent | null;
  }
  if (!event) return null;
  return { event, isPast: (event.end_date ?? event.start_date) < todayInLagos() };
}

export async function getSermons(): Promise<Sermon[]> {
  "use cache";
  cacheTag(TAGS.sermons);
  cacheLife("hours");
  const db = publicClient();
  if (!db) return [];
  const { data, error } = await db
    .from("sermons")
    .select("*")
    .eq("published", true)
    .order("preached_on", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });
  if (error) onError("sermons", error);
  return (data as Sermon[] | null) ?? [];
}

export async function getSermon(slug: string): Promise<Sermon | null> {
  "use cache";
  cacheTag(TAGS.sermons);
  cacheLife("hours");
  const db = publicClient();
  if (!db) return null;
  const { data, error } = await db
    .from("sermons")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (error) onError(`sermon ${slug}`, error);
  return (data as Sermon | null) ?? null;
}

export async function getGallery(): Promise<GalleryImage[]> {
  "use cache";
  cacheTag(TAGS.gallery);
  cacheLife("hours");
  const db = publicClient();
  if (!db) return [];
  const { data, error } = await db
    .from("gallery_images")
    .select("id,title,caption,category,image_url,taken_on")
    .eq("published", true)
    .order("taken_on", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });
  if (error) onError("gallery", error);
  return (data as GalleryImage[] | null) ?? [];
}

export async function getMinistries(): Promise<Ministry[]> {
  "use cache";
  cacheTag(TAGS.ministries);
  cacheLife("hours");
  const db = publicClient();
  if (!db) return SAMPLE_MINISTRIES;
  const { data, error } = await db
    .from("ministries")
    .select("*")
    .eq("published", true)
    .order("sort_order")
    .order("name");
  if (error) onError("ministries", error);
  return (data as Ministry[] | null) ?? [];
}

export async function getLeaders(): Promise<Leader[]> {
  "use cache";
  cacheTag(TAGS.leaders);
  cacheLife("hours");
  const db = publicClient();
  if (!db) return DEFAULT_LEADERS;
  const { data, error } = await db
    .from("leaders")
    .select("id,name,title,bio,photo_url")
    .eq("published", true)
    .order("sort_order")
    .order("name");
  if (error) onError("leaders", error);
  const leaders = (data as Leader[] | null) ?? [];
  return leaders.length > 0 ? leaders : DEFAULT_LEADERS;
}

export async function getTestimonies(): Promise<Testimony[]> {
  "use cache";
  cacheTag(TAGS.testimonies);
  cacheLife("hours");
  const db = publicClient();
  if (!db) return [];
  const { data, error } = await db
    .from("testimonies")
    .select("id,name,title,body,image_url,featured,created_at")
    .eq("status", "approved")
    .order("featured", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) onError("testimonies", error);
  return (data as Testimony[] | null) ?? [];
}

export async function getAnnouncements(): Promise<Announcement[]> {
  "use cache";
  cacheTag(TAGS.announcements);
  // Announcements can start or expire at any time, so check often.
  cacheLife("minutes");
  const db = publicClient();
  if (!db) return [];
  const { data, error } = await db
    .from("announcements")
    .select("id,title,body,link_url,link_label")
    .order("created_at", { ascending: false })
    .limit(5);
  if (error) onError("announcements", error);
  return (data as Announcement[] | null) ?? [];
}
