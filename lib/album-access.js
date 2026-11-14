import mongoose from "mongoose";
import { jsonError, requireUser } from "@/lib/auth";
import { GALLERY_MANAGERS } from "@/lib/roles";
import albumModel from "@/models/album";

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
