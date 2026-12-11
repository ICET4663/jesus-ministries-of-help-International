export type AppRole = "super_admin" | "admin" | "editor";

export type ServiceTime = { day: string; name: string; time: string };
export type CoreValue = { title: string; description: string };
export type BankAccount = {
  bank: string;
  account_name: string;
  account_number: string;
  purpose: string;
};
export type Socials = Partial<
  Record<"facebook" | "youtube" | "instagram" | "x" | "tiktok", string>
>;

export type SiteSettings = {
  church_name: string;
  short_name: string;
  tagline: string | null;
  address: string | null;
  phone_numbers: string[];
  whatsapp_number: string | null;
  email: string | null;
  service_times: ServiceTime[];
  socials: Socials;
  map_query: string | null;
  directions: string | null;
  welcome_title: string | null;
  welcome_message: string | null;
  welcome_signature: string | null;
  history: string | null;
  vision: string | null;
  mission: string | null;
  core_values: CoreValue[];
  statement_of_faith: string | null;
  giving_intro: string | null;
  bank_accounts: BankAccount[];
  hero_image_url: string | null;
  logo_url: string | null;
};

export const EVENT_CATEGORIES = {
  convention: "Convention",
  special_service: "Special Service",
  prayer_meeting: "Prayer Meeting",
  revival: "Revival",
  programme: "Programme",
  other: "Other",
} as const;
export type EventCategory = keyof typeof EVENT_CATEGORIES;

export type ChurchEvent = {
  id: string;
  slug: string;
  title: string;
  category: EventCategory;
  theme: string | null;
  scripture: string | null;
  summary: string | null;
  description: string | null;
  venue: string | null;
  start_date: string;
  end_date: string | null;
  time_note: string | null;
  ministering: string | null;
  flyer_url: string | null;
  registration_enabled: boolean;
  featured: boolean;
  published: boolean;
};

export type Sermon = {
  id: string;
  slug: string;
  title: string;
  minister: string | null;
  preached_on: string | null;
  scripture: string | null;
  description: string | null;
  category: string | null;
  topics: string[];
  youtube_url: string | null;
  audio_url: string | null;
  thumbnail_url: string | null;
  featured: boolean;
  published: boolean;
};

export const GALLERY_CATEGORIES = {
  services: "Church Services",
  worship: "Worship",
  conventions: "Conventions",
  special_programmes: "Special Programmes",
  outreach: "Community Outreach",
  celebrations: "Celebrations",
} as const;
export type GalleryCategory = keyof typeof GALLERY_CATEGORIES;

export type GalleryImage = {
  id: string;
  title: string | null;
  caption: string | null;
  category: GalleryCategory;
  image_url: string;
  taken_on: string | null;
};

export type Ministry = {
  id: string;
  slug: string;
  name: string;
  summary: string | null;
  description: string | null;
  leader: string | null;
  meeting_time: string | null;
  image_url: string | null;
  confirmed: boolean;
};

export type Leader = {
  id: string;
  name: string;
  title: string | null;
  bio: string | null;
  photo_url: string | null;
};

export type Testimony = {
  id: string;
  name: string | null;
  title: string;
  body: string;
  image_url: string | null;
  featured: boolean;
  created_at: string;
};

export type Announcement = {
  id: string;
  title: string;
  body: string | null;
  link_url: string | null;
  link_label: string | null;
};

/** Standard result returned by every form server action. */
export type FormState = {
  ok: boolean;
  message: string;
  errors?: Record<string, string>;
};

export const initialFormState: FormState = { ok: false, message: "" };
