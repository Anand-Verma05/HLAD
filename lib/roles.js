// Role hierarchy and promote/demote rules.
// Plain JS with no server imports, so the API (enforcement) and the UI (which buttons to show)
// use exactly the same rules.

export const ROLES = ["user", "member", "admin", "owner"];

export const ROLE_RANK = { user: 0, member: 1, admin: 2, owner: 3 };

export const ROLE_LABELS = {
  user: { en: "User", hi: "उपयोगकर्ता" },
  member: { en: "Member", hi: "सदस्य" },
  admin: { en: "Admin", hi: "प्रशासक" },
  owner: { en: "Owner", hi: "संस्थापक" },
};

export const isAdminRole = (role) => role === "admin" || role === "owner";

// Who can manage content (add / edit / delete events; create albums and upload/remove photos).
// Every API route, the upload signer and the admin tabs read these lists. Change them to
// widen/narrow access.
export const EVENT_MANAGERS = ["admin", "owner"];
export const GALLERY_MANAGERS = ["admin", "owner"];
// Alumni records hold private contact details, so only the owner manages them.
export const ALUMNI_MANAGERS = ["owner"];
export const canManageEvents = (role) => EVENT_MANAGERS.includes(role);
export const canManageGallery = (role) => GALLERY_MANAGERS.includes(role);
export const canManageAlumni = (role) => ALUMNI_MANAGERS.includes(role);

// Roles that appear on the public Team page.
export const TEAM_ROLES = ["member", "admin", "owner"];

/**
 * Which roles may `actor` assign to `target`?
 *  - Nobody can change their own role.
 *  - Nobody can change the owner, and nobody can make an owner (owner is set manually in the DB).
 *  - Owner: can set any non-owner to user / member / admin.
 *  - Admin: can only act on users and members, and only set user / member.
 *  - Members and users: nothing.
 * Returns the list of roles the target could be moved to (excluding their current role).
 */
export function assignableRoles(actor, target) {
  if (!actor || !target) return [];
  if (String(actor._id ?? actor.id) === String(target._id ?? target.id)) return [];
  if (target.role === "owner") return [];

  let allowed = [];
  if (actor.role === "owner") allowed = ["user", "member", "admin"];
  else if (actor.role === "admin" && ROLE_RANK[target.role] < ROLE_RANK.admin) allowed = ["user", "member"];

  return allowed.filter((r) => r !== target.role);
}

export function canAssignRole(actor, target, newRole) {
  return assignableRoles(actor, target).includes(newRole);
}
