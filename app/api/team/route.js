import { connectDB } from "@/lib/db";
import { jsonError } from "@/lib/auth";
import { TEAM_ROLES, ROLE_RANK } from "@/lib/roles";
import { BRANCH_VALUES, DEPARTMENT_VALUES } from "@/lib/profile-options";
import userModel from "@/models/user";

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /api/team?batch=2027&branch=CSE&department=writing&q=name&limit=4
// Public: everyone with role member/admin/owner, limited contact info (no phone).
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const batch = Number(searchParams.get("batch"));
    const branch = searchParams.get("branch");
    const department = searchParams.get("department");
    const q = (searchParams.get("q") || "").trim().slice(0, 80);
    const limit = Math.min(Number(searchParams.get("limit")) || 500, 500);

    const base = { role: { $in: TEAM_ROLES } };
    const filter = { ...base };
    if (batch) filter.batch = batch;
    if (branch && BRANCH_VALUES.includes(branch)) filter.branch = branch;
    if (department && DEPARTMENT_VALUES.includes(department)) filter.department = department;
    if (q) filter.name = new RegExp(escapeRegex(q), "i");

    await connectDB();
    const [members, batches] = await Promise.all([
      userModel.find(filter).sort({ batch: 1, name: 1 }).limit(limit),
      userModel.distinct("batch", { ...base, batch: { $ne: null } }),
    ]);

    // Owner and admins first, then members; within a rank by batch, then name.
    members.sort((a, b) => ROLE_RANK[b.role] - ROLE_RANK[a.role]);

    return Response.json({
      members: members.map((m) => m.toPublicJSON()),
      batches: batches.sort((a, b) => b - a),
    });
  } catch (err) {
    console.error(err);
    return jsonError("Something went wrong", 500);
  }
}
