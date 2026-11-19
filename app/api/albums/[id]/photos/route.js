import { jsonError } from "@/lib/auth";
import { loadManagedAlbum } from "@/lib/album-access";
import { cleanUpload, destroyImages } from "@/lib/cloudinary";

const MAX_PHOTOS_PER_ALBUM = 500;

// POST /api/albums/:id/photos { photos: [{ url, publicId, width, height, caption }] }
// Called after the browser has uploaded the files to Cloudinary (folder hlad/gallery).
export async function POST(req, { params }) {
  try {
    const { album, error } = await loadManagedAlbum(params);
    if (error) return error;
    const { photos } = await req.json().catch(() => ({}));
    if (!Array.isArray(photos) || !photos.length) return jsonError("No photos sent", 400);

    const clean = photos.map((p) => {
      const img = cleanUpload(p, "gallery");
      return img && { ...img, caption: String(p.caption || "").slice(0, 200) };
    });
    if (clean.some((p) => !p)) {
      destroyImages(photos.map((p) => String(p?.publicId || "")).filter((id) => id.startsWith("hlad/gallery/")));
      return jsonError("One or more photos are invalid", 400);
    }
    if (album.photos.length + clean.length > MAX_PHOTOS_PER_ALBUM) {
      return jsonError(`An album can hold at most ${MAX_PHOTOS_PER_ALBUM} photos`, 400);
    }

    album.photos.push(...clean);
    await album.save();
    await album.populate("event", "name slug");
    return Response.json({ album: album.toFullJSON() });
  } catch (err) {
    console.error(err);
    return jsonError("Something went wrong", 500);
  }
}

// DELETE /api/albums/:id/photos { photoIds: [...] } — removes photos (and from Cloudinary)
export async function DELETE(req, { params }) {
  try {
    const { album, error } = await loadManagedAlbum(params);
    if (error) return error;
    const { photoIds } = await req.json().catch(() => ({}));
    if (!Array.isArray(photoIds) || !photoIds.length) return jsonError("No photos selected", 400);

    const remove = new Set(photoIds.map(String));
    const removed = album.photos.filter((p) => remove.has(String(p._id)));
    album.photos = album.photos.filter((p) => !remove.has(String(p._id)));
    if (album.coverPhotoId && remove.has(String(album.coverPhotoId))) album.coverPhotoId = null;

    await album.save();
    await destroyImages(removed.map((p) => p.publicId));
    await album.populate("event", "name slug");
    return Response.json({ album: album.toFullJSON() });
  } catch (err) {
    console.error(err);
    return jsonError("Something went wrong", 500);
  }
}
