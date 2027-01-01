import "server-only"; // a client component importing this file fails the build
// Email-code sign-up: checking the form, creating a code and checking a code.
// Used by app/api/auth/register (create the account) and .../register/send-otp (email the code).
import crypto from "node:crypto";
import { requireEnv } from "@/lib/env";
import { COLLEGE_DOMAIN, isCollegeEmail } from "@/lib/college-email";
import signupOtpModel from "@/models/signup-otp";

export const OTP_MINUTES = 10;
const RESEND_SECONDS = 60;
const MAX_ATTEMPTS = 5; // wrong guesses allowed per code

/** Clean the sign-up form's values. Returns { details } or { problem: "message for the user" }. */
export function readSignupForm(body) {
  const details = {
    name: String(body.name || "").trim(),
    email: String(body.email || "").trim().toLowerCase(),
    personalEmail: String(body.personalEmail || "").trim().toLowerCase(),
    password: String(body.password || ""),
  };
  const { name, email, personalEmail, password } = details;

  if (!name || !email || !password) return { problem: "Name, college email and password are required" };
  if (name.length > 80) return { problem: "Name must be at most 80 characters" };
  if (!isCollegeEmail(email)) return { problem: `Use your college email, ending in @${COLLEGE_DOMAIN}` };
  if (password.length < 8) return { problem: "Password must be at least 8 characters" };
  if (personalEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personalEmail)) return { problem: "That personal email isn't valid" };
  if (personalEmail === email) return { problem: "Your personal email must be different from your college email" };
  return { details };
}

// Keyed with the server secret, so a leaked database doesn't reveal the codes.
const hashCode = (email, code) =>
  crypto.createHmac("sha256", requireEnv("JWT_SECRET")).update(`signup:${email}:${code}`).digest("hex");

/**
 * Make a new 6-digit code for `email`, replacing any earlier one.
 * Returns the code, or null if one was made less than a minute ago.
 */
export async function createCode(email) {
  await signupOtpModel.init(); // the unique email index is what makes the one-minute rule safe
  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
  const now = Date.now();
  try {
    await signupOtpModel.updateOne(
      { email, sentAt: { $lte: new Date(now - RESEND_SECONDS * 1000) } },
      {
        $set: {
          codeHash: hashCode(email, code), attempts: 0,
          sentAt: new Date(now), expiresAt: new Date(now + OTP_MINUTES * 60 * 1000),
        },
      },
      { upsert: true }
    );
    return code;
  } catch (err) {
    if (err?.code === 11000) return null; // a newer code exists, so the upsert hit the unique index
    throw err;
  }
}

/** Check a code. Each call uses up one attempt. Returns "ok", "wrong" or "expired" (also: too many tries). */
export async function checkCode(email, code) {
  const pending = await signupOtpModel.findOneAndUpdate(
    { email, expiresAt: { $gt: new Date() }, attempts: { $lt: MAX_ATTEMPTS } },
    { $inc: { attempts: 1 } }
  );
  if (!pending) return "expired";
  const matches = crypto.timingSafeEqual(Buffer.from(pending.codeHash), Buffer.from(hashCode(email, code)));
  return matches ? "ok" : "wrong";
}

/** Forget an email's code (after the account is made, or when the email couldn't be sent). */
export const deleteCode = (email) => signupOtpModel.deleteOne({ email });
