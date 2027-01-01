import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { connectDB } from "@/lib/db";
import { jsonError, setAuthCookie } from "@/lib/auth";
import { clientIp, hit, refund, reset, tooManyRequests } from "@/lib/rate-limit";
import userModel from "@/models/user";

const WINDOW = 15 * 60 * 1000; // 15 minutes
// Only failed attempts use up these limits (a success is refunded below).
// Per email from one IP: stops guessing one account's password, without letting a stranger
// elsewhere lock the real owner out.
const EMAIL_IP_LIMIT = { limit: 8, windowMs: WINDOW };
// Per email from anywhere: stops the same guessing spread over many machines.
const EMAIL_LIMIT = { limit: 50, windowMs: WINDOW };
// Per IP: stops one machine trying many accounts. High, because the whole campus Wi-Fi can share one IP.
const IP_LIMIT = { limit: 100, windowMs: WINDOW };

// POST { email, password }
export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) return jsonError("Email and password are required", 400);

    // Count first and refund on success, so many guesses sent at the same moment can't slip through.
    const ip = clientIp(req);
    const emailIpKey = `login-email-ip:${ip}:${email}`;
    const ipKey = `login-ip:${ip}`;
    const emailKey = `login-email:${email}`;
    for (const [key, limit] of [[emailIpKey, EMAIL_IP_LIMIT], [ipKey, IP_LIMIT], [emailKey, EMAIL_LIMIT]]) {
      const check = hit(key, limit);
      if (!check.ok) return tooManyRequests(check.retryAfter);
    }

    await connectDB();
    const user = await userModel.findOne({ email }).select("+password");

    // Same message for unknown email and wrong password, so the form can't be used
    // to discover which emails are registered.
    // Google-only accounts have no password; give the same answer (plus a hint) rather than crashing.
    if (!user || !user.password || !(await bcrypt.compare(password, user.password))) {
      return jsonError("Incorrect email or password. If you signed up with Google, use “Continue with Google”.", 401);
    }

    reset(emailIpKey); // a successful login clears earlier typos
    refund(ipKey);
    refund(emailKey);
    const response = NextResponse.json({ message: "Logged in", user: user.toPrivateJSON() });
    return setAuthCookie(response, user);
  } catch (err) {
    console.error(err);
    return jsonError("Something went wrong", 500);
  }
}
