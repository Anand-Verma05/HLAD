import "server-only"; // a client component importing this file fails the build
import mongoose from "mongoose";
import { jsonError, requireUser, validationErrorResponse } from "@/lib/auth";
import { ROLE_RANK, canAssignRole, isAdminRole } from "@/lib/roles";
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
    if (typeof newRole !== "string" || !Object.hasOwn(ROLE_RANK, newRole)) return jsonError("Invalid role", 400);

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
    // Only admins and the owner may hold the Secretary position (it fills that section of /team).
    if (!isAdminRole(newRole) && /secretary/i.test(target.position || "")) {
      target.position = "";
      target.positionHindi = "";
    }
    await target.save();

    return Response.json({ message: "Role updated", user: target.toPrivateJSON() });
  } catch (err) {
    // An account with an outdated value (e.g. a position that no longer exists) can't be saved: say why.
    const invalid = validationErrorResponse(err);
    if (invalid) return invalid;
    console.error(err);
    return jsonError("Something went wrong", 500);
  }
}
