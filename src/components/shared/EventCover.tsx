import { ImageWithFallback } from "@/src/components/shared/ImageWithFallback";
import { cn } from "@/src/components/ui/utils";
import { sizedUrl } from "@/src/lib/api";
import type { EventItem } from "@/src/types/content";

/**
 * An event's cover photo, filling its parent. Events without a photo get a typographic
 * cover instead: the Hindi name set large on the brand primary, so a card never looks empty.
 * The parent sets size/shape. Usage: `<div className="relative h-64"><EventCover event={e} /></div>`
 */
export function EventCover({
  event,
  width = 900,
  compact = false,
  className,
}: {
  event: Pick<EventItem, "cover" | "name" | "nameHindi">;
  width?: number;
  /** Smaller lettering for thumbnails. */
  compact?: boolean;
  className?: string;
}) {
  if (event.cover) {
    return (
      <ImageWithFallback
        src={sizedUrl(event.cover, width)}
        alt={event.name}
        className={cn("h-full w-full object-cover", className)}
      />
    );
  }

  return (
    <div className={cn("relative flex h-full w-full items-center justify-center overflow-hidden bg-primary", className)}>
      <span aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-white/25" />
      <span
        lang="hi"
        className={cn(
          "relative px-3 text-center font-hindi-serif leading-tight text-white",
          compact ? "text-base" : "text-[clamp(2.2rem,6vw,3.4rem)]",
        )}
      >
        {event.nameHindi || event.name}
      </span>
    </div>
  );
}
