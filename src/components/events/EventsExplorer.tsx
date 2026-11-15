"use client";

import { useMemo, useState } from "react";
import { EventCard } from "@/src/components/events/EventCard";
import { Reveal } from "@/src/components/shared/Reveal";
import { EVENT_CATEGORIES } from "@/lib/event-options";
import type { EventItem } from "@/src/types/content";
import { eventsPage } from "@/src/content/events";

/** /events grid with category chips (only categories that have events are offered). */
export function EventsExplorer({ events }: { events: EventItem[] }) {
  const [category, setCategory] = useState("");
  const present = useMemo(
    () => EVENT_CATEGORIES.filter((c) => events.some((e) => e.category === c.value)),
    [events],
  );
  const shown = category ? events.filter((e) => e.category === category) : events;

  if (!events.length) {
    return <p className="py-16 text-center font-body text-muted-foreground">{eventsPage.empty}</p>;
  }

  return (
    <>
      <div className="mb-12 flex flex-wrap justify-center gap-2">
        {[{ value: "", ...eventsPage.allFilter }, ...present].map((c) => (
          <button
            key={c.value || "all"}
            type="button"
            onClick={() => setCategory(c.value)}
            aria-pressed={category === c.value}
            className={`rounded-full border px-4 py-1.5 font-body text-sm font-medium transition-colors ${
              category === c.value
                ? "border-primary bg-primary text-white"
                : "border-border bg-card text-muted-foreground hover:border-primary hover:text-primary"
            }`}
          >
            {c.label}{" "}
            <span lang="hi" className="font-hindi-devanagari opacity-80">
              {c.hi}
            </span>
          </button>
        ))}
      </div>

      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((event, i) => (
          <Reveal key={event.id} delay={(i % 6) * 0.06} className="group h-full">
            <EventCard event={event} />
          </Reveal>
        ))}
      </div>
    </>
  );
}
