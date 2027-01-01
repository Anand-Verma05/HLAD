import "server-only"; // a client component importing this file fails the build
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/db";
import { requireEnv } from "@/lib/env";
import userModel from "@/models/user";

export const AUTH_COOKIE = "token";
const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

/**
 * Token claims. The same cookie is forwarded to the library FastAPI service
 * (app/api/library proxy), whose auth dependency requires `sub` + `email` and reads `role`.
 *   sub   – user id (standard JWT subject; required by the library)
 *   email – required by the library (creates the library profile on first use)
 *   role  – read by the library. This website never trusts it: it always re-reads
 *           the role from the DB, so promotions/demotions apply here immediately.
 *   id    – kept for backward compatibility with older tokens.
 */
export function signToken(user) {
  const id = String(user._id);
  return jwt.sign({ sub: id, id, email: user.email, role: user.role }, requireEnv("JWT_SECRET"), {
    algorithm: "HS256",
    expiresIn: TOKEN_TTL_SECONDS,
  });
}

/** True if the token's claims no longer match the user (old format, or role/email changed). */
export function tokenIsStale(payload, user) {
  return payload.sub !== String(user._id) || payload.email !== user.email || payload.role !== user.role;
}

export function setAuthCookie(response, user) {
  response.cookies.set(AUTH_COOKIE, signToken(user), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: TOKEN_TTL_SECONDS,
  });
  return response;
}

export function clearAuthCookie(response) {
  response.cookies.set(AUTH_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  return response;
}

/** { user, payload } for the logged-in user (user fresh from the DB), or null. */
export async function getSession() {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!token) return null;

  let payload;
  try {
    payload = jwt.verify(token, requireEnv("JWT_SECRET"), { algorithms: ["HS256"] });
  } catch {
    return null;
  }

  // A validly-signed token with a malformed id is treated as logged out, not a server error.
  const id = payload.sub || payload.id;
  if (!mongoose.isValidObjectId(id)) return null;

  await connectDB();
  const user = await userModel.findById(id);
  return user ? { user, payload } : null;
}

/** The logged-in user document (fresh from the DB), or null. */
export async function getSessionUser() {
  return (await getSession())?.user ?? null;
}

export const jsonError = (message, status) => Response.json({ message }, { status });

/**
 * Use at the top of a route handler:
 *   const { user, error } = await requireUser(["admin", "owner"]);
 *   if (error) return error;
 */
export async function requireUser(roles) {
  const user = await getSessionUser();
  if (!user) return { error: jsonError("Please log in", 401) };
  if (roles && !roles.includes(user.role)) {
    return { error: jsonError("You don't have permission to do this", 403) };
  }
  return { user };
}

/** Turn a Mongoose validation error into a 400 with readable messages; rethrow anything else. */
export function validationErrorResponse(err) {
  if (err?.name === "ValidationError") {
    const message = Object.values(err.errors).map((e) => e.message).join(", ");
    return jsonError(message, 400);
  }
  if (err?.name === "CastError") return jsonError(`Invalid ${err.path}`, 400);
  return null;
}
