import mongoose from "mongoose";
import { cookies } from "next/headers";
import { jsonError, requireUser } from "@/lib/auth";
import { FASTAPI_URL } from "@/lib/library-service";
import userModel from "@/models/user";

const MAX_IDS = 1000;

// POST /api/users/lookup { ids: [...] } — logged-in users only.
// { users: { [id]: { id, name, email } } } so the library can show who shared a book and how to
// reach someone who asked to borrow yours. `email` is "" except for people who have sent the
// caller a borrow request; the library service, not the browser, says who they are.
export async function POST(req) {
  try {
    const { error } = await requireUser();
    if (error) return error;

    const body = await req.json().catch(() => null);
    if (!Array.isArray(body?.ids)) return jsonError("ids must be a list", 400);
    const ids = [...new Set(body.ids)]
      .filter((id) => typeof id === "string" && mongoose.isObjectIdOrHexString(id))
      .slice(0, MAX_IDS);
    if (!ids.length) return Response.json({ users: {} });

    const [users, borrowers] = await Promise.all([
      userModel.find({ _id: { $in: ids } }).select("name email").lean(),
      borrowerIds(),
    ]);
    const userMap = {};
    for (const u of users) {
      const id = String(u._id);
      userMap[id] = { id, name: u.name || "HLAD Member", email: borrowers.has(id) ? u.email || "" : "" };
    }

    return Response.json({ users: userMap });
  } catch (err) {
    console.error("Error fetching users lookup map:", err);
    return jsonError("Something went wrong", 500);
  }
}

/** Ids of the people who asked to borrow the caller's books. Empty (so no emails) if the service fails. */
async function borrowerIds() {
  const token = (await cookies()).get("token")?.value;
  if (!FASTAPI_URL || !token) return new Set();
  try {
    const res = await fetch(`${FASTAPI_URL}/request/owner`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    const requests = res.ok ? await res.json() : [];
    return new Set(Array.isArray(requests) ? requests.map((r) => String(r.receiver_id)) : []);
  } catch (err) {
    console.error("Borrower lookup failed:", err.message);
    return new Set();
  }
}
