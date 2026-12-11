import { TAGS } from "../data";
import { EVENT_CATEGORIES, GALLERY_CATEGORIES } from "../types";

export type FieldType =
  | "text"
  | "textarea"
  | "longtext"
  | "date"
  | "datetime"
  | "checkbox"
  | "number"
  | "select"
  | "tags"
  | "url"
  | "image"
  | "audio"
  | "slug";

export type FieldDef = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  hint?: string;
  options?: Record<string, string>;
  defaultValue?: string | number | boolean;
  /** Field from which an empty slug is generated. */
  from?: string;
  maxLength?: number;
  /** Half-width on large screens. */
  half?: boolean;
};

export type ColumnDef = {
  name: string;
  label: string;
  kind?: "text" | "date" | "bool" | "image" | "option";
};

export type ResourceDef = {
  key: string;
  table: string;
  singular: string;
  plural: string;
  description: string;
  tag: string;
  titleField: string;
  orderBy: { column: string; ascending: boolean };
  fields: FieldDef[];
  columns: ColumnDef[];
  /** Public URL for a row, for "view on site" links. */
  publicPath?: (row: Record<string, unknown>) => string;
};

const published: FieldDef = {
  name: "published",
  label: "Show on the website",
  type: "checkbox",
  defaultValue: true,
};

