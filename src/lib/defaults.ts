import type { ChurchEvent, Leader, Ministry, SiteSettings } from "./types";

/**
 * Content used when the database has no value yet (or when Supabase is not
 * connected). Only facts given in the project brief appear here; everything
 * else is left empty so the website shows a "to be provided" placeholder.
 */
export const DEFAULT_SETTINGS: SiteSettings = {
  church_name: "Jesus Ministries of Help International",
  short_name: "House of Help",
  tagline: "A place of faith, hope, transformation and divine encounters.",
  address: "81, Irowo Street, 6 Ogbese Ijapo,\nAkure, Ondo State, Nigeria.",
  phone_numbers: ["08060860446", "07065368975"],
  whatsapp_number: "2348060860446",
  email: null,
  service_times: [],
  socials: {
    facebook: "https://www.facebook.com/profile.php?id=100064159504481",
    // Search for the channel name until the exact channel link is supplied
    // (staff can paste it under Admin → Church information → Social media).
    youtube: "https://www.youtube.com/results?search_query=Jesus+Ministries+of+Help",
  },
  map_query: "81 Irowo Street, Ijapo, Akure, Ondo State, Nigeria",
  directions: null,
  welcome_title: null,
  welcome_message: null,
  welcome_signature: null,
  history: null,
  vision: null,
  mission: null,
  core_values: [],
  statement_of_faith: null,
  giving_intro: null,
  bank_accounts: [],
  hero_image_url: null,
  logo_url: null,
};

/**
 * Shown under "Ministry Leadership" until staff add leaders in the dashboard.
 * The first entry's photo also appears beside the welcome message.
 */
export const DEFAULT_LEADERS: Leader[] = [
  {
    id: "default-pastor-in-charge",
    name: "Pastor in Charge",
    title: "Jesus Ministries of Help International",
    bio: null,
    photo_url: "/images/pastor-in-charge.jpg",
  },
];

export const SAMPLE_EVENTS: ChurchEvent[] = [
  {
    id: "sample-convention-2026",
    slug: "convention-2026-faithful-god",
    title: "2026 Convention: Faithful God",
    category: "convention",
    theme: "FAITHFUL GOD",
    scripture: "Deuteronomy 7:9",
    summary: "Keeping His Covenant and Mercy.",
    description:
      "Theme: FAITHFUL GOD\nScripture: Deuteronomy 7:9\nKeeping His Covenant and Mercy.\n\nMinistering: Holy Spirit through His Ministers.",
    venue: "Church Auditorium, 81 Irowo Street, 6 Ogbese Ijapo, Akure, Ondo State, Nigeria",
    start_date: "2026-09-21",
    end_date: "2026-09-27",
    time_note: null,
    ministering: "Holy Spirit through His Ministers",
    flyer_url: null,
    registration_enabled: false,
    featured: true,
    published: true,
  },
];

const ministry = (slug: string, name: string): Ministry => ({
  id: `sample-${slug}`,
  slug,
  name,
  summary: null,
  description: null,
  leader: null,
  meeting_time: null,
  image_url: null,
  confirmed: false,
});

export const SAMPLE_MINISTRIES: Ministry[] = [
  ministry("prayer", "Prayer Ministry"),
  ministry("evangelism-outreach", "Evangelism and Outreach"),
  ministry("worship-praise", "Worship and Praise"),
  ministry("youth", "Youth Ministry"),
  ministry("children", "Children Ministry"),
  ministry("discipleship", "Discipleship and Bible Teaching"),
  ministry("welfare", "Welfare and Community Support"),
];

/** Shown wherever the church has not yet supplied the information. */
export const PLACEHOLDER = "To be provided by the church.";
