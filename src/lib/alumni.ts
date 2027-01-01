// Read-only alumni queries for /alumni, /team and GET /api/alumni. Server only.
// Everything returned here is public, so it never includes an alumnus's email or phone number.
import { connectDB } from "@/lib/db";
import alumnusModel from "@/models/alumnus";
import type { TeamMember } from "@/src/data/team";

/** An alumnus as shown on a card: a team member plus graduating year and current work. */
export type Alumnus = TeamMember & { batch: string; work?: string };
export type AlumniBatch = { year: string; count: number };

type Row = {
  _id: unknown; name: string; nameHindi?: string; batch: number; position?: string; positionHindi?: string;
  work?: string; verse?: string; photo?: { url?: string }; social?: { linkedin?: string; instagram?: string };
};

const PUBLIC_FIELDS = "name nameHindi batch position positionHindi work verse photo.url social";
const SECRETARY = /secretary|सचिव/i;

const toCard = (a: Row): Alumnus => ({
  id: String(a._id),
  batch: String(a.batch),
  name: a.name,
  nameHindi: a.nameHindi || "",
  role: a.position || "Member",
  roleHindi: a.position ? a.positionHindi || "" : "सदस्य",
  work: a.work || undefined,
  image: a.photo?.url || undefined,
  line: a.verse ? { text: a.verse } : undefined,
  social: { instagram: a.social?.instagram || undefined, linkedin: a.social?.linkedin || undefined },
});

/** Secretaries first, then others who held a position, then members. */
const rank = (a: Row) => (SECRETARY.test(a.position || "") ? 0 : a.position ? 1 : 2);

/** Each batch that has alumni, newest first, with its head count. */
export async function getAlumniBatches(): Promise<AlumniBatch[]> {
  await connectDB();
  const rows: { _id: number; count: number }[] = await alumnusModel.aggregate([
    { $match: { published: true } },
    { $group: { _id: "$batch", count: { $sum: 1 } } },
    { $sort: { _id: -1 } },
  ]);
  return rows.map(({ _id, count }) => ({ year: String(_id), count }));
}

/** Everyone in one batch (empty for a batch with nobody in it). */
export async function getAlumniBatch(year: string): Promise<Alumnus[]> {
  await connectDB();
  const rows = (await alumnusModel
    .find({ published: true, batch: Number(year) })
    .select(PUBLIC_FIELDS)
    .sort({ name: 1 })
    .lean()) as unknown as Row[];
  return rows.sort((a, b) => rank(a) - rank(b)).map(toCard);
}

/** Matches name (English or Hindi), title or work in every batch, newest first. `total` is before the cap. */
export async function searchAlumni(query: string, limit = 24): Promise<{ members: Alumnus[]; total: number }> {
  await connectDB();
  const text = new RegExp(query.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  const filter = {
    published: true,
    $or: ["name", "nameHindi", "position", "positionHindi", "work"].map((field) => ({ [field]: text })),
  };
  const [rows, total] = await Promise.all([
    alumnusModel.find(filter).select(PUBLIC_FIELDS).sort({ batch: -1, name: 1 }).limit(limit).lean(),
    alumnusModel.countDocuments(filter),
  ]);
  return { members: (rows as unknown as Row[]).map(toCard), total };
}
