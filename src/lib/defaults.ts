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
  // From the church's printed materials (lightly corrected where the scan was unclear).
  vision:
    "The Ministry of Help covers many areas of ministry. It is set in the Church by God to bring to pass the vision He has given through the ministry of Jesus Christ.\n\n" +
    "Jesus Ministries of Help has definite, God-given objectives and goals: to reach people with the love of God through Jesus Christ, and to change the spiritual face of the world.",
  mission:
    "- To win the lost to Jesus.\n" +
    "- To promote spiritual growth.\n" +
    "- To provide continuing instruction in the Word of God, making its truth available so that people can hear and be set free.\n" +
    "- To help meet the needs of people.\n" +
    "- To encourage and motivate believers toward a closer walk with Christ in the Spirit.",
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
    name: "Pastor Bola Elemide",
    title: "Pastor in Charge, Jesus Ministries of Help International",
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

const ministry = (slug: string, name: string, summary: string): Ministry => ({
  id: `sample-${slug}`,
  slug,
  name,
  summary,
  description: null,
  leader: null,
  meeting_time: null,
  image_url: null,
  confirmed: true,
});

/**
 * "Our Activities" from the church's printed materials. The one-line
 * summaries are drafts that staff can edit under Admin → Ministries.
 * Keep in step with supabase/seed.sql.
 */
export const SAMPLE_MINISTRIES: Ministry[] = [
  ministry("conventions", "Conventions", "Annual conventions and special meetings where we gather to seek God, hear His Word and experience His power."),
  ministry("chapters-prayer-help", "Chapters & Prayer Help", "Local Help groups that meet to pray, fellowship and encourage one another through the ups and downs of life."),
  ministry("publications", "Publications", "Literature that carries the Word of God and the message of the ministry to people near and far."),
  ministry("television-help", "Television Help", "Reaching homes with the Gospel of Jesus Christ through television."),
  ministry("radio-help", "Radio Help", "Taking the Word of God to listeners everywhere through radio broadcasts."),
  ministry("stewardship-help", "Stewardship Help", "Supporting the work of the ministry through faithful giving and service."),
  ministry("outreach-help", "Outreach Help", "Taking the love of God into communities to win the lost to Jesus."),
  ministry("counselling-help", "Counselling Help", "Biblical counsel and support for individuals, families and marriages."),
  ministry("healing-help", "Healing Help", "Prayer and ministry for the sick, believing God for healed bodies."),
  ministry("miracle-help", "Miracle Help", "Believing God together for His miraculous intervention in every area of life."),
];

/** The church anthem: Psalm 45:6–7 (KJV). */
export const ANTHEM = {
  text:
    "Thy throne, O God, is for ever and ever: the sceptre of thy kingdom is a right sceptre. " +
    "Thou lovest righteousness, and hatest wickedness: therefore God, thy God, hath anointed thee with the oil of gladness above thy fellows.",
  reference: "Psalm 45:6–7",
};

/** "Join a Help Group" reasons, from the church's printed materials. */
export const HELP_GROUP_REASONS: string[] = [
  "Build lifelong friendships with people from many parts of the world.",
  "Develop and exercise your own spiritual gift (teaching, exhorting, helping and more) as part of an active, Spirit-filled fellowship.",
  "Discover a local Help group of vibrant, praise-filled men and women who will encourage you through the ups and downs of life.",
  "Find deep satisfaction in ministering with fellow Helpers, inspired as you are by a vision of reaching souls for Christ.",
  "Play a vital role in the worldwide work of JMH through conventions, media, literature, stewardship, prayer and counselling.",
  "See the power of the Spirit at work in restored marriages, healed bodies and renewed lives.",
];

export const HELP_GROUP_CLOSING =
  "No sacrifice is too great to see people set free from the chains of darkness and brought into the light.";

/** Shown wherever the church has not yet supplied the information. */
export const PLACEHOLDER = "To be provided by the church.";
