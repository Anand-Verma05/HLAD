// Builds the Team page's sections from real club members in the database (members, admins and
// the owner; see lib/queries.js getTeam). Each person's card reads what they fill in on /profile:
// name, Hindi name, club position (+ Hindi), photo, couplet, bio and social links.
//
// How people are placed:
//   - "Secretaries": anyone whose position mentions Secretary / सचिव.
//   - "Committee Heads": one row per position (e.g. everyone titled "Oratory Head" together).
//     People who haven't set a position yet are grouped by their department (Oratory, Writing…),
//     and anyone with neither is listed under "Members", so nobody on the team is left out.
import { getTeam } from "@/lib/queries";
import { DEPARTMENTS } from "@/lib/profile-options";
import { ROLE_RANK } from "@/lib/roles";
import type { HeadTeam, TeamMember } from "@/src/data/team";
import type { PublicMember } from "@/src/types/content";

const SECRETARY = /secretary|सचिव/i;
const MEMBERS = { role: "Members", roleHindi: "सदस्य" };

function toCard(m: PublicMember, role: string, roleHindi: string): TeamMember {
  const { instagram, linkedin } = m.social ?? {};
  return {
    id: m.id,
    name: m.name,
    nameHindi: m.nameHindi,
    role,
    roleHindi,
    image: m.photo || undefined,
    bio: m.bio || undefined,
    line: m.verse?.text ? { text: m.verse.text, poet: m.verse.poet } : undefined,
    // Only the links people chose to show; email stays private.
    social: { instagram: instagram || undefined, linkedin: linkedin || undefined },
  };
}

/** The title a person is grouped under when they have no position yet. */
function fallbackTitle(m: PublicMember) {
  const dept = DEPARTMENTS.find((d) => d.value === m.department);
  return dept ? { role: dept.label, roleHindi: dept.hi } : MEMBERS;
}

/** Secretaries and committee-head teams for the Team page, fresh from the database. */
export async function getTeamSections(): Promise<{ secretaries: TeamMember[]; headTeams: HeadTeam[] }> {
  const { members } = (await getTeam()) as { members: PublicMember[] };
  // Owner and admins first, then members, each alphabetically (getTeam already sorts by name).
  const people = [...members].sort((a, b) => ROLE_RANK[b.role] - ROLE_RANK[a.role]);

  const secretaries: TeamMember[] = [];
  // One row per title (case-insensitive), whether the title is a real position or a fallback
  // department name, so "Oratory" never appears as two rows.
  const teams = new Map<string, HeadTeam & { hasPosition: boolean }>();

  for (const m of people) {
    const position = m.position.trim();
    if (SECRETARY.test(position) || SECRETARY.test(m.positionHindi)) {
      secretaries.push(toCard(m, position || "Secretary", m.positionHindi || "सचिव"));
      continue;
    }
    const { role, roleHindi } = position ? { role: position, roleHindi: m.positionHindi } : fallbackTitle(m);
    const key = role.toLowerCase();
    let team = teams.get(key);
    if (!team) {
      const id = `team-${key.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
      team = { id, role, roleHindi, members: [], hasPosition: false };
      teams.set(key, team);
    }
    if (position) team.hasPosition = true;
    // Several people may share a title; keep the first Hindi title someone filled in.
    if (!team.roleHindi && roleHindi) team.roleHindi = roleHindi;
    team.members.push(toCard(m, role, roleHindi));
  }

  // Rows with real positions first (alphabetically), then department groups in the profile's
  // order, then "Members".
  const deptOrder = [...DEPARTMENTS.map((d) => d.label.toLowerCase()), MEMBERS.role.toLowerCase()];
  const all = [...teams.values()];
  const headTeams: HeadTeam[] = [
    ...all.filter((t) => t.hasPosition).sort((a, b) => a.role.localeCompare(b.role)),
    ...all
      .filter((t) => !t.hasPosition)
      .sort((a, b) => deptOrder.indexOf(a.role.toLowerCase()) - deptOrder.indexOf(b.role.toLowerCase())),
  ].map(({ id, role, roleHindi, members }) => ({ id, role, roleHindi, members }));

  return { secretaries, headTeams };
}
