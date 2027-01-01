import { ALLOWED_FORMATS, avatarFolder, getCloudinary, CLOUDINARY_ROOT } from "@/lib/cloudinary";
import { requireEnv } from "@/lib/env";
import { jsonError, requireUser } from "@/lib/auth";
import { canManageAlumni, canManageEvents, canManageGallery } from "@/lib/roles";

// Who may upload into which folder.
const FOLDERS = {
  avatars: () => true, // any logged-in user (their own profile photo)
  events: canManageEvents, // event cover images
  gallery: canManageGallery, // album photos
  alumni: canManageAlumni, // alumni photos
  library: () => true, // a new cover for a book the user shared (the library service checks the owner)
};

// POST { folder: "avatars" | "events" | "gallery" | "alumni" | "library" }
// Returns a short-lived signature so the browser can upload straight to Cloudinary;
// the API secret never leaves the server.
export async function POST(req) {
  try {
    const { user, error } = await requireUser();
    if (error) return error;

    const { folder } = await req.json().catch(() => ({}));
    // Object.hasOwn, not `in`: `in` also matches inherited keys like "constructor" or "toString",
    // which would sign uploads into hlad/constructor etc. for any logged-in user.
    if (typeof folder !== "string" || !Object.hasOwn(FOLDERS, folder)) {
      return jsonError(`folder must be one of: ${Object.keys(FOLDERS).join(", ")}`, 400);
    }
    if (!FOLDERS[folder](user.role)) return jsonError("You don't have permission to do this", 403);

    // Every signed param must also be sent by the client in the upload form.
    const params = {
      timestamp: Math.round(Date.now() / 1000),
      // Profile photos go into the user's own folder, so PATCH /api/auth/me can tell whose they are.
      folder: `${CLOUDINARY_ROOT}/${folder === "avatars" ? avatarFolder(user._id) : folder}`,
      allowed_formats: ALLOWED_FORMATS,
    };
    const signature = getCloudinary().utils.api_sign_request(params, requireEnv("CLOUDINARY_API_SECRET"));
    const cloudName = requireEnv("CLOUDINARY_CLOUD_NAME");

    return Response.json({
      ...params,
      signature,
      apiKey: requireEnv("CLOUDINARY_API_KEY"),
      cloudName,
      uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    });
  } catch (err) {
    console.error(err);
    return jsonError("Something went wrong", 500);
  }
}
