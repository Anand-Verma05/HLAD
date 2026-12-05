import mongoose from "mongoose";
import { jsonError, requireUser } from "@/lib/auth";
import { GALLERY_MANAGERS } from "@/lib/roles";
import albumModel from "@/models/album";
import eventModel from "@/models/event";

/**
 * Resolve the `event` an album is linked to: null when empty, the id when that event exists,
 * or { error } (400) when the id is invalid or no such event exists.
 */
export async function resolveAlbumEvent(value) {
  if (value === null || value === undefined || value === "") return { event: null };
  if (!mongoose.isValidObjectId(value) || !(await eventModel.exists({ _id: value }))) {
    return { error: jsonError("That event does not exist", 400) };
  }
  return { event: String(value) };
}

/** Auth (gallery managers) + load the album from route params. */
export async function loadManagedAlbum(params) {
  const { error } = await requireUser(GALLERY_MANAGERS);
  if (error) return { error };
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return { error: jsonError("Invalid album id", 400) };
  const album = await albumModel.findById(id);
  if (!album) return { error: jsonError("Album not found", 404) };
  return { album };
}
