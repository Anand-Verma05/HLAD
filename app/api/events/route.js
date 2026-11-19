import { connectDB } from "@/lib/db";
import { getSessionUser, jsonError, requireUser, validationErrorResponse } from "@/lib/auth";
import { EVENT_MANAGERS, canManageEvents } from "@/lib/roles";
import { applyEventInput } from "@/lib/event-input";
import { destroyImages } from "@/lib/cloudinary";
import { uniqueSlug } from "@/lib/slug";
import eventModel from "@/models/event";

// GET /api/events            → published events (public)
// GET /api/events?all=1      → every event incl. drafts (event managers only)
export async function GET(req) {
  try {
    const all = new URL(req.url).searchParams.get("all") === "1";
    await connectDB();
    if (all) {
      const user = await getSessionUser();
      if (!user || !canManageEvents(user.role)) return jsonError("You don't have permission to do this", 403);
    }
    const events = await eventModel.find(all ? {} : { published: true }).sort({ order: 1, name: 1 });
    return Response.json({ events: events.map((e) => e.toJSONSafe()) });
  } catch (err) {
    console.error(err);
    return jsonError("Something went wrong", 500);
  }
}

// POST /api/events  { name, nameHindi, tagline, description, category, when, highlights, cover, order, featured, published }
export async function POST(req) {
  let cover = null;
  try {
    const { error } = await requireUser(EVENT_MANAGERS);
    if (error) return error;

    const body = await req.json().catch(() => ({}));
    const doc = new eventModel({});
    const result = applyEventInput(doc, body);
    if (result.error) return jsonError(result.error, 400);
    if (!doc.name) return jsonError("Event name is required", 400);
    cover = doc.cover?.publicId;

    doc.slug = await uniqueSlug(eventModel, body.slug || doc.name);
    await doc.save();
    return Response.json({ event: doc.toJSONSafe() }, { status: 201 });
  } catch (err) {
    if (cover) destroyImages([cover]);
    const invalid = validationErrorResponse(err);
    if (invalid) return invalid;
    console.error(err);
    return jsonError("Something went wrong", 500);
  }
}
