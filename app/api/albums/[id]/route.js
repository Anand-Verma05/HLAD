import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { getSessionUser, jsonError, validationErrorResponse } from "@/lib/auth";
import { canManageGallery } from "@/lib/roles";
import { loadManagedAlbum, resolveAlbumEvent } from "@/lib/album-access";
import { destroyImages } from "@/lib/cloudinary";
import { uniqueSlug } from "@/lib/slug";
import albumModel from "@/models/album";

// GET /api/albums/:id — full album with photos (drafts only for gallery managers)
export async function GET(req, { params }) {
  try {
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return jsonError("Invalid album id", 400);
    await connectDB();
    const album = await albumModel.findById(id).populate("event", "name slug");
    if (!album) return jsonError("Album not found", 404);
    if (!album.published) {
      const user = await getSessionUser();
      if (!user || !canManageGallery(user.role)) return jsonError("Album not found", 404);
    }
    return Response.json({ album: album.toFullJSON() });
  } catch (err) {
    console.error(err);
    return jsonError("Something went wrong", 500);
  }
}

// PATCH /api/albums/:id { title, description, date, event, coverPhotoId, published }
export async function PATCH(req, { params }) {
  try {
    const { album, error } = await loadManagedAlbum(params);
    if (error) return error;
    const body = await req.json().catch(() => ({}));

    if ("title" in body) {
      const title = String(body.title || "").trim();
      if (!title) return jsonError("Album title is required", 400);
      if (title !== album.title) album.slug = await uniqueSlug(albumModel, title, album._id);
      album.title = title;
    }
    if ("description" in body) album.description = String(body.description || "").trim();
    if ("date" in body) album.date = body.date ? new Date(body.date) : null;
    if ("event" in body) {
      const linked = await resolveAlbumEvent(body.event);
      if (linked.error) return linked.error;
      album.event = linked.event;
    }
    if ("published" in body) album.published = Boolean(body.published);
    if ("coverPhotoId" in body) {
      if (body.coverPhotoId && !album.photos.id(body.coverPhotoId)) return jsonError("Cover must be a photo in this album", 400);
      album.coverPhotoId = body.coverPhotoId || null;
    }

    await album.save();
    await album.populate("event", "name slug");
    return Response.json({ album: album.toFullJSON() });
  } catch (err) {
    const invalid = validationErrorResponse(err);
    if (invalid) return invalid;
    console.error(err);
    return jsonError("Something went wrong", 500);
  }
}

// DELETE /api/albums/:id — deletes the album and all its photos from Cloudinary
export async function DELETE(req, { params }) {
  try {
    const { album, error } = await loadManagedAlbum(params);
    if (error) return error;
    const ids = album.photos.map((p) => p.publicId);
    await album.deleteOne();
    await destroyImages(ids);
    return Response.json({ message: "Album deleted" });
  } catch (err) {
    console.error(err);
    return jsonError("Something went wrong", 500);
  }
}
