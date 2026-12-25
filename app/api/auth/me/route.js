import { NextResponse } from "next/server";
import { isAdminRole } from "@/lib/roles";
import { positionHindi } from "@/lib/profile-options";
import { getCloudinary, CLOUDINARY_ROOT } from "@/lib/cloudinary";
import {
  getSession, jsonError, requireUser, setAuthCookie, tokenIsStale, validationErrorResponse,
} from "@/lib/auth";

const AVATAR_FOLDER = `${CLOUDINARY_ROOT}/avatars/`;

// GET → the logged-in user's own profile (fresh from the DB), or { user: null } for visitors.
// The site calls this on every page load. Being logged out is normal, not an error, so it
// answers 200 with user: null — a 401 here printed an error line in the dev terminal and the
// browser console on every page for every visitor.
// It also re-issues the token when its claims are outdated (old token format, or role changed
// by a promotion/demotion). That keeps the token the library microservice reads
// (sub / email / role) in sync without forcing users to log in again.
export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ user: null });
    const { user, payload } = session;

    const response = NextResponse.json({ user: user.toPrivateJSON() });
    return tokenIsStale(payload, user) ? setAuthCookie(response, user) : response;
  } catch (err) {
    console.error(err);
    return jsonError("Something went wrong", 500);
  }
}

function normalizeInstagram(v) {
  const s = String(v || "").trim();
  if (!s || /^https?:\/\//i.test(s)) return s;
  return `https://instagram.com/${s.replace(/^@/, "")}`;
}

function normalizeLinkedin(v) {
  const s = String(v || "").trim();
  if (!s || /^https?:\/\//i.test(s)) return s;
  return `https://${s.replace(/^\/+/, "")}`;
}

// PATCH → update own profile. Only these fields can be changed here; role/email/password cannot.
export async function PATCH(req) {
  try {
    const { user, error } = await requireUser();
    if (error) return error;

    const body = await req.json().catch(() => ({}));

    if ("name" in body) user.name = String(body.name || "").trim();
    if ("phone" in body) user.phone = String(body.phone || "").replace(/[\s-]/g, "");
    if ("personalEmail" in body) user.personalEmail = String(body.personalEmail || "").trim().toLowerCase();
    if ("batch" in body) user.batch = body.batch === "" || body.batch == null ? null : Number(body.batch);
    if ("branch" in body) user.branch = String(body.branch || "");
    if ("teams" in body) user.teams = Array.isArray(body.teams) ? [...new Set(body.teams.map(String))] : [];
    if ("bio" in body) user.bio = String(body.bio || "").trim();
    if ("nameHindi" in body) user.nameHindi = String(body.nameHindi || "").trim();
    if ("position" in body) {
      user.position = String(body.position || "").trim();
      user.positionHindi = positionHindi(user.position); // the Hindi title always follows
    }
    if (body.verse && typeof body.verse === "object") {
      user.verse = { text: String(body.verse.text || "").trim() };
    }
    if (body.social && typeof body.social === "object") {
      if ("linkedin" in body.social) user.social.linkedin = normalizeLinkedin(body.social.linkedin);
      if ("instagram" in body.social) user.social.instagram = normalizeInstagram(body.social.instagram);
    }

    // Photo: { url, publicId } from a signed Cloudinary upload, or null to remove.
    let oldPublicId = null;
    if ("photo" in body) {
      const prev = user.photo?.publicId || "";
      if (body.photo === null) {
        user.photo = { url: "", publicId: "" };
      } else {
        const url = String(body.photo?.url || "");
        const publicId = String(body.photo?.publicId || "");
        const cloud = process.env.CLOUDINARY_CLOUD_NAME;
        if (!url.startsWith(`https://res.cloudinary.com/${cloud}/`) || !publicId.startsWith(AVATAR_FOLDER)) {
          return jsonError("Invalid photo", 400);
        }
        user.photo = { url, publicId };
      }
      if (prev && prev !== user.photo.publicId) oldPublicId = prev;
    }

    if (!user.name) return jsonError("Name is required", 400);

    // The Secretaries section of /team is filled from the Secretary position
    // (src/lib/team.ts), so only admins and the owner may hold that title.
    const claimsSecretary = /secretary/i.test(user.position);
    if (claimsSecretary && !isAdminRole(user.role) && user.isModified("position")) {
      return jsonError("Only an admin can hold the Secretary position. Ask an admin to make you one.", 403);
    }

    await user.save();

    // Best effort: remove the replaced photo from Cloudinary.
    if (oldPublicId?.startsWith(AVATAR_FOLDER)) {
      getCloudinary().uploader.destroy(oldPublicId).catch((e) => console.error("Cloudinary destroy failed", e));
    }

    return Response.json({ message: "Profile updated", user: user.toPrivateJSON() });
  } catch (err) {
    const invalid = validationErrorResponse(err);
    if (invalid) return invalid;
    console.error(err);
    return jsonError("Something went wrong", 500);
  }
}
