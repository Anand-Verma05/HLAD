import { NextResponse } from "next/server";
import { clearAuthCookie } from "@/lib/auth";

// POST (not GET) so links, prefetching or <img> tags can't log people out.
export async function POST() {
  return clearAuthCookie(NextResponse.json({ message: "Logged out" }));
}
