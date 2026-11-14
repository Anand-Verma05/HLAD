import { Portrait } from "@/src/components/shared/Portrait";
import { SocialIcons } from "@/src/components/shared/SocialIcons";
import type { TeamMember } from "@/src/data/team";

/**
 * A team member: circular portrait, bilingual name and role, optional bio and social
 * links. Wrap it in `Reveal` at the call site to stagger a grid.
 * Usage: `<MemberCard member={member} />`
 */
export function MemberCard({ member }: { member: TeamMember }) {
  const { name, nameHindi, role, roleHindi, bio } = member;

  return (
    <div className="group relative">
      {/* Circular profile frame with decorative border */}
      <div className="relative mb-6">
        <div className="absolute inset-0 bg-gradient-to-br from-primary to-saffron-dark rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 scale-110"></div>
        <div className="relative w-32 h-32 sm:w-48 sm:h-48 mx-auto">
          <div className="absolute inset-0 border-4 border-primary rounded-full transform rotate-0 group-hover:rotate-12 transition-transform duration-500"></div>
          <div className="absolute inset-2 rounded-full overflow-hidden shadow-xl">
            <Portrait
              member={member}
              className="group-hover:scale-110 transition-transform duration-500"
            />
          </div>
        </div>
      </div>

      {/* Member info */}
      <div className="text-center space-y-2">
        <h3 className="text-base sm:text-xl font-display text-foreground">{name}</h3>
        <p lang="hi" className="text-base sm:text-lg font-hindi-devanagari text-primary">
          {nameHindi}
        </p>
        <div className="py-2">
          <p className="text-sm font-display text-foreground">{role}</p>
          <p lang="hi" className="text-xs font-hindi-devanagari text-muted-foreground">
            {roleHindi}
          </p>
        </div>
        {/* Two cards per row on phones leaves no room for the bio. */}
        {bio && <p className="hidden sm:block text-sm font-body text-muted-foreground px-2">{bio}</p>}

        <SocialIcons member={member} className="justify-center pt-2 sm:pt-4" />
      </div>
    </div>
  );
}
