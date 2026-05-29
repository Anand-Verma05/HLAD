import {
  AboutSection,
  EventsSection,
  FAQSection,
  Footer,
  Header,
  HeroSection,
  TeamSection,
} from "@/src/components";
import GallerySection from "@/src/components/GallerySection";


export default function Home() {
  return (
    <main className="min-h-screen">
      <Header />
      <HeroSection />
      <AboutSection />
      <EventsSection />
      <GallerySection />
      <TeamSection />
      <FAQSection />
      <Footer />
    </main>
  );
}
