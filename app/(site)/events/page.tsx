import type { Metadata } from "next";
import { connection } from "next/server";
import { Calendar } from "lucide-react";
import { PlusPattern } from "@/src/components/background-effects/PlusPattern";
import { SectionHeader } from "@/src/components/shared/SectionHeader";
import { EventsExplorer } from "@/src/components/events/EventsExplorer";
import { getEvents } from "@/lib/queries";
import type { EventItem } from "@/src/types/content";

export const metadata: Metadata = {
  title: "Events — HLAD",
  description: "Kavyanjali, Kavi Sammelan, Aap Ki Sansad and more — explore HLAD's events.",
};

// Same surface as the home Events section: muted background with the plus pattern.
export default async function EventsPage() {
  await connection(); // always fresh from the database
  const events = (await getEvents().catch(() => [])) as EventItem[];

  return (
    <main className="relative overflow-hidden bg-muted px-6 pt-32 pb-24 md:px-12 md:pt-40">
      <PlusPattern />

      <div className="container relative z-10 mx-auto max-w-7xl">
        <SectionHeader
          icon={Calendar}
          eyebrow="What we do"
          title="Our Events"
          description="From the grand stage of Kavyanjali to the benches of Aap Ki Sansad — every event celebrates the Hindi word."
          spacing="md"
        />
        <EventsExplorer events={events} />
      </div>
    </main>
  );
}
