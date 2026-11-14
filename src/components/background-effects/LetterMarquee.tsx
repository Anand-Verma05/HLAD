import { cn } from "@/src/components/ui/utils";

type LetterMarqueeProps = {
  /** The string that scrolls past, e.g. the Devanagari alphabet. */
  text: string;
  /** Width and spacing, e.g. "mx-auto mt-12 max-w-7xl". */
  className?: string;
};

/**
 * A ruled band of large faint letters drifting sideways. CSS-only (`animate-marquee` in
 * globals.css, which reduced motion switches off). The text is repeated back-to-back so
 * the -50% loop is seamless.
 */
export function LetterMarquee({ text, className }: LetterMarqueeProps) {
  return (
    <div
      aria-hidden
      className={cn("relative w-full overflow-hidden border-y border-border py-4", className)}
    >
      <div className="animate-marquee flex w-max gap-16 whitespace-nowrap font-hindi text-3xl tracking-[0.5em] text-primary/50">
        <span>{text}</span>
        <span>{text}</span>
      </div>
    </div>
  );
}
