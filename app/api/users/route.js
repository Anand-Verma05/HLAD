import { jsonError, requireUser } from "@/lib/auth";
import { ROLES, ROLE_RANK } from "@/lib/roles";
import userModel from "@/models/user";

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /api/users?q=&role=  — admin/owner only. Full details (incl. phone) for management.
export async function GET(req) {
  try {
    const { error } = await requireUser(["admin", "owner"]);
    if (error) return error;

    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") || "").trim().slice(0, 80);
    const role = searchParams.get("role");

    const filter = {};
    if (role && ROLES.includes(role)) filter.role = role;
    if (q) {
      const rx = new RegExp(escapeRegex(q), "i");
      filter.$or = [{ name: rx }, { email: rx }];
    }

    const users = await userModel.find(filter).sort({ createdAt: -1 }).limit(500);
    users.sort((a, b) => ROLE_RANK[b.role] - ROLE_RANK[a.role]);

    return Response.json({ users: users.map((u) => u.toPrivateJSON()) });
  } catch (err) {
    console.error(err);
    return jsonError("Something went wrong", 500);
  }
}
