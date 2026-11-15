"use client";

import Link from "next/link";
import { Calendar, ArrowRight } from "lucide-react";
import { useRef } from "react";
import { PlusPattern } from "@/src/components/background-effects/PlusPattern";
import { EventCard } from "@/src/components/events/EventCard";
import { Reveal } from "@/src/components/shared/Reveal";
import { SectionHeader } from "@/src/components/shared/SectionHeader";
import { Button } from "@/src/components/ui/button";
import type { EventItem } from "@/src/types/content";
import { homeEvents } from "@/src/content/home";

export function EventsSection({ events }: { events: EventItem[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 400;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <section id="events" className="py-24 px-6 md:px-12 bg-muted relative overflow-hidden">
      <PlusPattern />

      <div className="container mx-auto max-w-7xl relative z-10">
        <SectionHeader
          icon={Calendar}
          title={homeEvents.title}
          description={homeEvents.description}
        />

        {events.length === 0 ? (
          <p className="text-center font-body text-muted-foreground">{homeEvents.empty}</p>
        ) : (
          /* Horizontal Scrolling Cards */
          <div className="relative">
            {/* Scroll buttons */}
            <button
              onClick={() => scroll('left')}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-card border border-border hover:border-primary hover:text-primary p-3 rounded-full transition-colors duration-300 -translate-x-1/2 hidden md:block"
              aria-label={homeEvents.scrollLeft}
            >
              <ArrowRight className="w-6 h-6 rotate-180" />
            </button>
            <button
              onClick={() => scroll('right')}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-card border border-border hover:border-primary hover:text-primary p-3 rounded-full transition-colors duration-300 translate-x-1/2 hidden md:block"
              aria-label={homeEvents.scrollRight}
            >
              <ArrowRight className="w-6 h-6" />
            </button>

            <div
              ref={scrollRef}
              className="flex gap-6 overflow-x-auto pb-8 scrollbar-hide snap-x snap-mandatory"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {events.map((event) => (
                <Reveal
                  key={event.id}
                  className="flex-shrink-0 w-[350px] md:w-[400px] snap-start group"
                >
                  <EventCard event={event} />
                </Reveal>
              ))}
            </div>
          </div>
        )}

        <div className="mt-10 text-center">
          <Button asChild variant="ctaOutline" className="group">
            <Link href="/events">
              {homeEvents.button}
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </Button>
        </div>
      </div>

      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </section>
  );
}
