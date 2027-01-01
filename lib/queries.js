import "server-only"; // a client component importing this file fails the build
// Read-only queries used by server-rendered pages. All return plain JSON-safe objects.
import { connectDB } from "@/lib/db";
import eventModel from "@/models/event";
import albumModel from "@/models/album";
import userModel from "@/models/user";
import { TEAM_ROLES } from "@/lib/roles";
import { BRANCH_VALUES } from "@/lib/profile-options";

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Club members for the Team page / home preview (members, admins, owner — public fields only).
 * Optional filters: { batch, branch, q }.
 */
export async function getTeam({ batch, branch, q } = {}) {
  await connectDB();
  const base = { role: { $in: TEAM_ROLES } };
  const filter = { ...base };
  if (Number(batch)) filter.batch = Number(batch);
  if (branch && BRANCH_VALUES.includes(branch)) filter.branch = branch;
  if (q && String(q).trim()) filter.name = new RegExp(escapeRegex(String(q).trim().slice(0, 80)), "i");

  const [members, batches] = await Promise.all([
    userModel.find(filter).sort({ name: 1 }),
    userModel.distinct("batch", { ...base, batch: { $ne: null } }),
  ]);
  return {
    members: members.map((m) => m.toPublicJSON()),
    batches: batches.sort((a, b) => b - a),
  };
}

export async function getEvents({ featuredOnly = false } = {}) {
  await connectDB();
  const filter = { published: true, ...(featuredOnly ? { featured: true } : {}) };
  const events = await eventModel.find(filter).sort({ order: 1, name: 1 });
  return events.map((e) => e.toJSONSafe());
}

/** Event + its albums (newest first) + a flat list of photos across those albums. */
export async function getEventBySlug(slug) {
  await connectDB();
  const event = await eventModel.findOne({ slug: String(slug).toLowerCase(), published: true });
  if (!event) return null;
  const albums = await albumModel.find({ event: event._id, published: true }).sort({ date: -1, createdAt: -1 });
  return {
    event: event.toJSONSafe(),
    albums: albums.map((a) => a.toSummaryJSON()),
    photos: albums.flatMap((a) => a.toFullJSON().photos.map((p) => ({ ...p, album: a.title }))).slice(0, 60),
  };
}

export async function getAlbums({ limit = 0 } = {}) {
  await connectDB();
  const q = albumModel.find({ published: true, "photos.0": { $exists: true } })
    .sort({ date: -1, createdAt: -1 })
    .populate("event", "name slug");
  if (limit) q.limit(limit);
  return (await q).map((a) => a.toSummaryJSON());
}

export async function getAlbumBySlug(slug) {
  await connectDB();
  const album = await albumModel.findOne({ slug: String(slug).toLowerCase(), published: true }).populate("event", "name slug");
  return album ? album.toFullJSON() : null;
}
