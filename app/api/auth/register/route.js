import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { connectDB } from "@/lib/db";
import { jsonError, setAuthCookie, validationErrorResponse } from "@/lib/auth";
import { clientIp, hit, tooManyRequests } from "@/lib/rate-limit";
import userModel from "@/models/user";

// At most 10 sign-up attempts per IP per hour, so accounts can't be created in bulk.
const REGISTER_LIMIT = { limit: 10, windowMs: 60 * 60 * 1000 };

// POST { name, email, password } → creates the account and logs the user in.
export async function POST(req) {
  try {
    const limited = hit(`register-ip:${clientIp(req)}`, REGISTER_LIMIT);
    if (!limited.ok) return tooManyRequests(limited.retryAfter);

    const body = await req.json().catch(() => ({}));
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!name || !email || !password) return jsonError("Name, email and password are required", 400);
    if (password.length < 8) return jsonError("Password must be at least 8 characters", 400);

    await connectDB();
    if (await userModel.exists({ email })) {
      return jsonError("An account with this email already exists", 409);
    }

    const user = await userModel.create({
      name,
      email,
      password: await bcrypt.hash(password, 10),
    });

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
