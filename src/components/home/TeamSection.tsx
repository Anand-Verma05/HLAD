"use client";

import Link from "next/link";
import { ArrowRight, Users } from "lucide-react";
import { GhostGlyph } from "@/src/components/background-effects/GhostGlyph";
import { MemberCard } from "@/src/components/home/MemberCard";
import { Reveal } from "@/src/components/shared/Reveal";
import { SectionHeader } from "@/src/components/shared/SectionHeader";
import { Button } from "@/src/components/ui/button";
import type { TeamMember } from "@/src/data/team";

/** `members`: the people to show — the home page passes real club members from the database. */
export function TeamSection({ members }: { members: TeamMember[] }) {
  return (
    <section id="team" className="py-24 px-6 md:px-12 bg-background relative overflow-hidden">
      <GhostGlyph className="top-10 right-10">❀</GhostGlyph>
      <GhostGlyph className="bottom-10 left-10">❀</GhostGlyph>

      <div className="container mx-auto max-w-7xl relative z-10">
        <SectionHeader
          icon={Users}
          title="Meet Our Team"
          description="Dedicated individuals preserving and promoting Hindi literature"
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-8">
          {members.map((member, index) => (
            <Reveal key={member.id} delay={index * 0.1} y={30} duration={0.5}>
              <MemberCard member={member} />
            </Reveal>
          ))}
        </div>

        <div className="mt-14 text-center">
          <Button asChild variant="ctaOutline" className="group">
            <Link href="/team">
              Meet the full team
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
