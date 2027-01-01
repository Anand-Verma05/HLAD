import "server-only"; // a client component importing this file fails the build
import { v2 as cloudinary } from "cloudinary";
import { requireEnv } from "./env";

// All HLAD uploads live under this folder in Cloudinary.
export const CLOUDINARY_ROOT = "hlad";

let configured = false;

export function getCloudinary() {
  if (!configured) {
    cloudinary.config({
      cloud_name: requireEnv("CLOUDINARY_CLOUD_NAME"),
      api_key: requireEnv("CLOUDINARY_API_KEY"),
      api_secret: requireEnv("CLOUDINARY_API_SECRET"),
      secure: true,
    });
    configured = true;
  }
  return cloudinary;
}

/** Image types a signed upload may contain. Cloudinary enforces it: the list is part of the signature. */
export const ALLOWED_FORMATS = "jpg,jpeg,png,webp,avif,gif,heic,heif";

/** The Cloudinary folder of one user's profile photos: nobody else's photo reference is accepted. */
export const avatarFolder = (userId) => `avatars/${userId}`;

/**
 * Validate an image reference sent by the browser after a signed upload:
 * it must live in our Cloudinary account and inside hlad/<folder>/, and the URL must show that
 * same file (otherwise a request could pair its own URL with the publicId of someone else's file,
 * which we would then delete).
 * Returns a clean { url, publicId, width, height } or null.
 */
export function cleanUpload(img, folder) {
  if (!img || typeof img !== "object") return null;
  const url = String(img.url || "");
  const publicId = String(img.publicId || "");
  const cloud = process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  if (!url.startsWith(`https://res.cloudinary.com/${cloud}/`)) return null;
  if (!publicId.startsWith(`${CLOUDINARY_ROOT}/${folder}/`)) return null;
  if (!new RegExp(`/${publicId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(\\.[a-z0-9]+)?$`, "i").test(url)) return null;
  const width = Number(img.width) || undefined;
  const height = Number(img.height) || undefined;
  return { url, publicId, width, height };
}

/** Best-effort delete of uploaded images (never throws). */
export async function destroyImages(publicIds) {
  const ids = publicIds.filter((id) => id && id.startsWith(`${CLOUDINARY_ROOT}/`));
  if (!ids.length) return;
  try {
    // delete_resources accepts up to 100 ids per call
    for (let i = 0; i < ids.length; i += 100) {
      await getCloudinary().api.delete_resources(ids.slice(i, i + 100));
    }
  } catch (err) {
    console.error("Cloudinary delete failed", err);
  }
}
