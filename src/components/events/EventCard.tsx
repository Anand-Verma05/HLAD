import Link from "next/link";
import { ArrowRight, Calendar, Tag } from "lucide-react";
import { EventCover } from "@/src/components/shared/EventCover";
import { categoryInfo } from "@/lib/event-options";
import type { EventItem } from "@/src/types/content";
import { eventCard } from "@/src/content/events";

/**
 * An event card — the home-page Events design (cover, category pill, English + Hindi title,
 * when/category rows, "Learn More"). Used by the home carousel and the /events grid.
 * Wrap in `Reveal` at the call site; the wrapper needs the `group` class for the hover zoom.
 * Usage: `<Reveal className="group"><EventCard event={event} /></Reveal>`
 */
export function EventCard({ event }: { event: EventItem }) {
  const category = categoryInfo(event.category);

  return (
    <div className="bg-card rounded-lg overflow-hidden border border-border hover:border-primary/40 transition-colors duration-300 h-full flex flex-col">
      {/* Image */}
      <div className="relative h-64 overflow-hidden">
        <EventCover event={event} className="group-hover:scale-110 transition-transform duration-500" />
        {category && (
          <div className="absolute top-4 right-4 bg-primary text-white px-3 py-1 rounded-full text-sm font-body">
            {category.label}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-6 flex flex-col flex-1">
        <h3 className="text-xl font-display text-foreground">{event.name}</h3>
        {event.cover && event.nameHindi && (
          <p lang="hi" className="font-hindi-devanagari text-lg text-primary">
            {event.nameHindi}
          </p>
        )}
        <div className="mb-4" />

        <div className="space-y-2 mb-4">
          {event.when && (
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <Calendar className="w-4 h-4 text-primary" />
              <span className="font-body">{event.when}</span>
            </div>
          )}
          {category && (
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <Tag className="w-4 h-4 text-primary" />
              <span className="font-body">
                {category.label}{" "}
                <span lang="hi" className="font-hindi-devanagari">
                  · {category.hi}
                </span>
              </span>
            </div>
          )}
        </div>

        <p className="text-muted-foreground font-body text-sm mb-4 line-clamp-3">
          {event.tagline || event.description}
        </p>

        <Link
          href={`/events/${event.slug}`}
          className="mt-auto w-full bg-muted hover:bg-primary hover:text-white text-foreground py-3 rounded-lg font-display font-medium transition-all duration-300 flex items-center justify-center gap-2 group/btn"
        >
          <span>{eventCard.button}</span>
          <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
        </Link>
      </div>
    </div>
  );
}
