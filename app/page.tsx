import {
  AboutSection,
  EventsSection,
  FAQSection,
  Footer,
  Header,
  HeroSection,
  TeamSection,
} from "@/src/components";


export default function Home() {
  return (
    <main className="min-h-screen">
      <Header />
      <HeroSection />
      <AboutSection />
      <EventsSection />
      <TeamSection />
      <FAQSection />
      <Footer />
    </main>
  );
}
