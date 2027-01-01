"use client";

import { useState, type ReactNode } from "react";
import { Portrait } from "@/src/components/shared/Portrait";
import { SocialIcons } from "@/src/components/shared/SocialIcons";
import { cn } from "@/src/components/ui/utils";
import type { Developer, HeadTeam, TeamMember } from "@/src/data/team";

// The photo frame for heads and developers: a leaf (opposite corners rounded); the arch is the
// Secretaries' own.
const leaf = "aspect-[3/4] rounded-tl-[4.5rem] rounded-br-[4.5rem]";

/**
 * A black-and-white leaf-framed portrait with an offset saffron outline. Hovering the card, or
 * tapping the photo (`lit`), brings it into colour with a saffron glow rising from the bottom.
 * The parent card must have the `group` class and `data-lit={lit || undefined}`.
 */
function LeafPhoto({
  member,
  lit,
  onToggle,
}: {
  member: Pick<TeamMember, "name" | "nameHindi" | "image">;
  lit: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="relative">
      <div
        aria-hidden
        className={`absolute inset-0 translate-x-2.5 translate-y-2.5 border-2 border-primary/50 transition-transform duration-300 group-hover:translate-x-3.5 group-hover:translate-y-3.5 group-data-lit:translate-x-3.5 group-data-lit:translate-y-3.5 ${leaf}`}
      />
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={lit}
        aria-label={`Show ${member.name} in colour`}
        className={`relative block w-full overflow-hidden bg-muted outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-background ${leaf}`}
      >
        <Portrait
          member={member}
          className="grayscale contrast-125 brightness-95 transition-[transform,filter] duration-500 group-hover:scale-105 group-hover:grayscale-0 group-hover:contrast-100 group-hover:brightness-100 group-data-lit:scale-105 group-data-lit:grayscale-0 group-data-lit:contrast-100 group-data-lit:brightness-100"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-primary to-transparent opacity-0 mix-blend-multiply transition-opacity duration-500 group-hover:opacity-80 group-data-lit:opacity-80"
        />
      </button>
    </div>
  );
}

/**
 * One person as a card: leaf photo, names, couplet and handles. `note` adds a line under the
 * Hindi name (e.g. their title); `className` sizes the card. Render it inside a `<ul>`.
 */
export function MemberCard({
  member,
  lit,
  onToggle,
  note,
  className,
}: {
  member: TeamMember;
  lit: boolean;
  onToggle: () => void;
  note?: ReactNode;
  className?: string;
}) {
  return (
    <li data-lit={lit || undefined} className={cn("group", className)}>
      <LeafPhoto member={member} lit={lit} onToggle={onToggle} />
      <p className="mt-7 font-display text-2xl text-foreground">{member.name}</p>
      <p lang="hi" className="font-hindi-devanagari text-lg text-primary">
        {member.nameHindi}
      </p>
      {note && <div className="mt-1 font-body text-sm text-muted-foreground">{note}</div>}
      {member.line && (
        <blockquote
          lang="hi"
          className="mt-3 border-l-2 border-primary/50 pl-3 font-hindi-devanagari text-sm leading-relaxed text-foreground/80"
        >
          <p className="whitespace-pre-line">{member.line.text}</p>
          {member.line.poet && (
            <cite className="mt-1 block not-italic text-muted-foreground">— {member.line.poet}</cite>
          )}
        </blockquote>
      )}
      <SocialIcons member={member} className="mt-4" />
    </li>
  );
}

/**
 * The club teams: one row per team, stacked, its committee heads first. On desktop the team's title (Hindi large,
 * English small beneath) sits on the left, stuck under the header while its people scroll past,
 * until the next team's title replaces it; on phones the title sits above and the row swipes
 * sideways if it overflows. Every card shows photo, names, position, couplet and handles.
 * Someone in several teams has a card in each.
 * Usage: `<Colonnade teams={teams} />`
 */
export function Colonnade({ teams }: { teams: HeadTeam[] }) {
  const [lit, setLit] = useState<string | null>(null); // "team/person": one person can have several cards

  return (
    <div className="divide-y divide-foreground/25">
      {teams.map((team) => (
        <section
          key={team.id}
          id={team.id}
          aria-label={team.role}
          className="scroll-mt-20 py-12 first:pt-0 last:pb-0 lg:grid lg:grid-cols-[16rem_1fr] lg:gap-12"
        >
          <h3 className="mb-8 lg:sticky lg:top-28 lg:mb-0 lg:self-start">
            <span lang="hi" className="block font-hindi-serif text-4xl leading-[1.3] text-primary">
              {team.roleHindi}
            </span>
            <span className="mt-1 block font-display text-base text-muted-foreground lg:text-lg">{team.role}</span>
          </h3>
          <div
            tabIndex={0}
            aria-label={`${team.role}, scroll sideways`}
            className="-mx-6 snap-x scroll-px-6 overflow-x-auto px-6 pb-4 outline-none focus-visible:ring-2 focus-visible:ring-primary md:-mx-12 md:scroll-px-12 md:px-12 lg:mx-0 lg:px-0 lg:pr-4"
          >
            <ul className="flex w-max gap-8">
              {team.members.map((member, i) => {
                const key = `${team.id}/${member.id}`;
                return (
                  <MemberCard
                    key={key}
                    member={member}
                    lit={lit === key}
                    onToggle={() => setLit(lit === key ? null : key)}
                    note={member.role}
                    className={`w-52 shrink-0 snap-start sm:w-56 ${i % 2 ? "sm:pt-10" : ""}`}
                  />
                );
              })}
            </ul>
          </div>
        </section>
      ))}
    </div>
  );
}

/**
 * The developers as cards in the same style as the heads: a black-and-white leaf portrait that
 * turns to colour on hover or tap, then name, role, a line about them and handles.
 * Usage: `<DeveloperCards developers={developers} />`
 */
export function DeveloperCards({ developers }: { developers: Developer[] }) {
  const [lit, setLit] = useState<string | null>(null);

  return (
    <ul className="flex flex-wrap justify-center gap-x-14 gap-y-16">
      {developers.map((dev) => (
        <li key={dev.name} data-lit={lit === dev.name || undefined} className="group w-60 text-left sm:w-64">
          <LeafPhoto member={dev} lit={lit === dev.name} onToggle={() => setLit(lit === dev.name ? null : dev.name)} />
          <p className="mt-7 font-display text-2xl text-foreground">{dev.name}</p>
          <p lang="hi" className="font-hindi-devanagari text-lg text-primary">
            {dev.nameHindi}
          </p>
          <p className="mt-1 font-body text-sm text-muted-foreground">{dev.role}</p>
          <p className="mt-3 font-body text-sm leading-relaxed text-foreground/80">{dev.bio}</p>
          <SocialIcons member={dev} className="mt-4" />
        </li>
      ))}
    </ul>
  );
}
