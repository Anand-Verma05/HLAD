// Formatting helpers safe to use from both server and client components.

/** "Mar 2026" — fixed locale + UTC so server and client render identically. */
export const formatAlbumDate = (d: string | null) =>
  d ? new Date(d).toLocaleDateString("en-IN", { month: "short", year: "numeric", timeZone: "UTC" }) : "";
