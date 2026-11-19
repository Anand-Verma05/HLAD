import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { connectDB } from "@/lib/db";
import { jsonError, setAuthCookie } from "@/lib/auth";
import userModel from "@/models/user";

// POST { email, password }
export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) return jsonError("Email and password are required", 400);

    await connectDB();
    const user = await userModel.findOne({ email }).select("+password");

    // Same message for unknown email and wrong password, so the form can't be used
    // to discover which emails are registered.
    // Google-only accounts have no password; give the same answer (plus a hint) rather than crashing.
    if (!user || !user.password || !(await bcrypt.compare(password, user.password))) {
      return jsonError("Incorrect email or password. If you signed up with Google, use “Continue with Google”.", 401);
    }

    const response = NextResponse.json({ message: "Logged in", user: user.toPrivateJSON() });
    return setAuthCookie(response, user);
  } catch (err) {
    console.error(err);
    return jsonError("Something went wrong", 500);
  }
}
