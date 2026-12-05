"use client";

import { Calendar, MapPin, Clock, ArrowRight } from "lucide-react";
import { useRef } from "react";
import Link from "next/link";
import { PlusPattern } from "@/src/components/background-effects/PlusPattern";
import { ImageWithFallback } from "@/src/components/shared/ImageWithFallback";
import { Reveal } from "@/src/components/shared/Reveal";
import { SectionHeader } from "@/src/components/shared/SectionHeader";
import { events } from "@/src/data/events";


export function EventsSection() {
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
      {/* Corner ambient glows */}
      <div className="pointer-events-none absolute inset-0">
        <div className="corner-glow corner-glow-tl h-[440px] w-[440px] bg-gold/[0.05]" />
        <div className="corner-glow corner-glow-br h-[360px] w-[360px] bg-saffron/[0.06]" />
      </div>
      <PlusPattern />

      <div className="container mx-auto max-w-7xl relative z-10">
        <SectionHeader
          icon={Calendar}
          title="Recent Updates & Events"
          description="Join us in celebrating the art of Hindi literature"
        />

        {/* Horizontal Scrolling Cards */}
        <div className="relative">
          {/* Scroll buttons */}
          <button
            onClick={() => scroll('left')}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-card/90 hover:bg-card p-3 rounded-full shadow-lg backdrop-blur-sm transition-all duration-300 -translate-x-1/2 hidden md:block"
            aria-label="Scroll left"
          >
            <ArrowRight className="w-6 h-6 text-foreground rotate-180" />
          </button>
          <button
            onClick={() => scroll('right')}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-card/90 hover:bg-card p-3 rounded-full shadow-lg backdrop-blur-sm transition-all duration-300 translate-x-1/2 hidden md:block"
            aria-label="Scroll right"
          >
            <ArrowRight className="w-6 h-6 text-foreground" />
          </button>

          {/* One reveal for the whole row: per-card reveals kept the partly visible next card hidden. */}
          <Reveal>
            <div
              ref={scrollRef}
              className="flex gap-6 overflow-x-auto pb-8 scrollbar-hide snap-x snap-mandatory"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {events.map((event) => (
                <div
                  key={event.id}
                  className="flex-shrink-0 w-[85%] sm:w-[350px] md:w-[400px] snap-start group"
                >
                  <div className="bg-card rounded-lg overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 h-full">
                    {/* Image */}
                    <div className="relative h-64 overflow-hidden">
                      <ImageWithFallback
                        src={event.image}
                        alt={event.title}
                        sizes="(min-width: 768px) 400px, 85vw"
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute top-4 right-4 bg-primary text-white px-3 py-1 rounded-full text-sm font-body">
                        {event.category}
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-6">
                        <h3 lang="hi" className="text-white text-2xl font-hindi-devanagari mb-1">
                          {event.titleHindi}
                        </h3>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-6">
                      <h3 className="text-xl font-display text-foreground mb-4">
                        {event.title}
                      </h3>

                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2 text-muted-foreground text-sm">
                          <Calendar className="w-4 h-4 text-primary" />
                          <span className="font-body">{event.date}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground text-sm">
                          <Clock className="w-4 h-4 text-primary" />
                          <span className="font-body">{event.time}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground text-sm">
                          <MapPin className="w-4 h-4 text-primary" />
                          <span className="font-body">{event.location}</span>
                        </div>
                      </div>

                      <p className="text-muted-foreground font-body text-sm mb-4 line-clamp-3">
                        {event.description}
                      </p>

                      {/* These home cards are static samples with no slug, so they open the events page. */}
                      <Link
                        href="/events"
                        className="w-full bg-muted hover:bg-primary hover:text-white text-foreground py-3 rounded-lg font-display transition-all duration-300 flex items-center justify-center gap-2 group/btn"
                      >
                        <span>Learn More</span>
                        <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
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