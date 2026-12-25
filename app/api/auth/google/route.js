import { NextResponse } from "next/server";
import { OAuth2Client } from "google-auth-library";
import { connectDB } from "@/lib/db";
import { COLLEGE_DOMAIN, isCollegeEmail } from "@/lib/college-email";
import { jsonError, setAuthCookie, validationErrorResponse } from "@/lib/auth";
import userModel from "@/models/user";

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
const client = new OAuth2Client();

// POST { credential } — the ID token from Google's "Sign in with Google" button.
// Verifies it with Google, finds or creates the user, and sets the normal login cookie.
export async function POST(req) {
  if (!CLIENT_ID) return jsonError("Google sign-in is not configured", 503);

  try {
    const { credential } = await req.json().catch(() => ({}));
    if (!credential) return jsonError("Missing Google credential", 400);

    let payload;
    try {
      const ticket = await client.verifyIdToken({ idToken: credential, audience: CLIENT_ID });
      payload = ticket.getPayload();
    } catch {
      return jsonError("Google sign-in failed. Please try again.", 401);
    }
    if (!payload?.email || !payload.email_verified) {
      return jsonError("Your Google account email is not verified", 401);
    }

    const email = payload.email.toLowerCase();
    await connectDB();

    // 1) Returning Google user  2) existing email/password account → link it  3) new account
    // New accounts need a college address; accounts made before that rule can still sign in.
    let user = await userModel.findOne({ googleId: payload.sub });
    let created = false;
    if (!user) {
      user = await userModel.findOne({ email });
      if (user) {
        // Safe to link: Google has verified this person owns the email address.
        user.googleId = payload.sub;
      } else {
        if (!isCollegeEmail(email)) {
          return jsonError(`To join, choose your college Google account (@${COLLEGE_DOMAIN}).`, 403);
        }
        user = new userModel({
          name: (payload.name || email.split("@")[0]).slice(0, 80),
          email,
          googleId: payload.sub,
        });
        created = true;
      }
      if (!user.photo?.url && payload.picture) user.photo = { url: payload.picture, publicId: "" };
      await user.save();
    }

    const response = NextResponse.json(
      { message: created ? "Account created" : "Logged in", user: user.toPrivateJSON(), created },
      { status: created ? 201 : 200 }
    );
    return setAuthCookie(response, user);
  } catch (err) {
    const invalid = validationErrorResponse(err);
    if (invalid) return invalid;
    console.error(err);
    return jsonError("Something went wrong", 500);
  }
}
