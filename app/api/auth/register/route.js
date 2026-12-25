import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { connectDB } from "@/lib/db";
import { jsonError, setAuthCookie, validationErrorResponse } from "@/lib/auth";
import { clientIp, hit, tooManyRequests } from "@/lib/rate-limit";
import { checkCode, deleteCode, readSignupForm } from "@/lib/signup";
import userModel from "@/models/user";

// Generous, because the whole campus can share one IP address. Guessing codes is stopped by the
// five tries allowed per code (lib/signup.js).
const REGISTER_LIMIT = { limit: 100, windowMs: 60 * 60 * 1000 };

// Sign-up step 2. POST { name, email, personalEmail?, password, otp } → checks the emailed code
// (step 1: ./send-otp), creates the account and logs the user in.
export async function POST(req) {
  try {
    const limited = hit(`register-ip:${clientIp(req)}`, REGISTER_LIMIT);
    if (!limited.ok) return tooManyRequests(limited.retryAfter);

    const body = await req.json().catch(() => ({}));
    const { details, problem } = readSignupForm(body);
    if (problem) return jsonError(problem, 400);
    const { name, email, personalEmail, password } = details;

    const otp = String(body.otp || "").trim();
    if (!/^\d{6}$/.test(otp)) return jsonError("Enter the 6-digit code from your email", 400);

    await connectDB();
    if (await userModel.exists({ email })) {
      return jsonError("An account with this email already exists", 409);
    }

    const result = await checkCode(email, otp);
    if (result === "expired") return jsonError("This code has expired. Ask for a new one.", 400);
    if (result !== "ok") return jsonError("That code isn't right. Check the email and try again.", 400);

    const user = await userModel.create({
      name,
      email,
      personalEmail,
      password: await bcrypt.hash(password, 10),
    });

    await deleteCode(email);

    const response = NextResponse.json(
      { message: "Account created", user: user.toPrivateJSON() },
      { status: 201 }
    );
    return setAuthCookie(response, user);
  } catch (err) {
    const invalid = validationErrorResponse(err);
    if (invalid) return invalid;
    if (err?.code === 11000) return jsonError("An account with this email already exists", 409);
    console.error(err);
    return jsonError("Something went wrong", 500);
  }
}
