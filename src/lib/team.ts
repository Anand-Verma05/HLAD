// Builds the Team page's sections from real club members in the database (members, admins and
// the owner; see lib/queries.js getTeam). Each person's card reads what they fill in on /profile:
// name, Hindi name, club position (+ Hindi), club teams, photo, couplet, bio and social links.
//
// How people are placed:
//   - "Secretaries": anyone whose position mentions Secretary / सचिव. They are not repeated below.
//   - One row per club team (Oratory, Debating…): its Committee Heads first, then everyone else.
//     A team can have several heads, but a head belongs to one team only (enforced when saving a
//     profile: lib/profile-options.js teamsProblem). Everyone else appears in every team they chose.
//   - "Members": people who haven't chosen a team yet, so nobody is left out.
import { getTeam } from "@/lib/queries";
import { CLUB_TEAMS, COMMITTEE_HEAD } from "@/lib/profile-options";
import { ROLE_RANK } from "@/lib/roles";
import type { HeadTeam, TeamMember } from "@/src/data/team";
import type { PublicMember } from "@/src/types/content";

const SECRETARY = /secretary|सचिव/i;
const isSecretary = (m: PublicMember) => SECRETARY.test(m.position) || SECRETARY.test(m.positionHindi);

/** Order inside a team: heads, then other positions (coordinators), then members. */
const positionRank = (m: PublicMember) => (m.position === COMMITTEE_HEAD ? 0 : m.position ? 1 : 2);

function toCard(m: PublicMember): TeamMember {
  const { instagram, linkedin } = m.social ?? {};
  return {
    id: m.id,
    name: m.name,
    nameHindi: m.nameHindi,
    role: m.position || "Member",
    roleHindi: m.position ? m.positionHindi : "सदस्य",
    image: m.photo || undefined,
    bio: m.bio || undefined,
    line: m.verse?.text ? { text: m.verse.text } : undefined,
    // Only the links people chose to show; email stays private.
    social: { instagram: instagram || undefined, linkedin: linkedin || undefined },
  };
}

/**
 * The Team page's sections, fresh from the database. `everyone` lists each person once
 * (secretaries, heads, coordinators, members), for the home page's short preview.
 */
export async function getTeamSections(): Promise<{
  secretaries: TeamMember[];
  teams: HeadTeam[];
  everyone: TeamMember[];
}> {
  const { members } = (await getTeam()) as { members: PublicMember[] };
  // Within each position: owner and admins first, then members, each alphabetically (getTeam
  // already sorts by name).
  const people = [...members].sort(
    (a, b) => positionRank(a) - positionRank(b) || ROLE_RANK[b.role] - ROLE_RANK[a.role],
  );
  const secretaries = people.filter(isSecretary).map(toCard);
  const others = people.filter((m) => !isSecretary(m));

  // A head counts for one team even if an older record holds more.
  const teamsOf = (m: PublicMember) => (m.position === COMMITTEE_HEAD ? m.teams.slice(0, 1) : m.teams);
  const teams: HeadTeam[] = [
    ...CLUB_TEAMS.map(({ value, label, hi }) => ({
      id: `team-${value}`,
      role: label,
      roleHindi: hi,
      members: others.filter((m) => teamsOf(m).includes(value)).map(toCard),
    })),
    {
      id: "team-members",
      role: "Members",
      roleHindi: "सदस्य",
      members: others.filter((m) => !m.teams.length).map(toCard),
    },
  ].filter((team) => team.members.length > 0);

  return { secretaries, teams, everyone: [...secretaries, ...others.map(toCard)] };
}
