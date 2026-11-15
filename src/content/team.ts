// ─────────────────────────────────────────────────────────────────────────────
// TEAM PAGE TEXT (/team) — headings, the name and description of each team, the developers
// (colophon) and the alumni.
// The MEMBERS themselves are not here: they come from the database. Each member sets their
// own Hindi name, position, photo and line of verse on their profile page, and admins decide
// who is a member in the admin panel.
// ─────────────────────────────────────────────────────────────────────────────

export const teamPage = {
  meta: {
    title: "Team — HLAD",
    description:
      "Meet the people behind HLAD — the core team, the oratory, debating, writing and social media wings, our alumni and the developers who built this site.",
  },
  /** Big Hindi headline at the top ("present!" — a roll call). */
  headline: "हाज़िर हैं",
  /** Sentence under the headline; the numbers are filled in automatically. */
  intro: (members: number, teams: number) =>
    `${members} ${members === 1 ? "member" : "members"} across ${teams} ${teams === 1 ? "team" : "teams"}, each with a line of Hindi verse they chose to stand behind.`,
  contentsLabel: "On this page",

  /** Shown when there is nobody to list. */
  empty: {
    titleHindi: "जल्द आ रहे हैं",
    text: "Our team is being assembled — check back soon.",
  },
  /** Shown when the search/filters match nobody. */
  noMatches: {
    titleHindi: "कोई नहीं मिला",
    text: "No members match these filters.",
  },

  filters: {
    searchLabel: "Search by name",
    searchPlaceholder: "Search by name",
    batchLabel: "Batch",
    allBatches: "All batches",
    branchLabel: "Branch",
    allBranches: "All branches",
    batchOption: (year: number) => `Batch ${year}`,
    clear: "Clear",
  },

  alumniSection: {
    titleHindi: "पूर्व सदस्य",
    title: "Alumni",
    description: "Those who built HLAD before us, and carry it with them wherever they go.",
    nowLabel: "Now:",
    linkedin: "LinkedIn",
  },

  developersSection: {
    titleHindi: "रचनाकार",
    title: "Developers",
    intro: "This website was designed and built by",
    builtWith: (stack: string[]) => `Built with ${stack.join(", ")}.`,
    github: "GitHub",
    linkedin: "LinkedIn",
    colophon: "Set in Playfair Display, Lora, Rozha One and Tiro Devanagari Hindi.",
  },

  /** Hidden labels for screen readers on a member's social icons. */
  socialLabel: {
    instagram: (name: string) => `${name} on Instagram`,
    linkedin: (name: string) => `${name} on LinkedIn`,
  },
};

/**
 * The teams on the Team page, in display order. Owners/admins go in "core"; everyone else
 * goes in the team matching the department on their profile, or "members" if none.
 * The four wings match `wings` in about.ts.
 */
export const teamGroupInfo: TeamGroupInfo[] = [
  {
    id: "core",
    name: "Core Team",
    nameHindi: "कार्यकारिणी",
    description: "The people who steer the club, plan the year and hold every wing together.",
  },
  {
    id: "oratory",
    name: "Oratory",
    nameHindi: "वाकपटुता दल",
    description: "The voice of HLAD — elocution, recitation and our open-mic nights.",
  },
  {
    id: "debating",
    name: "Debating",
    nameHindi: "वाद-विवाद दल",
    description: "Arguments, ideas and impact — debates, MUNs and Vichar Manthan.",
  },
  {
    id: "writing",
    name: "Writing",
    nameHindi: "लेखन दल",
    description: "Words that endure — poetry, stories and the annual anthology.",
  },
  {
    id: "editing",
    name: "Editing",
    nameHindi: "संपादन दल",
    description: "Every word in its place — editing, proofreading and the club's publications.",
  },
  {
    id: "social-media",
    name: "Social Media",
    nameHindi: "डिजिटल दल",
    description: "Literature, amplified — reels, design and event coverage.",
  },
  {
    id: "members",
    name: "Members",
    nameHindi: "सदस्य",
    description: "The readers, writers and speakers who fill every HLAD evening.",
  },
];

/** The people who built this website — shown at the end of the Team page. */
export const developers: Developer[] = [
  {
    name: "Ram Kinkar",
    nameHindi: "राम किंकर",
    role: "Lead Developer",
    bio: "Designed and built the HLAD website — front end, API and the component library behind it.",
    stack: ["Next.js", "React", "TypeScript", "Tailwind", "MongoDB"],
    github: "#",
    linkedin: "#",
  },
  {
    name: "Developer Name",
    role: "Backend Developer",
    bio: "Authentication, member records and the admin tools.",
    stack: ["Node.js", "MongoDB", "JWT"],
    github: "#",
    linkedin: "#",
  },
];

/**
 * Past members, grouped on the page by `batch`. Empty for now — the Alumni section hides
 * itself while this list is empty. Example entry:
 *   { name: "Priya Sharma", nameHindi: "प्रिया शर्मा", role: "President", batch: "2020–24", now: "Writer, Delhi", linkedin: "https://…" },
 */
export const alumni: Alumnus[] = [];

// ── Shapes of the entries above (no text below this line) ───────────────────

export type TeamGroupInfo = {
  /** Used as the section id / anchor, e.g. /team#oratory. */
  id: string;
  name: string;
  nameHindi: string;
  description: string;
};

/** A team member as the Team-page components draw them (built from the database). */
export type TeamMember = {
  id: number | string;
  name: string;
  nameHindi: string;
  role: string;
  roleHindi: string;
  /** Portrait URL. Omit it to show an initial-letter placeholder. */
  image?: string;
  bio?: string;
  /** The member's chosen line of Hindi verse; `text` breaks into two halves with "\n". */
  line?: { text: string; poet: string };
  /** Profile URLs. Only the ones that are set are shown. */
  social?: {
    instagram?: string;
    linkedin?: string;
  };
};

export type TeamGroup = TeamGroupInfo & { members: TeamMember[] };

export type Developer = {
  name: string;
  nameHindi?: string;
  /** What they built, e.g. "Full-stack developer". */
  role: string;
  bio: string;
  stack: string[];
  github?: string;
  linkedin?: string;
};

export type Alumnus = {
  name: string;
  nameHindi: string;
  /** What they did at HLAD, e.g. "President". */
  role: string;
  /** Years at HLAD, e.g. "2020–24". Alumni are grouped by this. */
  batch: string;
  /** Where they are now — optional. */
  now?: string;
  linkedin?: string;
};
