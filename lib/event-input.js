import { cleanUpload } from "@/lib/cloudinary";

/**
 * Apply an editor payload to an Event document. Only known fields are copied.
 * Returns { error } if the cover image is invalid, and the replaced cover publicId (to delete).
 */
export function applyEventInput(doc, body) {
  const str = (v) => String(v ?? "").trim();
  if ("name" in body) doc.name = str(body.name);
  if ("nameHindi" in body) doc.nameHindi = str(body.nameHindi);
  if ("tagline" in body) doc.tagline = str(body.tagline);
  if ("description" in body) doc.description = str(body.description);
  if ("category" in body) doc.category = str(body.category);
  if ("when" in body) doc.when = str(body.when);
  if ("order" in body) doc.order = Number(body.order) || 0;
  if ("featured" in body) doc.featured = Boolean(body.featured);
  if ("published" in body) doc.published = Boolean(body.published);
  if ("highlights" in body) {
    const list = Array.isArray(body.highlights) ? body.highlights : String(body.highlights || "").split("\n");
    doc.highlights = list.map(str).filter(Boolean).slice(0, 12);
  }

  let replacedCover = null;
  if ("cover" in body) {
    const prev = doc.cover?.publicId || "";
    if (body.cover === null) {
      doc.cover = { url: "", publicId: "" };
    } else {
      const img = cleanUpload(body.cover, "events");
      if (!img) return { error: "Invalid cover image" };
      doc.cover = { url: img.url, publicId: img.publicId };
    }
    if (prev && prev !== doc.cover.publicId) replacedCover = prev;
  }
  return { replacedCover };
}
