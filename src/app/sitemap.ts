import type { MetadataRoute } from "next";
import { getEvents, getSermons } from "@/lib/data";
import { SITE_URL } from "@/lib/env";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [events, sermons] = await Promise.all([getEvents(), getSermons()]);
  const pages = [
    "",
    "/about",
    "/ministries",
    "/events",
    "/sermons",
    "/gallery",
    "/testimonies",
    "/prayer",
    "/give",
    "/contact",
    "/plan-your-visit",
  ];
  return [
    ...pages.map((p) => ({ url: `${SITE_URL}${p}`, priority: p === "" ? 1 : 0.7 })),
    ...[...events.upcoming, ...events.past].map((e) => ({ url: `${SITE_URL}/events/${e.slug}`, priority: 0.6 })),
    ...sermons.map((s) => ({ url: `${SITE_URL}/sermons/${s.slug}`, priority: 0.5 })),
  ];
}
