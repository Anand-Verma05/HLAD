import { connection } from "next/server";
import { AboutSection } from "@/src/components/home/AboutSection";
import { EventsSection } from "@/src/components/home/EventsSection";
import { FAQSection } from "@/src/components/home/FAQSection";
import { GallerySection } from "@/src/components/home/GallerySection";
import { HeroSection } from "@/src/components/home/HeroSection";
import { TeamSection } from "@/src/components/home/TeamSection";
import { getTeamSections } from "@/src/lib/team";

export default async function Home() {
  await connection(); // team members are read fresh from the database
  // "Meet Our Team": the secretaries, then the first committee heads — four people in all.
  const coreTeam = await getTeamSections()
    .then(({ secretaries, headTeams }) => [...secretaries, ...headTeams.flatMap((t) => t.members)].slice(0, 4))
    .catch((err) => {
      console.error("Home page: could not load team members", err);
      return [];
    });

  return (
    <main>
      <HeroSection />
      <AboutSection />
      <EventsSection />
      <GallerySection />
      <TeamSection members={coreTeam} />
      <FAQSection />
    </main>
  );
}
