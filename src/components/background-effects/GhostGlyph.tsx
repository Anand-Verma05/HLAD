import type { ReactNode } from "react";
import { cn } from "@/src/components/ui/utils";

type GhostGlyphProps = {
  /** The glyph, e.g. "क" or "❀". */
  children: ReactNode;
  /** Position (and font, for Devanagari add "font-hindi"), e.g. "top-0 right-0 font-hindi". */
  className?: string;
};

/**
 * One oversized, barely-visible character used as background decoration.
 * Place inside a `relative overflow-hidden` section.
 * Usage: `<GhostGlyph className="top-0 right-0 font-hindi">क</GhostGlyph>`
 */
export function GhostGlyph({ children, className }: GhostGlyphProps) {
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute select-none text-9xl text-primary/5", className)}
    >
      {children}
    </div>
  );
}
