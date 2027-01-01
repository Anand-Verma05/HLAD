// Small fetch wrapper for our own API routes: sends/receives JSON, throws Error(message) on failure.
export async function api<T = unknown>(
  path: string,
  { method = "GET", body }: { method?: string; body?: unknown } = {}
): Promise<T> {
  const res = await fetch(path, {
    method,
    headers: body !== undefined ? { "content-type": "application/json" } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    credentials: "same-origin",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.message || `Request failed (${res.status})`) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  return data as T;
}

export type User = {
  id: string;
  name: string;
  email: string;
  personalEmail: string;
  role: "user" | "member" | "admin" | "owner";
  phone?: string;
  batch: number | null;
  branch: string;
  teams: string[];
  bio: string;
  nameHindi: string;
  position: string;
  positionHindi: string;
  verse: { text: string };
  photo: string;
  social: { linkedin: string; instagram: string };
  createdAt?: string;
};

type UploadSignature = { timestamp: number; folder: string; allowed_formats: string; signature: string; apiKey: string; uploadUrl: string };
export type UploadedImage = { url: string; publicId: string; width?: number; height?: number };

/**
 * Upload an image straight to Cloudinary using a signature from our API.
 * Pass `sig` to reuse one signature for a batch (valid for ~1 hour).
 */
export async function uploadImage(
  file: File,
  folder: "avatars" | "events" | "gallery" | "alumni",
  sig?: UploadSignature
): Promise<UploadedImage> {
  if (!file.type.startsWith("image/")) throw new Error(`${file.name}: not an image`);
  if (file.size > 10 * 1024 * 1024) throw new Error(`${file.name}: must be under 10 MB`);

  sig ??= await getUploadSignature(folder);

  const form = new FormData();
  form.append("file", file);
  form.append("api_key", sig.apiKey);
  form.append("timestamp", String(sig.timestamp));
  form.append("folder", sig.folder);
  form.append("allowed_formats", sig.allowed_formats);
  form.append("signature", sig.signature);

  const res = await fetch(sig.uploadUrl, { method: "POST", body: form });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error?.message || "Upload failed");
  return { url: data.secure_url, publicId: data.public_id, width: data.width, height: data.height };
}

export const getUploadSignature = (folder: "avatars" | "events" | "gallery" | "alumni") =>
  api<UploadSignature>("/api/upload/sign", { method: "POST", body: { folder } });

/** Cloudinary on-the-fly resize (width-bound, keeps aspect). Non-Cloudinary URLs pass through. */
export function sizedUrl(url: string, width = 800) {
  if (!url?.includes("/image/upload/")) return url;
  return url.replace("/image/upload/", `/image/upload/c_limit,w_${width},q_auto,f_auto/`);
}

/** Cloudinary on-the-fly resize/crop for avatars (falls through for non-Cloudinary URLs). */
export function avatarUrl(url: string, size = 256) {
  if (!url?.includes("/image/upload/")) return url;
  return url.replace("/image/upload/", `/image/upload/c_fill,g_face,w_${size},h_${size},q_auto,f_auto/`);
}

export const initials = (name = "") =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?";
