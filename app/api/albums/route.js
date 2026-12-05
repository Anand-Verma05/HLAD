import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { getSessionUser, jsonError, requireUser, validationErrorResponse } from "@/lib/auth";
import { GALLERY_MANAGERS, canManageGallery } from "@/lib/roles";
import { uniqueSlug } from "@/lib/slug";
import albumModel from "@/models/album";
import { resolveAlbumEvent } from "@/lib/album-access";

// GET /api/albums?event=<eventId>&all=1 — album folders (summaries, no photo lists)
export async function GET(req) {
  try {
    const sp = new URL(req.url).searchParams;
    await connectDB();
    const filter = {};
    if (sp.get("all") === "1") {
      const user = await getSessionUser();
      if (!user || !canManageGallery(user.role)) return jsonError("You don't have permission to do this", 403);
    } else {
      filter.published = true;
    }
    if (mongoose.isValidObjectId(sp.get("event"))) filter.event = sp.get("event");

    const albums = await albumModel.find(filter).sort({ date: -1, createdAt: -1 }).populate("event", "name slug");
    return Response.json({ albums: albums.map((a) => a.toSummaryJSON()) });
  } catch (err) {
    console.error(err);
    return jsonError("Something went wrong", 500);
  }
}

// POST /api/albums { title, description, date, event, published }
export async function POST(req) {
  try {
    const { error } = await requireUser(GALLERY_MANAGERS);
    if (error) return error;
    const body = await req.json().catch(() => ({}));

    const title = String(body.title || "").trim();
    if (!title) return jsonError("Album title is required", 400);
    const linked = await resolveAlbumEvent(body.event);
    if (linked.error) return linked.error;

    const album = await albumModel.create({
      title,
      slug: await uniqueSlug(albumModel, title),
      description: String(body.description || "").trim(),
      date: body.date ? new Date(body.date) : null,
      event: linked.event,
      published: body.published !== false,
    });
    await album.populate("event", "name slug");
    return Response.json({ album: album.toFullJSON() }, { status: 201 });
  } catch (err) {
    const invalid = validationErrorResponse(err);
    if (invalid) return invalid;
    console.error(err);
    return jsonError("Something went wrong", 500);
  }
}
