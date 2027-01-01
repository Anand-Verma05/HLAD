import { connection } from "next/server";
import { AboutSection } from "@/src/components/home/AboutSection";
import { EventsSection } from "@/src/components/home/EventsSection";
import { FAQSection } from "@/src/components/home/FAQSection";
import { GallerySection } from "@/src/components/home/GallerySection";
import { HeroSection } from "@/src/components/home/HeroSection";
import { TeamSection } from "@/src/components/home/TeamSection";
import { getAlbums, getEvents } from "@/lib/queries";
import { getTeamSections } from "@/src/lib/team";
import type { AlbumSummary, EventItem } from "@/src/types/content";

/** A section whose data can't be loaded shows its empty state instead of breaking the page. */
const orEmpty = <T,>(what: string, load: Promise<T[]>) =>
  load.catch((err) => {
    console.error(`Home page: could not load ${what}`, err);
    return [] as T[];
  });

/** The events marked "featured" in the admin panel, or all of them when none is. */
async function homeEvents() {
  const events = (await getEvents()) as EventItem[];
  const featured = events.filter((e) => e.featured);
  return featured.length ? featured : events;
}

export default async function Home() {
  await connection(); // events, albums and team members are read fresh from the database
  const [events, albums, coreTeam] = await Promise.all([
    orEmpty("events", homeEvents()),
    orEmpty("albums", getAlbums({ limit: 6 }) as Promise<AlbumSummary[]>),
    // "Meet Our Team": the secretaries, then the first committee heads — four people in all.
    orEmpty("team members", getTeamSections().then(({ everyone }) => everyone.slice(0, 4))),
  ]);

  return (
    <main>
      <HeroSection />
      <AboutSection />
      <EventsSection events={events} />
      <GallerySection albums={albums} />
      <TeamSection members={coreTeam} />
      <FAQSection />
    </main>
  );
}
