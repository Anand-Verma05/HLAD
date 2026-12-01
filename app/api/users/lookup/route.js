import { jsonError, requireUser } from "@/lib/auth";
import userModel from "@/models/user";

// GET /api/users/lookup — logged-in users only.
// { users: { [id]: { id, name, email } } } so the library can show who shared a book and how to
// contact them. Emails are personal data, so visitors who are not logged in get 401.
export async function GET() {
  try {
    const { error } = await requireUser();
    if (error) return error;

    const users = await userModel.find().select("name email").lean();
    const userMap = {};
    for (const u of users) {
      const id = String(u._id);
      userMap[id] = { id, name: u.name || "HLAD Member", email: u.email || "" };
    }

    return Response.json({ users: userMap });
  } catch (err) {
    console.error("Error fetching users lookup map:", err);
    return jsonError("Something went wrong", 500);
  }
}
