import type { Metadata } from "next";
import { connection } from "next/server";
import { Calendar } from "lucide-react";
import { PlusPattern } from "@/src/components/background-effects/PlusPattern";
import { SectionHeader } from "@/src/components/shared/SectionHeader";
import { EventsExplorer } from "@/src/components/events/EventsExplorer";
import { getEvents } from "@/lib/queries";
import type { EventItem } from "@/src/types/content";
import { eventsPage } from "@/src/content/events";

// All text on this page lives in src/content/events.ts.
export const metadata: Metadata = eventsPage.meta;

// Same surface as the home Events section: muted background with the plus pattern.
export default async function EventsPage() {
  await connection(); // always fresh from the database
  const events = (await getEvents().catch(() => [])) as EventItem[];

  return (
    <main className="relative overflow-hidden bg-muted px-6 pt-32 pb-24 md:px-12 md:pt-40">
      <PlusPattern />

      <div className="container relative z-10 mx-auto max-w-7xl">
        <SectionHeader
          as="h1"
          icon={Calendar}
          eyebrow={eventsPage.eyebrow}
          title={eventsPage.title}
          description={eventsPage.description}
          spacing="md"
        />
        <h2 className="sr-only">All events</h2>
        <EventsExplorer events={events} />
      </div>
    </main>
  );
}
