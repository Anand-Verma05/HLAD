import {
  AboutSection,
  EventsSection,
  FAQSection,
  GallerySection,
  HeroSection,
  TeamSection,
} from "@/src/components";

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
