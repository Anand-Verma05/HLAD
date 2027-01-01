// Options for profile fields and Team page filters. Edit these lists freely —
// the model validation, profile form and filters all read from here.

export const BRANCHES = [
  { value: "CSE", label: "Computer Engineering" },
  { value: "IT", label: "Information Technology" },
  { value: "ECE", label: "Electronics & Communication" },
  { value: "EE", label: "Electrical Engineering" },
  { value: "ME", label: "Mechanical Engineering" },
  { value: "CE", label: "Civil Engineering" },
  { value: "PIE", label: "Production & Industrial" },
  { value: "OTHER", label: "Other" },
];

// Club teams — a member can be in several, but a Committee Head leads exactly one (teamsProblem).
export const CLUB_TEAMS = [
  { value: "oratory", label: "Oratory", hi: "वक्तृत्व" },
  { value: "debating", label: "Debating", hi: "वाद-विवाद" },
  { value: "writing", label: "Writing", hi: "लेखन" },
  { value: "editing", label: "Video Editing", hi: "वीडियो संपादन" },
  { value: "media", label: "Media", hi: "मीडिया" },
];

// Club positions. The English and Hindi titles are a fixed pair, so choosing one sets the other.
// `value` is what is stored. /team lists "Secretary" in its own section (src/lib/team.ts).
export const COMMITTEE_HEAD = "Committee Head";
export const POSITIONS = [
  { value: "Secretary", hi: "सचिव", adminOnly: true },
  { value: COMMITTEE_HEAD, hi: "समिति प्रमुख" },
  { value: "Coordinator", hi: "समन्वयक" },
];

export const BRANCH_VALUES = BRANCHES.map((b) => b.value);
export const CLUB_TEAM_VALUES = CLUB_TEAMS.map((t) => t.value);
export const POSITION_VALUES = POSITIONS.map((p) => p.value);

// Batch = year of graduation (e.g. 2027).
export const BATCH_MIN = 2000;
export const BATCH_MAX = 2100;

/** Why this position can't go with these teams, or "" when it can. Shared by the form and the API. */
export const teamsProblem = (position, teams) =>
  position === COMMITTEE_HEAD && teams.length !== 1 ? "A Committee Head leads exactly one team. Choose that team." : "";

export const branchLabel = (v) => BRANCHES.find((b) => b.value === v)?.label ?? v;
export const clubTeamLabel = (v) => CLUB_TEAMS.find((t) => t.value === v)?.label ?? v;
export const positionHindi = (v) => POSITIONS.find((p) => p.value === v)?.hi ?? "";
