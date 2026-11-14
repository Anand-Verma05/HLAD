"use client";

import Link from "next/link";
import { ArrowRight, Users } from "lucide-react";
import { GhostGlyph } from "@/src/components/background-effects/GhostGlyph";
import { MemberCard } from "@/src/components/home/MemberCard";
import { Reveal } from "@/src/components/shared/Reveal";
import { SectionHeader } from "@/src/components/shared/SectionHeader";
import { Button } from "@/src/components/ui/button";
import type { TeamMember } from "@/src/data/team";

/** Home-page preview: the leadership (from the database), and a link to the full /team page. */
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

        {members.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {members.map((member, index) => (
              <Reveal key={member.id} delay={index * 0.1} y={30} duration={0.5}>
                <MemberCard member={member} />
              </Reveal>
            ))}
          </div>
        ) : (
          <p className="text-center font-body text-muted-foreground">Our team is being assembled — check back soon.</p>
        )}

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
