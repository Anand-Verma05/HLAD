import mongoose from "mongoose";
import { jsonError, requireUser } from "@/lib/auth";
import { ROLE_RANK, canAssignRole } from "@/lib/roles";
import userModel from "@/models/user";

/**
 * Shared handler for PATCH /api/users/promote and /api/users/demote.
 * direction: "up" (promote) or "down" (demote).
 */
export async function changeRole(req, direction) {
  try {
    const { user: actor, error } = await requireUser(["admin", "owner"]);
    if (error) return error;

    const { userId, newRole } = await req.json().catch(() => ({}));
    if (!mongoose.isValidObjectId(userId)) return jsonError("Invalid userId", 400);
    if (!(newRole in ROLE_RANK)) return jsonError("Invalid role", 400);

    const target = await userModel.findById(userId);
    if (!target) return jsonError("User not found", 404);

    const goingUp = ROLE_RANK[newRole] > ROLE_RANK[target.role];
    const goingDown = ROLE_RANK[newRole] < ROLE_RANK[target.role];
    if ((direction === "up" && !goingUp) || (direction === "down" && !goingDown)) {
      return jsonError(
        direction === "up" ? "That is not a promotion" : "That is not a demotion",
        400
      );
    }

    if (!canAssignRole(actor, target, newRole)) {
      return jsonError("You don't have permission to make this change", 403);
    }

    target.role = newRole;
    await target.save();

    return Response.json({ message: "Role updated", user: target.toPrivateJSON() });
  } catch (err) {
    console.error(err);
    return jsonError("Something went wrong", 500);
  }
}
