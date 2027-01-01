import { cleanUpload } from "@/lib/cloudinary";
import { normalizeInstagram, normalizeLinkedin } from "@/lib/social-links";

const TEXT_FIELDS = ["name", "nameHindi", "branch", "email", "position", "positionHindi", "work", "verse"];

/**
 * Apply the admin form's payload to an Alumnus document. Only known fields are copied.
 * Returns { error } if the photo is invalid, or the replaced photo's publicId (to delete).
 */
export function applyAlumnusInput(doc, body) {
  for (const field of TEXT_FIELDS) {
    if (field in body) doc[field] = String(body[field] ?? "").trim();
  }
  if ("batch" in body) doc.batch = Number(body.batch) || undefined;
  if ("phone" in body) doc.phone = String(body.phone || "").replace(/[\s()-]/g, "");
  if ("published" in body) doc.published = Boolean(body.published);
  if (body.social && typeof body.social === "object") {
    if ("linkedin" in body.social) doc.social.linkedin = normalizeLinkedin(body.social.linkedin);
    if ("instagram" in body.social) doc.social.instagram = normalizeInstagram(body.social.instagram);
  }

  let replacedPhoto = null;
  if ("photo" in body) {
    const prev = doc.photo?.publicId || "";
    if (body.photo === null) {
      doc.photo = { url: "", publicId: "" };
    } else {
      const img = cleanUpload(body.photo, "alumni");
      if (!img) return { error: "Invalid photo" };
      doc.photo = { url: img.url, publicId: img.publicId };
    }
    if (prev && prev !== doc.photo.publicId) replacedPhoto = prev;
  }
  return { replacedPhoto };
}
