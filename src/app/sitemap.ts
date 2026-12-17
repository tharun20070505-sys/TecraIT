import type { MetadataRoute } from "next";
import { getClubs, getEvents } from "@/lib/db-data";
import { clubsData } from "@/data/clubs";
import { eventsData } from "@/data/events";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://tecra-sriet.vercel.app";
  const [clubs, events] = await Promise.all([getClubs(), getEvents()]);
  const paths = new Set([
    "/", "/about", "/faculty", "/curriculum", "/student-life",
    "/student-life/it-association", "/alumni", "/achievements", "/placements",
    "/campus-life", "/clubs", "/events", "/gallery", "/contact", "/privacy",
    ...[...clubsData, ...clubs].map(c => "/clubs/" + encodeURIComponent(c.slug)),
    ...[...eventsData, ...events].map(e => "/events/" + encodeURIComponent(e.slug)),
  ]);
  return Array.from(paths, path => ({ url: new URL(path, base).href }));
}
