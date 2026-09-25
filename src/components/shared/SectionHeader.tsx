import type { LucideIcon } from "lucide-react";
import { Reveal } from "./Reveal";

type SectionHeaderProps = {
  title: string;
  /** A word inside `title` shown in italic accent colour, e.g. "HLAD" in "About HLAD". */
  accent?: string;
  description: string;
  /** Set to "hi" when `description` is Devanagari so it gets the Hindi font. */
  descriptionLang?: "hi";
  /** Small saffron label above the title. */
  eyebrow?: string;
  /** Icon in the ornament above the title; omit for no ornament. */
  icon?: LucideIcon;
  /** Gap below the header before the section content. */
  spacing?: "sm" | "md" | "lg";
};

const SPACING = { sm: "mb-8", md: "mb-12", lg: "mb-16" };

/**
 * The centred heading block that opens a section — the one thing every section
 * repeated verbatim. Reveals itself on scroll.
 */
export function SectionHeader({
  title,
  accent,
  description,
  descriptionLang,
  eyebrow,
  icon: Icon,
  spacing = "lg",
}: SectionHeaderProps) {
  const at = accent ? title.indexOf(accent) : -1;

  return (
    <Reveal className={`text-center ${SPACING[spacing]}`}>
      {Icon && (
        <div className="inline-block mb-4">
          <div className="flex items-center gap-2 text-primary">
            <div className="w-8 h-px bg-primary"></div>
            <Icon className="w-6 h-6" />
            <div className="w-8 h-px bg-primary"></div>
          </div>
        </div>
      )}
      {eyebrow && (
        <p className="font-body text-xs font-semibold uppercase tracking-[0.2em] text-primary mb-3">
          {eyebrow}
        </p>
      )}
      <h2 className="text-4xl md:text-5xl font-display text-foreground mb-4">
        {accent && at !== -1 ? (
          <>
            {title.slice(0, at)}
            <span className="text-primary italic">{accent}</span>
            {title.slice(at + accent.length)}
          </>
        ) : (
          title
        )}
      </h2>
      <p
        lang={descriptionLang}
        className={`text-lg text-muted-foreground max-w-2xl mx-auto ${
          descriptionLang === "hi" ? "font-hindi" : "font-body"
        }`}
      >
        {description}
      </p>
    </Reveal>
  );
}