export const RESOURCES: Record<string, ResourceDef> = {
  events: {
    key: "events",
    table: "events",
    singular: "Event",
    plural: "Events",
    description: "Conventions, special services, prayer meetings and other programmes.",
    tag: TAGS.events,
    titleField: "title",
    orderBy: { column: "start_date", ascending: false },
    publicPath: (r) => `/events/${r.slug}`,
    fields: [
      { name: "title", label: "Event title", type: "text", required: true, maxLength: 200 },
      { name: "slug", label: "Web address", type: "slug", from: "title", hint: "Leave blank to create it from the title." },
      { name: "category", label: "Type of event", type: "select", options: EVENT_CATEGORIES, defaultValue: "programme", half: true },
      { name: "theme", label: "Theme", type: "text", half: true, hint: "e.g. FAITHFUL GOD" },
      { name: "scripture", label: "Scripture", type: "text", half: true, hint: "e.g. Deuteronomy 7:9" },
      { name: "ministering", label: "Ministering", type: "text", half: true },
      { name: "start_date", label: "Start date", type: "date", required: true, half: true },
      { name: "end_date", label: "End date", type: "date", half: true, hint: "Leave blank for a one-day event." },
      { name: "time_note", label: "Time", type: "text", hint: "e.g. Daily, 5:00 pm" },
      { name: "venue", label: "Venue", type: "text" },
      { name: "summary", label: "Short summary", type: "textarea", maxLength: 400, hint: "One or two sentences shown on event cards." },
      { name: "description", label: "Full description", type: "longtext" },
      { name: "flyer_url", label: "Event flyer", type: "image" },
      { name: "registration_enabled", label: "Allow people to register / RSVP online", type: "checkbox" },
      { name: "featured", label: "Feature this event", type: "checkbox" },
      published,
    ],
    columns: [
      { name: "flyer_url", label: "", kind: "image" },
      { name: "title", label: "Title" },
      { name: "start_date", label: "Date", kind: "date" },
      { name: "category", label: "Type", kind: "option" },
      { name: "registration_enabled", label: "RSVP", kind: "bool" },
      { name: "published", label: "Live", kind: "bool" },
    ],
  },

  sermons: {
    key: "sermons",
    table: "sermons",
    singular: "Sermon",
    plural: "Sermons",
    description: "Video and audio teachings for the sermon library.",
    tag: TAGS.sermons,
    titleField: "title",
    orderBy: { column: "preached_on", ascending: false },
    publicPath: (r) => `/sermons/${r.slug}`,
    fields: [
      { name: "title", label: "Sermon title", type: "text", required: true, maxLength: 200 },
      { name: "slug", label: "Web address", type: "slug", from: "title", hint: "Leave blank to create it from the title." },
      { name: "minister", label: "Minister", type: "text", half: true },
      { name: "preached_on", label: "Date preached", type: "date", half: true },
      { name: "scripture", label: "Scripture", type: "text", half: true },
      { name: "category", label: "Category", type: "text", half: true, hint: "e.g. Sunday Service, Bible Study, Convention" },
      { name: "topics", label: "Topics", type: "tags", hint: "Separate with commas, e.g. Faith, Prayer, Healing" },
      { name: "description", label: "Description", type: "longtext" },
      { name: "youtube_url", label: "YouTube link", type: "url", hint: "Paste the link to the video on YouTube." },
      { name: "audio_url", label: "Audio recording", type: "audio", hint: "Upload an MP3 (up to 50 MB) or paste a link." },
      { name: "thumbnail_url", label: "Cover image", type: "image", hint: "Optional. The YouTube thumbnail is used if left empty." },
      { name: "featured", label: "Feature on the home page", type: "checkbox" },
      published,
    ],
    columns: [
      { name: "title", label: "Title" },
      { name: "minister", label: "Minister" },
      { name: "preached_on", label: "Date", kind: "date" },
      { name: "featured", label: "Featured", kind: "bool" },
      { name: "published", label: "Live", kind: "bool" },
    ],
  },

  gallery: {
    key: "gallery",
    table: "gallery_images",
    singular: "Photo",
    plural: "Gallery",
    description: "Photos from services, worship, conventions, outreach and celebrations.",
    tag: TAGS.gallery,
    titleField: "title",
    orderBy: { column: "created_at", ascending: false },
    fields: [
      { name: "image_url", label: "Photo", type: "image", required: true },
      { name: "title", label: "Title", type: "text", maxLength: 200 },
      { name: "caption", label: "Caption", type: "textarea", maxLength: 500 },
      { name: "category", label: "Album", type: "select", options: GALLERY_CATEGORIES, defaultValue: "services", half: true },
      { name: "taken_on", label: "Date taken", type: "date", half: true },
      published,
    ],
    columns: [
      { name: "image_url", label: "", kind: "image" },
      { name: "title", label: "Title" },
      { name: "category", label: "Album", kind: "option" },
      { name: "taken_on", label: "Date", kind: "date" },
      { name: "published", label: "Live", kind: "bool" },
    ],
  },

  announcements: {
    key: "announcements",
    table: "announcements",
    singular: "Announcement",
    plural: "Announcements",
    description: "Short notices shown in a banner at the top of every page.",
    tag: TAGS.announcements,
    titleField: "title",
    orderBy: { column: "created_at", ascending: false },
    fields: [
      { name: "title", label: "Announcement", type: "text", required: true, maxLength: 200 },
      { name: "body", label: "More detail", type: "textarea", maxLength: 2000 },
      { name: "link_url", label: "Link", type: "text", half: true, hint: "A page like /events or a full web address." },
      { name: "link_label", label: "Link text", type: "text", half: true, hint: "e.g. Register now" },
      { name: "starts_at", label: "Show from", type: "datetime", half: true, hint: "Leave blank to show immediately." },
      { name: "ends_at", label: "Hide after", type: "datetime", half: true, hint: "Leave blank to keep showing." },
      published,
    ],
    columns: [
      { name: "title", label: "Announcement" },
      { name: "starts_at", label: "From", kind: "date" },
      { name: "ends_at", label: "Until", kind: "date" },
      { name: "published", label: "Live", kind: "bool" },
    ],
  },

  ministries: {
    key: "ministries",
    table: "ministries",
    singular: "Ministry",
    plural: "Ministries",
    description: "Departments and ministry areas of the church.",
    tag: TAGS.ministries,
    titleField: "name",
    orderBy: { column: "sort_order", ascending: true },
    fields: [
      { name: "name", label: "Ministry name", type: "text", required: true, maxLength: 120 },
      { name: "slug", label: "Web address", type: "slug", from: "name" },
      { name: "summary", label: "Short summary", type: "textarea", maxLength: 400 },
      { name: "description", label: "Full description", type: "longtext" },
      { name: "leader", label: "Leader", type: "text", half: true },
      { name: "meeting_time", label: "Meeting time", type: "text", half: true },
      { name: "image_url", label: "Image", type: "image" },
      { name: "sort_order", label: "Display order", type: "number", defaultValue: 0, half: true, hint: "Lower numbers appear first." },
      {
        name: "confirmed",
        label: "Details confirmed by the church",
        type: "checkbox",
        hint: "Until ticked, the website shows “Details coming soon” for this ministry.",
      },
      published,
    ],
    columns: [
      { name: "name", label: "Ministry" },
      { name: "leader", label: "Leader" },
      { name: "sort_order", label: "Order" },
      { name: "confirmed", label: "Confirmed", kind: "bool" },
      { name: "published", label: "Live", kind: "bool" },
    ],
  },

  leaders: {
    key: "leaders",
    table: "leaders",
    singular: "Leader",
    plural: "Leadership",
    description: "Ministry leadership profiles shown on the About page.",
    tag: TAGS.leaders,
    titleField: "name",
    orderBy: { column: "sort_order", ascending: true },
    fields: [
      { name: "name", label: "Full name", type: "text", required: true, maxLength: 120 },
      { name: "title", label: "Title / role", type: "text", half: true },
      { name: "sort_order", label: "Display order", type: "number", defaultValue: 0, half: true },
      { name: "bio", label: "Short biography", type: "longtext" },
      { name: "photo_url", label: "Photo", type: "image" },
      published,
    ],
    columns: [
      { name: "photo_url", label: "", kind: "image" },
      { name: "name", label: "Name" },
      { name: "title", label: "Title" },
      { name: "sort_order", label: "Order" },
      { name: "published", label: "Live", kind: "bool" },
    ],
  },
};

export function getResource(key: string): ResourceDef | null {
  return Object.hasOwn(RESOURCES, key) ? RESOURCES[key] : null;
}
