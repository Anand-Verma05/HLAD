import type { TeamMember } from "@/src/content/team";
import type { PublicMember } from "@/src/types/content";
import { ROLE_LABELS } from "@/lib/roles";
import { avatarUrl } from "@/src/lib/api";

/**
 * Database member → the `TeamMember` shape Ram's team components (MemberCard, Portrait,
 * MemberPortraitCard, SocialIcons) are built around, so they render real members unchanged.
 */
export function toTeamMember(m: PublicMember): TeamMember {
  return {
    id: m.id,
    name: m.name,
    nameHindi: m.nameHindi,
    role: m.position || ROLE_LABELS[m.role].en,
    roleHindi: m.positionHindi || ROLE_LABELS[m.role].hi,
    image: m.photo ? avatarUrl(m.photo, 600) : undefined,
    bio: m.bio || undefined,
    line: m.verse?.text ? { text: m.verse.text, poet: m.verse.poet } : undefined,
    social: {
      instagram: m.social.instagram || undefined,
      linkedin: m.social.linkedin || undefined,
    },
  };
}

const RANK = { owner: 3, admin: 2, member: 1, user: 0 } as const;

/** Leadership first (owner, admins), then by name. */
export const byRank = (a: PublicMember, b: PublicMember) =>
  RANK[b.role] - RANK[a.role] || a.name.localeCompare(b.name);
