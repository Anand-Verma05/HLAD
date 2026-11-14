import { connection } from "next/server";
import { AboutSection } from "@/src/components/home/AboutSection";
import { EventsSection } from "@/src/components/home/EventsSection";
import { FAQSection } from "@/src/components/home/FAQSection";
import { GallerySection } from "@/src/components/home/GallerySection";
import { HeroSection } from "@/src/components/home/HeroSection";
import { TeamSection } from "@/src/components/home/TeamSection";
import { getAlbums, getEvents, getTeam } from "@/lib/queries";
import { byRank, toTeamMember } from "@/src/lib/team";
import type { AlbumSummary, EventItem, PublicMember } from "@/src/types/content";

export default async function Home() {
  await connection(); // always render with fresh data from the database
  // If the database is unreachable the page still renders; sections show their empty states.
  const [events, albums, team] = await Promise.all([
    getEvents().catch(() => []) as Promise<EventItem[]>,
    getAlbums({ limit: 6 }).catch(() => []) as Promise<AlbumSummary[]>,
    getTeam().catch(() => ({ members: [] })) as Promise<{ members: PublicMember[] }>,
  ]);
  const featured = events.filter((e) => e.featured);
  // Leadership first; the home page shows four, /team shows everyone.
  const teamPreview = [...team.members].sort(byRank).slice(0, 4).map(toTeamMember);

  return (
    <main>
      <HeroSection />
      <AboutSection />
      <EventsSection events={featured.length >= 3 ? featured : events} />
      <GallerySection albums={albums} />
      <TeamSection members={teamPreview} />
      <FAQSection />
    </main>
  );
}
