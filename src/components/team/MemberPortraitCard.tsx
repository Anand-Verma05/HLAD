"use client";

import { useState } from "react";
import { Portrait } from "@/src/components/shared/Portrait";
import { SocialIcons } from "@/src/components/shared/SocialIcons";
import { cn } from "@/src/components/ui/utils";
import type { TeamMember } from "@/src/data/team";

/**
 * A member's photo filling the card, with name, role and socials pinned to the bottom
 * behind a gradient scrim instead of sitting in a separate text block — the photo does
 * the work a tiny thumbnail couldn't. Their chosen couplet stays out of the way until
 * the card is hovered (desktop) or tapped (touch).
 * Usage: `<MemberPortraitCard member={member} />`
 */
export function MemberPortraitCard({ member }: { member: TeamMember }) {
  const [open, setOpen] = useState(false);
  const hasVerse = Boolean(member.line);

  return (
    <div
      role={hasVerse ? "button" : undefined}
      tabIndex={hasVerse ? 0 : undefined}
      aria-expanded={hasVerse ? open : undefined}
      onClick={hasVerse ? () => setOpen((v) => !v) : undefined}
      onKeyDown={
        hasVerse
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setOpen((v) => !v);
              }
            }
          : undefined
      }
      className="group relative h-56 w-full overflow-hidden rounded-2xl bg-muted outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:h-64"
    >
      <Portrait member={member} className="transition-transform duration-500 group-hover:scale-105" />

      {/* Gradient scrim: solid at the bottom edge, fading out by the card's midpoint. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-background via-background/80 to-transparent"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 px-5 pb-5">
        <h3 className="font-display text-lg text-foreground">
          {member.name}{" "}
          <span lang="hi" className="ml-1 font-hindi-devanagari text-sm text-primary">
            {member.nameHindi}
          </span>
        </h3>
        <p className="font-body text-sm text-muted-foreground">{member.role}</p>
        {member.social && (member.social.instagram || member.social.linkedin) && (
          <div className="pointer-events-auto mt-3 inline-block" onClick={(e) => e.stopPropagation()}>
            <SocialIcons member={member} />
          </div>
        )}
      </div>

      {/* The couplet (and bio): hidden until hovered or tapped, so they never compete with the photo. */}
      {member.line && (
        <div
          className={cn(
            "absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background p-6 text-center opacity-0 transition-opacity duration-300 motion-reduce:transition-none",
            "group-hover:opacity-100 group-focus-visible:opacity-100",
            open && "opacity-100",
          )}
        >
          <blockquote lang="hi" className="font-hindi-devanagari text-lg leading-relaxed text-foreground">
            <p className="whitespace-pre-line">{member.line.text}</p>
            <cite className="mt-2 block text-sm not-italic text-muted-foreground">— {member.line.poet}</cite>
          </blockquote>
          {member.bio && <p className="font-body text-sm text-muted-foreground">{member.bio}</p>}
        </div>
      )}
    </div>
  );
}
