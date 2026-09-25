import { AboutSection } from "@/src/components/home/AboutSection";
import { EventsSection } from "@/src/components/home/EventsSection";
import { FAQSection } from "@/src/components/home/FAQSection";
import { GallerySection } from "@/src/components/home/GallerySection";
import { HeroSection } from "@/src/components/home/HeroSection";
import { TeamSection } from "@/src/components/home/TeamSection";

export default function Home() {
  return (
    <main>
      <HeroSection />
      <AboutSection />
      <EventsSection />
      <GallerySection />
      <TeamSection />
      <FAQSection />
    </main>
  );
}
