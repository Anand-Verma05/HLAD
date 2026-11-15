import { headTeams, heads, type TeamMember } from "@/src/data/team";

// PLACEHOLDER CONTENT — ~28 generated people per batch so the Alumni page can be built and tuned
// for volume. Replace this file's generator with the real list (or a database query: `getAlumniBatch`
// and `searchAlumni` are the only functions the page and API call). Alumni have the same fields as
// current members, plus the `batch` (graduating year) they belong to.

export type Alumnus = TeamMember & { batch: string };

/** Batches by graduating year, newest first — the first one is what the Alumni page opens on. */
export const alumniBatches = ["2025", "2024", "2023", "2022"];

const firstNames = [
  ["Aarav", "आरव"], ["Aditi", "अदिति"], ["Karan", "करण"], ["Ishita", "इशिता"], ["Vivaan", "विवान"],
  ["Kavya", "काव्या"], ["Rohit", "रोहित"], ["Sneha", "स्नेहा"], ["Manish", "मनीष"], ["Tanya", "तान्या"],
  ["Pranav", "प्रणव"], ["Nidhi", "निधि"], ["Varun", "वरुण"], ["Simran", "सिमरन"], ["Deepak", "दीपक"],
  ["Anjali", "अंजलि"], ["Sahil", "साहिल"], ["Ritika", "रितिका"], ["Naman", "नमन"], ["Shreya", "श्रेया"],
  ["Gaurav", "गौरव"], ["Muskan", "मुस्कान"], ["Lakshya", "लक्ष्य"], ["Diya", "दिया"], ["Ayush", "आयुष"],
  ["Bhavna", "भावना"], ["Tushar", "तुषार"], ["Swati", "स्वाति"],
];
const surnames = [
  ["Sharma", "शर्मा"], ["Verma", "वर्मा"], ["Gupta", "गुप्ता"], ["Yadav", "यादव"], ["Malik", "मलिक"],
  ["Chauhan", "चौहान"], ["Rana", "राणा"], ["Bansal", "बंसल"], ["Kaushik", "कौशिक"], ["Dahiya", "दहिया"],
  ["Saini", "सैनी"], ["Goyal", "गोयल"], ["Mittal", "मित्तल"], ["Arora", "अरोड़ा"],
];

const secretary = { role: "Secretary", roleHindi: "सचिव" };
const member = { role: "Member", roleHindi: "सदस्य" };
const teamTitles = headTeams.map(({ role, roleHindi }) => ({ role, roleHindi }));
const couplets = heads.flatMap((head) => (head.line ? [head.line] : []));

/** One batch: two secretaries, three heads per team, then the rest as members. */
function makeBatch(batch: string, batchIndex: number): Alumnus[] {
  return firstNames.map(([first, firstHindi], i) => {
    const [last, lastHindi] = surnames[(i * 5 + batchIndex * 3) % surnames.length];
    const title = i < 2 ? secretary : i < 20 ? teamTitles[(i - 2) % teamTitles.length] : member;
    const photo = batchIndex * firstNames.length + i;
    return {
      id: 1000 + batchIndex * 100 + i,
      batch,
      name: `${first} ${last}`,
      nameHindi: `${firstHindi} ${lastHindi}`,
      ...title,
      // Every ninth has no photo, to show the initial-letter fallback.
      image: i % 9 === 8 ? undefined : `https://i.pravatar.cc/300?img=${(photo % 70) + 1}`,
      line: i % 4 === 3 ? undefined : couplets[(i + batchIndex * 5) % couplets.length],
      social: {
        instagram: "#",
        ...(i % 2 === 0 && { linkedin: "#" }),
        ...(i % 7 === 0 && { email: `${first.toLowerCase()}@example.com` }),
      },
    };
  });
}

const byBatch = new Map(alumniBatches.map((batch, i) => [batch, makeBatch(batch, i)]));

/** Everyone in one batch, or undefined for an unknown batch. */
export const getAlumniBatch = (batch: string) => byBatch.get(batch);

/** Each batch with its head count — cheap enough to send with the page. */
export const alumniBatchSummary = alumniBatches.map((year) => ({ year, count: byBatch.get(year)!.length }));

export const alumniCount = alumniBatchSummary.reduce((sum, { count }) => sum + count, 0);

/** Matches on name (English or Hindi) or title across every batch, newest first. `total` is before the cap. */
export function searchAlumni(query: string, limit = 24): { members: Alumnus[]; total: number } {
  const needle = query.trim().toLowerCase();
  const matches = alumniBatches
    .flatMap((batch) => byBatch.get(batch)!)
    .filter((a) => `${a.name} ${a.nameHindi} ${a.role} ${a.roleHindi}`.toLowerCase().includes(needle));
  return { members: matches.slice(0, limit), total: matches.length };
}
