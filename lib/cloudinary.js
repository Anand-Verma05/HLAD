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

/**
 * Validate an image reference sent by the browser after a signed upload:
 * it must live in our Cloudinary account and inside hlad/<folder>/.
 * Returns a clean { url, publicId, width, height } or null.
 */
export function cleanUpload(img, folder) {
  if (!img || typeof img !== "object") return null;
  const url = String(img.url || "");
  const publicId = String(img.publicId || "");
  const cloud = process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  if (!url.startsWith(`https://res.cloudinary.com/${cloud}/`)) return null;
  if (!publicId.startsWith(`${CLOUDINARY_ROOT}/${folder}/`)) return null;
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
