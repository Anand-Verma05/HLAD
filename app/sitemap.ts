import type { MetadataRoute } from "next";
import { getAlbums, getEvents } from "@/lib/queries";
import { SITE_URL } from "@/src/lib/site-url";

// Events and albums come from the database, so the list is made on request, not at build time.
export const dynamic = "force-dynamic";

const PAGES = ["", "/about", "/events", "/gallery", "/team", "/alumni", "/library", "/kavyanjali"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [events, albums] = (await Promise.all([
    getEvents().catch(() => []),
    getAlbums().catch(() => []),
  ])) as { slug: string }[][];

  return [
    ...PAGES,
    ...events.map((e) => `/events/${e.slug}`),
    ...albums.map((a) => `/gallery/${a.slug}`),
  ].map((path) => ({ url: `${SITE_URL}${path}` }));
}
