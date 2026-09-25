"use client";

import { Users, MessageCircleMore, BriefcaseBusiness, Mail } from "lucide-react";
import { GhostGlyph } from "@/src/components/background-effects/GhostGlyph";
import { ImageWithFallback } from "@/src/components/shared/ImageWithFallback";
import { Reveal } from "@/src/components/shared/Reveal";
import { SectionHeader } from "@/src/components/shared/SectionHeader";
import { team } from "@/src/data/team";

export function TeamSection() {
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

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {team.map((member, index) => (
            <Reveal key={member.id} delay={index * 0.1} y={30} duration={0.5} className="group">
              <div className="relative">
                {/* Circular profile frame with decorative border */}
                <div className="relative mb-6">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary to-saffron-dark rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 scale-110"></div>
                  <div className="relative w-48 h-48 mx-auto">
                    <div className="absolute inset-0 border-4 border-primary rounded-full transform rotate-0 group-hover:rotate-12 transition-transform duration-500"></div>
                    <div className="absolute inset-2 rounded-full overflow-hidden shadow-xl">
                      <ImageWithFallback
                        src={member.image}
                        alt={member.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Member info */}
                <div className="text-center space-y-2">
                  <h3 className="text-xl font-display text-foreground">
                    {member.name}
                  </h3>
                  <p lang="hi" className="text-lg font-hindi-devanagari text-primary">
                    {member.nameHindi}
                  </p>
                  <div className="py-2">
                    <p className="text-sm font-display text-foreground">
                      {member.role}
                    </p>
                    <p lang="hi" className="text-xs font-hindi-devanagari text-muted-foreground">
                      {member.roleHindi}
                    </p>
                  </div>
                  <p className="text-sm font-body text-muted-foreground px-2">
                    {member.bio}
                  </p>

                  {/* Social icons */}
                  <div className="flex justify-center gap-3 pt-4">
                    <a
                      href={member.social.twitter}
                      className="w-10 h-10 bg-muted hover:bg-primary rounded-full flex items-center justify-center transition-all duration-300 group/icon"
                      aria-label="Twitter"
                    >
                      <MessageCircleMore className="w-4 h-4 text-foreground group-hover/icon:text-white" />
                    </a>
                    <a
                      href={member.social.linkedin}
                      className="w-10 h-10 bg-muted hover:bg-primary rounded-full flex items-center justify-center transition-all duration-300 group/icon"
                      aria-label="LinkedIn"
                    >
                      <BriefcaseBusiness className="w-4 h-4 text-foreground group-hover/icon:text-white" />
                    </a>
                    <a
                      href={`mailto:${member.social.email}`}
                      className="w-10 h-10 bg-muted hover:bg-primary rounded-full flex items-center justify-center transition-all duration-300 group/icon"
                      aria-label="Email"
                    >
                      <Mail className="w-4 h-4 text-foreground group-hover/icon:text-white" />
                    </a>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}