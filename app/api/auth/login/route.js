import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { connectDB } from "@/lib/db";
import { jsonError, setAuthCookie } from "@/lib/auth";
import { clientIp, hit, reset, tooManyRequests } from "@/lib/rate-limit";
import userModel from "@/models/user";

const WINDOW = 15 * 60 * 1000; // 15 minutes
// Per IP: all attempts (stops one machine trying many accounts).
// Per email: failed attempts (stops guessing one account's password from many machines).
const IP_LIMIT = { limit: 20, windowMs: WINDOW };
const EMAIL_LIMIT = { limit: 8, windowMs: WINDOW };

// POST { email, password }
export async function POST(req) {
  try {
    const ipCheck = hit(`login-ip:${clientIp(req)}`, IP_LIMIT);
    if (!ipCheck.ok) return tooManyRequests(ipCheck.retryAfter);

    const body = await req.json().catch(() => ({}));
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) return jsonError("Email and password are required", 400);

    const emailKey = `login-email:${email}`;
    const emailCheck = hit(emailKey, EMAIL_LIMIT);
    if (!emailCheck.ok) return tooManyRequests(emailCheck.retryAfter);

    await connectDB();
    const user = await userModel.findOne({ email }).select("+password");

    // Same message for unknown email and wrong password, so the form can't be used
    // to discover which emails are registered.
    // Google-only accounts have no password; give the same answer (plus a hint) rather than crashing.
    if (!user || !user.password || !(await bcrypt.compare(password, user.password))) {
      return jsonError("Incorrect email or password. If you signed up with Google, use “Continue with Google”.", 401);
    }

    reset(emailKey); // a successful login clears earlier typos
    const response = NextResponse.json({ message: "Logged in", user: user.toPrivateJSON() });
    return setAuthCookie(response, user);
  } catch (err) {
    console.error(err);
    return jsonError("Something went wrong", 500);
  }
}
