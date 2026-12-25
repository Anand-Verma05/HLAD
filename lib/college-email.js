// The college email rule for new accounts. No server imports, so the sign-up form and the API
// use exactly the same check.
export const COLLEGE_DOMAIN = "nitkkr.ac.in";

/** True for addresses that end in exactly @nitkkr.ac.in. */
export const isCollegeEmail = (email) =>
  new RegExp(`^[^\\s@]+@${COLLEGE_DOMAIN.replaceAll(".", "\\.")}$`, "i").test(String(email).trim());
