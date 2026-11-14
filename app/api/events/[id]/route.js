import mongoose from "mongoose";
import { jsonError, requireUser, validationErrorResponse } from "@/lib/auth";
import { EVENT_MANAGERS } from "@/lib/roles";
import { applyEventInput } from "@/lib/event-input";
import { destroyImages } from "@/lib/cloudinary";
import { uniqueSlug } from "@/lib/slug";
import eventModel from "@/models/event";
import albumModel from "@/models/album";

async function load(params) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return { error: jsonError("Invalid event id", 400) };
  const event = await eventModel.findById(id);
  if (!event) return { error: jsonError("Event not found", 404) };
  return { event };
}

// PATCH /api/events/:id — owner edits an event
export async function PATCH(req, { params }) {
  try {
    const { error: authError } = await requireUser(EVENT_MANAGERS);
    if (authError) return authError;
    const { event, error } = await load(params);
    if (error) return error;

    const body = await req.json().catch(() => ({}));
    const result = applyEventInput(event, body);
    if (result.error) return jsonError(result.error, 400);
    if (!event.name) return jsonError("Event name is required", 400);
    if (body.slug !== undefined && body.slug !== event.slug) {
      event.slug = await uniqueSlug(eventModel, body.slug || event.name, event._id);
    }

    await event.save();
    if (result.replacedCover) destroyImages([result.replacedCover]);
    return Response.json({ event: event.toJSONSafe() });
  } catch (err) {
    const invalid = validationErrorResponse(err);
    if (invalid) return invalid;
    console.error(err);
    return jsonError("Something went wrong", 500);
  }
}

// DELETE /api/events/:id — removes the event and its cover. Albums are kept but unlinked.
export async function DELETE(req, { params }) {
  try {
    const { error: authError } = await requireUser(EVENT_MANAGERS);
    if (authError) return authError;
    const { event, error } = await load(params);
    if (error) return error;

    await albumModel.updateMany({ event: event._id }, { $set: { event: null } });
    await event.deleteOne();
    destroyImages([event.cover?.publicId]);
    return Response.json({ message: "Event deleted" });
  } catch (err) {
    console.error(err);
    return jsonError("Something went wrong", 500);
  }
}
