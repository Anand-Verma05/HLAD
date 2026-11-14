import { changeRole } from "@/lib/role-change";

// PATCH { userId, newRole } — rules live in lib/roles.js
export async function PATCH(req) {
  return changeRole(req, "down");
}
