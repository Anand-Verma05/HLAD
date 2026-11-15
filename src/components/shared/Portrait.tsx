import { ImageWithFallback } from "@/src/components/shared/ImageWithFallback";
import { cn } from "@/src/components/ui/utils";
import type { TeamMember } from "@/src/content/team";

const graphemes = new Intl.Segmenter("hi", { granularity: "grapheme" });

/**
 * A member's photo, or the first Devanagari letter of their name when there is none.
 * It fills its parent, so the parent sets the shape and size (`overflow-hidden` + rounding).
 * Usage: `<div className="h-16 w-16 overflow-hidden rounded-full"><Portrait member={m} /></div>`
 */
export function Portrait({
  member,
  className,
}: {
  member: Pick<TeamMember, "name" | "nameHindi" | "image">;
  className?: string;
}) {
  if (member.image) {
    return (
      <ImageWithFallback
        src={member.image}
        alt={member.name}
        className={cn("h-full w-full object-cover", className)}
      />
    );
  }

  // Members who haven't set a Hindi name yet fall back to their English initial.
  const initial =
    graphemes.segment(member.nameHindi || member.name)[Symbol.iterator]().next().value?.segment?.toUpperCase() ?? "";
  return (
    <div
      aria-hidden
      lang="hi"
      className={cn(
        "flex h-full w-full items-center justify-center bg-primary/15 font-hindi-devanagari text-primary",
        className,
      )}
      style={{ containerType: "size" }}
    >
      <span style={{ fontSize: "55cqmin" }}>{initial}</span>
    </div>
  );
}
